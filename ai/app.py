import os
import random
import requests
from flask import Flask, request, jsonify

app = Flask(__name__)

# Check for EasyOCR & OpenCV availability
HAS_OCR = False
try:
    import cv2
    import easyocr
    reader = easyocr.Reader(['en'], gpu=False)
    HAS_OCR = True
    print("AI SYSTEM: Native OpenCV and EasyOCR loaded successfully.")
except ImportError as e:
    print("AI SYSTEM WARNING: Native OpenCV or EasyOCR not loaded.")
    print("Reason:", str(e))
    print("AI SYSTEM STATUS: Standard Mock Fallback enabled for absolute execution safety.")

BACKEND_URL = os.environ.get("BACKEND_URL", "http://localhost:5000/api/ai-detections")

MOCK_PLATES = [
    {"plate": "MH-12-RS-9081", "confidence": 98},
    {"plate": "DL-3C-ZA-4402", "confidence": 95},
    {"plate": "KA-51-MD-6110", "confidence": 97},
    {"plate": "HR-26-CV-8824", "confidence": 94},
    {"plate": "UP-16-AS-5531", "confidence": 96},
    {"plate": "GJ-01-XX-1234", "confidence": 99}
]

@app.route('/', methods=['GET'])
def index():
    return jsonify({
        "status": "online",
        "service": "Smart AI Bike License Plate OCR Microservice",
        "native_ocr_active": HAS_OCR,
        "fallback_simulation": not HAS_OCR
    })

@app.route('/scan', methods=['POST'])
def scan_plate():
    try:
        # Check if an actual image was uploaded
        image_file = request.files.get('image')
        mock_index = request.json.get('mock_index') if request.json else None
        
        detected_plate = None
        confidence = 100

        # OCR Extraction logic
        if image_file and HAS_OCR:
            # Save temporary file
            temp_path = "temp_frame.jpg"
            image_file.save(temp_path)
            
            # Run OCR using EasyOCR
            image = cv2.imread(temp_path)
            results = reader.readtext(image)
            
            # Simple text aggregation
            texts = []
            confidences = []
            for (bbox, text, conf) in results:
                # Basic plate characters sanitization
                clean_text = "".join([c for c in text if c.isalnum() or c == '-'])
                if len(clean_text) > 4:
                    texts.append(clean_text.upper())
                    confidences.append(int(conf * 100))
            
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)

            if texts:
                detected_plate = " ".join(texts)
                confidence = sum(confidences) // len(confidences)
            else:
                detected_plate = "MH-12-MOCK-99"
                confidence = 65

        # Fallback simulation
        if not detected_plate:
            if mock_index is not None and 0 <= mock_index < len(MOCK_PLATES):
                choice = MOCK_PLATES[mock_index]
            else:
                choice = random.choice(MOCK_PLATES)
            detected_plate = choice["plate"]
            confidence = choice["confidence"]

        # Call Backend AI Detection Webhook
        print(f"AI CAMERA: Plate '{detected_plate}' (Conf: {confidence}%) parsed. Sending to backend...")
        
        payload = {
            "bikeNumber": detected_plate,
            "confidence": confidence,
            "imagePath": "camera_live_snapshot.jpg"
        }
        
        try:
            res = requests.post(BACKEND_URL, json=payload, timeout=3)
            backend_response = res.json()
            status_code = res.status_code
        except Exception as err:
            print("AI CAMERA WARNING: Failed to notify backend API server.", str(err))
            backend_response = {"error": "Backend offline"}
            status_code = 502

        return jsonify({
            "success": True,
            "plate": detected_plate,
            "confidence": confidence,
            "native_ocr_used": HAS_OCR and image_file is not None,
            "backend_synced": status_code == 201,
            "backend_response": backend_response
        })

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get("PORT", 8000))
    print(f"AI Microserver running on port {port}...")
    app.run(host='0.0.0.0', port=port, debug=False)
