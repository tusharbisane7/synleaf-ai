import { useEffect, useRef, useState } from 'react';
import { Camera as CameraIcon, X, ScanLine, AlertTriangle } from 'lucide-react';

interface CameraProps {
  onCapture: (f: File) => void;
  onClose: () => void;
}

export default function Camera({ onCapture, onClose }: CameraProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let stream: MediaStream | undefined;
    let active = true;

    (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Camera requires HTTPS or localhost.');
        }
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (!active) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (video.current) {
          video.current.srcObject = s;
          await video.current.play();
          if (active) setReady(true);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : 'Camera unavailable');
        }
      }
    })();

    return () => {
      active = false;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  function capture() {
    const v = video.current;
    if (!v || !v.videoWidth || !v.videoHeight) return;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(v, 0, 0);
    c.toBlob(
      (b) => {
        if (b) {
          onCapture(
            new File([b], `leaf-${Date.now()}.jpg`, { type: 'image/jpeg' })
          );
        }
      },
      'image/jpeg',
      0.9
    );
  }

  return (
    <div className="camera" role="dialog" aria-label="Live leaf camera">
      <div className="camera-viewfinder">
        <video ref={video} playsInline muted />

        <div className="camera-hud" aria-hidden="true">
          <span className="camera-badge">
            <span className={`dot ${ready ? 'live' : ''}`} />
            {ready ? 'Rear camera live' : 'Starting camera…'}
          </span>
          <div className="leaf-reticle">
            <ScanLine size={44} strokeWidth={1.5} />
          </div>
          <span className="camera-hint">Center one leaf inside the frame</span>
        </div>
      </div>

      {error && (
        <div className="warning camera-error" role="alert">
          <AlertTriangle size={17} />
          <p>{error}</p>
        </div>
      )}

      <div className="actions">
        <button
          type="button"
          className="btn-capture"
          disabled={!ready}
          onClick={capture}
        >
          <CameraIcon size={18} />
          <span>Capture leaf</span>
        </button>

        <button
          type="button"
          className="secondary"
          onClick={onClose}
        >
          <X size={18} />
          <span>Close camera</span>
        </button>
      </div>
    </div>
  );
}