import json
from pathlib import Path
from threading import Lock
import numpy as np
from PIL import Image, ImageOps
import tensorflow as tf
BASE = Path(__file__).resolve().parents[1]
CLASSES = json.loads((BASE/'data/classes.json').read_text())
DISEASES = json.loads((BASE/'data/diseases.json').read_text())
MODELS = {'efficientnet': ('EfficientNetB0', 95.8517), 'mobilenet': ('MobileNetV2', 92.8047)}
_cache = {}
_lock = Lock()
Image.MAX_IMAGE_PIXELS = 25_000_000

def predict(stream, key):
    with Image.open(stream) as source:
        if source.width * source.height > 25_000_000:
            raise ValueError('Image is too large')
        image = ImageOps.exif_transpose(source).convert('RGB')
        # Training used raw RGB 0–255 and TensorFlow bilinear resizing.
        x = tf.image.resize(np.asarray(image), (224,224))[None,...]
    with _lock:
        if key not in _cache:
            _cache[key] = tf.keras.models.load_model(BASE/'models'/f'{key}.keras', compile=False)
        scores = np.asarray(_cache[key](x, training=False))[0]
    if scores.shape != (len(CLASSES),) or not np.isfinite(scores).all():
        raise RuntimeError('Unexpected model output')
    top = []
    for i in np.argsort(scores)[::-1][:3]:
        label = CLASSES[int(i)]
        name, symptoms, prevention = DISEASES[label]
        top.append(dict(classId=int(i), label=label, name=name, confidence=float(scores[i])*100, symptoms=symptoms, prevention=prevention))
    return dict(model=MODELS[key][0], benchmarkAccuracy=MODELS[key][1], prediction=top[0], alternatives=top, uncertain=top[0]['confidence']<70, warning='Research prototype for tomato leaves only. Scores are not calibrated probabilities; unfamiliar images may receive high scores. Confirm with an agricultural expert.')
