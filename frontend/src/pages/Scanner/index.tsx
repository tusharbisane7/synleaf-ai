import { useEffect, useState } from 'react';
import {
  Camera as CameraIcon,
  Upload,
  ScanLine,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import Camera from '../../components/Camera';
import { predict, type Result } from '../../services/api';

interface ScannerProps {
  onResult: (r: Result) => void;
}

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export default function Scanner({ onResult }: ScannerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState('');
  const [camera, setCamera] = useState(false);
  const [model, setModel] = useState('efficientnet');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!file) {
      setUrl('');
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function choose(f: File) {
    setError('');
    if (f.type && !f.type.startsWith('image/')) {
      setError('Please choose a valid image file.');
      return;
    }
    if (f.size > MAX_FILE_BYTES) {
      setError('Maximum image size is 10 MB.');
      return;
    }
    setFile(f);
    setCamera(false);
  }

  async function run() {
    if (!file || busy) return;
    setBusy(true);
    setError('');
    try {
      const predictionResult = await predict(file, model);
      onResult(predictionResult);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Prediction failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="scanner-screen">
      <section className="panel scanner">
        <div className="scanner-header">
          <span className="eyebrow">01 / SCAN</span>
          <span className="file-status">
            {file ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : 'Ready'}
          </span>
        </div>

        <h1>Scan a tomato leaf</h1>
        <p>Choose a sharp image with one leaf in good lighting.</p>

        <div className="actions">
          <button
            type="button"
            className="btn-camera"
            disabled={busy}
            onClick={() => setCamera(true)}
          >
            <CameraIcon size={18} />
            <span>Open camera</span>
          </button>

          <label className="button secondary">
            <Upload size={18} />
            <span>Upload photo</span>
            <input
              type="file"
              accept="image/*"
              disabled={busy}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) choose(f);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        {camera && (
          <Camera onCapture={choose} onClose={() => setCamera(false)} />
        )}

        <div className={`preview ${url ? 'has-image' : ''}`}>
          {url ? (
            <img src={url} alt="Selected leaf" />
          ) : (
            <div className="empty-state">
              <ScanLine size={48} strokeWidth={1.5} />
              <span>No image selected</span>
              <small>Camera or gallery photo will appear here</small>
            </div>
          )}
        </div>

        <label className="field">
          <span>
            <Sparkles size={15} />
            Prediction model
          </span>
          <select
            value={model}
            disabled={busy}
            onChange={(e) => setModel(e.target.value)}
          >
            <option value="efficientnet">
              EfficientNetB0 · 95.85% benchmark
            </option>
            <option value="mobilenet">
              MobileNetV2 · 92.80% benchmark
            </option>
          </select>
        </label>

        {error && (
          <div className="warning" role="alert">
            <AlertTriangle size={17} />
            <p>{error}</p>
          </div>
        )}

        <button
          type="button"
          className="btn-analyze"
          disabled={!file || busy}
          onClick={run}
        >
          {busy ? 'Analyzing leaf…' : 'Analyze leaf'}
        </button>
      </section>
    </div>
  );
}