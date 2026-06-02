import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Camera, Sparkles, AlertCircle, ScanLine, PlayCircle, Layers, CheckCircle2 } from 'lucide-react';

export default function AICameraConsole() {
  const [cctvTime, setCctvTime] = useState(new Date());
  const [activeGate, setActiveGate] = useState(1);
  const [scanning, setScanning] = useState(false);
  
  const [ocrResult, setOcrResult] = useState(null);
  const [ocrError, setOcrError] = useState('');
  
  const [nativeStatus, setNativeStatus] = useState(null);

  // Pre-configured mock plates to test OCR pipelines
  const mockOptions = [
    { plate: "MH-12-RS-9081", desc: "Registered Pass Owner (Regular Slot)" },
    { plate: "DL-3C-ZA-4402", desc: "Prepaid Pass Member (Reserved Slot)" },
    { plate: "KA-51-MD-6110", desc: "Prepaid VIP Pass (VIP Slot)" },
    { plate: "HR-26-CV-8824", desc: "Guest Bike (Regular Lane)" },
    { plate: "GJ-01-XX-1234", desc: "Guest Bike (VIP Lane)" }
  ];

  useEffect(() => {
    const timer = setInterval(() => setCctvTime(new Date()), 1000);
    
    // Check if python microservice is online
    api.ai.getStatus()
      .then(data => setNativeStatus(data))
      .catch(() => setNativeStatus({ fallback_simulation: true }));

    return () => clearInterval(timer);
  }, []);

  const triggerScan = async (index) => {
    setOcrError('');
    setOcrResult(null);
    setScanning(true);
    
    // Artificial scanning delay to wow the user with micro-animations
    setTimeout(async () => {
      try {
        const data = await api.ai.triggerMockScan(index);
        setOcrResult(data);
      } catch (err) {
        setOcrError('CCTV Python OCR service is offline. Boot the microservice using setup guides.');
      } finally {
        setScanning(false);
      }
    }, 1200);
  };

  return (
    <div className="p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-wide font-sans">
          AI CCTV monitor
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Simulate CCTV camera streams, trigger license plate OCR character parses, and test entry/exit gates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* CCTV Video Monitor Screen */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-4">
          <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping shrink-0" />
              <strong className="text-white">• LIVE FEED FEED</strong> GATE #{activeGate}
            </span>
            <span className="font-mono">
              {cctvTime.toLocaleString()}
            </span>
          </div>

          {/* Monitor Screen Frame */}
          <div className="w-full aspect-video rounded-xl bg-slate-950 border border-[#1F2E47]/60 relative overflow-hidden flex flex-col items-center justify-center">
            
            {/* TV scanlines filter */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none z-10" />

            {/* Bounding box mock target */}
            <div className="absolute w-48 h-16 border-2 border-brand-500 border-dashed rounded-lg flex items-center justify-center z-10">
              <ScanLine className="absolute w-full h-full text-brand-500/20 animate-pulse" />
              <span className="absolute -top-5 left-0 text-[9px] bg-brand-500 px-1 py-0.5 rounded font-mono font-bold text-white uppercase tracking-wider">
                Plate Scan Target
              </span>
            </div>

            {scanning ? (
              <div className="text-center space-y-3 z-20">
                <div className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-brand-500 font-mono tracking-widest uppercase animate-pulse">
                  Extracting Characters OCR...
                </p>
              </div>
            ) : ocrResult ? (
              <div className="text-center space-y-3 z-20 p-4 rounded-xl bg-[#0B0F19]/90 border border-brand-500/40 max-w-xs animate-fade-in">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">Recognized Plate</p>
                <h4 className="text-xl font-black text-white font-mono tracking-widest uppercase bg-[#161F30] px-3 py-1.5 rounded-lg border border-[#1F2E47]">
                  {ocrResult.plate}
                </h4>
                <p className="text-[10px] text-slate-400">
                  Confidence Score: <strong className="text-brand-500 font-mono">{ocrResult.confidence}%</strong>
                </p>
              </div>
            ) : (
              <div className="text-center space-y-2 text-slate-600 z-20">
                <PlayCircle className="w-12 h-12 text-slate-700 animate-pulse mx-auto" />
                <p className="text-xs font-bold uppercase tracking-wider">Stream Standby</p>
                <p className="text-[10px] text-slate-700 max-w-[200px] leading-normal">
                  Select a test plate on the right panel to trigger camera scanner simulation.
                </p>
              </div>
            )}

            {/* Micro Camera overlay UI text */}
            <div className="absolute bottom-4 left-4 text-[9px] font-mono text-slate-500 flex flex-col gap-1 select-none z-10">
              <span>EXPOSURE: AUTO</span>
              <span>FOCUS: PHASE DETECT</span>
              <span>LANE CONTROLLER: SYNCED</span>
            </div>
          </div>
        </div>

        {/* OCR Lane Trigger Console */}
        <div className="glass-panel p-6 rounded-2xl border border-[#1F2E47] space-y-6 h-fit">
          <div className="border-b border-[#1F2E47] pb-3 mb-2 flex items-center gap-2">
            <Camera className="w-5 h-5 text-brand-500" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Lane Control Panel</h3>
          </div>

          {ocrError && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{ocrError}</span>
            </div>
          )}

          {/* Selector Gate */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Gate Trigger</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setActiveGate(1)}
                className={`py-2 px-3 rounded-lg border text-xs font-extrabold tracking-wider transition-all uppercase ${
                  activeGate === 1 
                    ? 'bg-brand-500 border-transparent text-white shadow shadow-brand-500/20' 
                    : 'bg-[#161F30] border-[#1F2E47] text-slate-400'
                }`}
              >
                Entry Lane #1
              </button>
              <button
                onClick={() => setActiveGate(2)}
                className={`py-2 px-3 rounded-lg border text-xs font-extrabold tracking-wider transition-all uppercase ${
                  activeGate === 2 
                    ? 'bg-brand-500 border-transparent text-white shadow shadow-brand-500/20' 
                    : 'bg-[#161F30] border-[#1F2E47] text-slate-400'
                }`}
              >
                Exit Lane #2
              </button>
            </div>
          </div>

          {/* Plates trigger buttons */}
          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Test Plate Scans</label>
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {mockOptions.map((opt, i) => (
                <button
                  key={i}
                  disabled={scanning}
                  onClick={() => triggerScan(i)}
                  className="w-full p-3 rounded-xl bg-[#161F30] hover:bg-[#1E2B43] border border-[#1F2E47] hover:border-brand-500/20 text-left transition-all duration-200 active:scale-98 flex items-center justify-between gap-3 group disabled:opacity-50 disabled:pointer-events-none"
                >
                  <div>
                    <h5 className="font-mono text-xs font-black text-brand-500 group-hover:text-brand-400 tracking-wider">
                      {opt.plate}
                    </h5>
                    <p className="text-[9px] text-slate-500 leading-normal mt-0.5">{opt.desc}</p>
                  </div>
                  <ScanLine className="w-4 h-4 text-slate-600 group-hover:text-brand-500 shrink-0 transition-all" />
                </button>
              ))}
            </div>
          </div>

          {/* OCR Engine Info */}
          <div className="p-3.5 rounded-xl bg-[#161F30]/40 border border-[#1F2E47] space-y-1">
            <h5 className="text-[10px] font-extrabold text-white uppercase tracking-wider flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-brand-500" />
              OCR Engine Status
            </h5>
            <p className="text-slate-500 text-[9px] leading-normal mt-0.5">
              {nativeStatus?.native_ocr_active 
                ? 'NATIVE GPU/CPU ENGINE ONLINE: Running live Tesseract/EasyOCR models on uploaded frames.'
                : 'SIMULATOR ACTIVE: Python backend running in mock validation fallback. Immediate test response enabled.'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
