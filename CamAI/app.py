from flask import Flask, jsonify, request, send_from_directory, Response
import cv2
import os
from datetime import datetime
from roboflow import Roboflow

app = Flask(__name__, static_folder='.')

# Roboflow setup
rf = Roboflow(api_key="29u8uJtJBRs6rrRe0X5t")
project = rf.workspace("ai-i9spw").project("money-counter-axt4d")
model = project.version(16).model

photo_folder = "photos"
if not os.path.exists(photo_folder):
    os.makedirs(photo_folder)

camera = None

# Define the denomination mapping globally
denomination_map = {
    "1 cent": 0.01,
    "5 cents": 0.05,
    "25 cents": 0.25,
    "Piso Coins": 1,
    "5 pesos coin": 5,
    "10 pesos coin": 10,
    "20 pesos coin": 20,
    "20 pesos bill": 20,
    "50 pesos bill": 50,
    "100 pesos bill": 100,
    "200 pesos bill": 200,
    "500 pesos bill": 500,
    "1000 pesos bill": 1000
}

def initialize_camera():
    """
    Initialize the camera. Try DroidCam first (index 1), then fallback to default camera (index 0).
    """
    global camera
    if camera is None or not camera.isOpened():
        # Try DroidCam (index 1)
        camera = cv2.VideoCapture(1)
        if not camera.isOpened():
            print("DroidCam not detected, falling back to default camera.")
            # Fallback to default camera (index 0)
            camera = cv2.VideoCapture(0)

    if not camera.isOpened():
        print("Error: Unable to access the camera.")
        return False
    return True

@app.route('/')
def index():
    return send_from_directory('.', 'CamAI.html')

@app.route('/open_cam', methods=['GET'])
def open_cam():
    """
    Open the camera. If it's already open, return a message indicating it's ready.
    """
    global camera
    if initialize_camera():
        return jsonify({"message": "Camera is open. Ready to take a photo."})
    else:
        return jsonify({"message": "Error: Unable to access the camera."})

@app.route('/camera_feed', methods=['GET'])
def camera_feed():
    """
    Fetch the camera feed as a live stream.
    """
    global camera
    if camera is None or not camera.isOpened():
        return jsonify({"message": "Error: Camera is not open."})

    ret, frame = camera.read()
    if not ret:
        return jsonify({"message": "Error: Unable to capture the frame."})

    _, buffer = cv2.imencode('.jpg', frame)
    return Response(buffer.tobytes(), content_type='image/jpeg')

@app.route('/take_photo', methods=['GET'])
def take_photo():
    """
    Capture a photo and analyze it using Roboflow.
    """
    global camera

    if not initialize_camera():
        return jsonify({"message": "Error: Camera is not open."})

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    photo_path = os.path.join(photo_folder, f"photo_{timestamp}.jpg")

    ret, frame = camera.read()
    if not ret:
        return jsonify({"message": "Error: Unable to capture the photo."})

    cv2.imwrite(photo_path, frame)

    # Analyze the photo using Roboflow
    try:
        response = model.predict(photo_path, confidence=50, overlap=30).json()
        predictions = [{"class": pred['class'], "confidence": pred['confidence']} for pred in response['predictions']]
        
        # Calculate the total value of the predictions
        total = sum([denomination_map.get(pred['class'], 0) for pred in predictions])
        
    except Exception as e:
        print(f"Error analyzing photo: {e}")
        return jsonify({"message": "Error: Unable to analyze the photo."})

    # Return the predictions and total
    message = f"Photo saved as {photo_path}. Predictions: "
    for pred in predictions:
        message += f"Class: {pred['class']}, Confidence: {pred['confidence']} | "

    message += f"Total: {total} Pesos"

    return jsonify({"message": message, "predictions": predictions, "total": total})

@app.route('/upload_photo', methods=['POST'])
def upload_photo():
    """
    Handle photo upload, save to 'photos' folder, and analyze using Roboflow.
    """
    if 'file' not in request.files:
        return jsonify({"message": "Error: No file uploaded."})

    file = request.files['file']
    if file.filename == '':
        return jsonify({"message": "Error: No selected file."})

    # Save the file
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    photo_path = os.path.join(photo_folder, f"uploaded_{timestamp}.jpg")
    file.save(photo_path)

    # Analyze the photo using Roboflow
    try:
        response = model.predict(photo_path, confidence=50, overlap=30).json()
        predictions = [{"class": pred['class'], "confidence": pred['confidence']} for pred in response['predictions']]
        
        # Calculate the total value of the predictions
        total = sum([denomination_map.get(pred['class'], 0) for pred in predictions])
    except Exception as e:
        print(f"Error analyzing photo: {e}")
        return jsonify({"message": "Error: Unable to analyze the photo."})

    # Return predictions and total
    message = f"Photo uploaded and saved as {photo_path}. Predictions: "
    for pred in predictions:
        message += f"Class: {pred['class']}, Confidence: {pred['confidence']} | "

    message += f"Total: {total} Pesos"

    return jsonify({"message": message, "predictions": predictions, "total": total})

@app.route('/stop_cam', methods=['GET'])
def stop_cam():
    """
    Stop the camera and release resources.
    """
    global camera
    if camera:
        camera.release()
        cv2.destroyAllWindows()
        camera = None
        return jsonify({"message": "Camera stopped."})
    return jsonify({"message": "Camera is already stopped."})

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=4000, debug=True)  
