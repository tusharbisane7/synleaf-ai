# SynLeaf AI
Research prototype: tomato leaf classification using the two real-only trained Keras classifiers from your SynLeaf_Final_Results.zip. No retraining required.

## Windows / VS Code
Install Python 3.11 or 3.12 and Node.js 20 or 22. Extract this ZIP and open SynLeaf-AI in VS Code.

Terminal 1 (PowerShell):
```powershell
cd backend
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```
Terminal 2 (from project root):
```powershell
cd frontend
npm install
npm run dev
```
Open http://localhost:5173. Backend health: http://127.0.0.1:5000/api/health. First prediction may take longer while TensorFlow loads the selected model. Camera requires localhost or HTTPS and permission. Capture is still-image inference, not continuous video.

## API
POST /api/predict multipart fields `image` (JPG/PNG, max 10 MB) and `model` (`efficientnet` or `mobilenet`). GET /api/health. Vite proxies /api to Flask in development. For separate production hosting set VITE_API_URL to backend origin and FRONTEND_ORIGINS on backend to the exact frontend origin. Use a production WSGI server and HTTPS; Flask development server is not production-ready.

## Model provenance
Class ordering extracted from actual annotations.csv. Models copied byte-for-byte from real-only experiment checkpoints. Inputs RGB 0–255 resized to 224x224, preprocessing embedded in saved models. EfficientNetB0 test accuracy 95.85%; MobileNetV2 92.80%. These are image-level PlantVillage benchmark results, not field accuracy. Softmax scores are uncalibrated; 70% warning threshold is heuristic. No non-tomato rejection model. History is local browser storage, no database. No images retained by backend. English interface only. General prevention information is educational, not a verified diagnosis or pesticide recommendation.
