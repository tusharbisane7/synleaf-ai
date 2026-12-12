from flask import Blueprint, request, jsonify, current_app
from PIL import UnidentifiedImageError, Image
from services.predictor import predict, MODELS
api = Blueprint('api', __name__, url_prefix='/api')
@api.get('/health')
def health():
    return jsonify(status='ok', models=list(MODELS))
@api.post('/predict')
def scan():
    key = request.form.get('model','efficientnet')
    if key not in MODELS:
        return jsonify(error='Unknown model'),400
    file = request.files.get('image')
    if not file or not file.filename:
        return jsonify(error='Select an image first'),400
    try:
        return jsonify(predict(file.stream,key))
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, ValueError):
        return jsonify(error='Invalid or oversized image. Use a clear JPG or PNG.'),400
    except Exception:
        current_app.logger.exception('Prediction failed')
        return jsonify(error='Prediction failed. Check backend logs.'),500
