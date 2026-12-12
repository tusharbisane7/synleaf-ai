import { useRef, ChangeEvent } from 'react';
import { ScanLine, ImagePlus, Leaf, ShieldCheck, Sparkles } from 'lucide-react';

interface HomeProps {
  start: () => void;
  onUpload?: (file: File) => void;
}

export default function Home({ start, onUpload }: HomeProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (onUpload) {
      onUpload(file);
    } else {
      // Fallback: jump to scanner if parent hasn't wired onUpload yet
      start();
    }
    e.target.value = '';
  };

  return (
    <div className="home-screen">
      {/* Compact App Top Bar */}
      <header className="app-topbar">
        <div className="brand-mark">
          <span className="brand-icon">
            <Leaf size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-name">SynLeaf</span>
          <span className="brand-tag">01</span>
        </div>
        <span className="model-badge">
          <Sparkles size={12} /> EfficientNetB0
        </span>
      </header>

      {/* Main Mobile Hero Card */}
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">PRECISION AGRICULTURE • PROTOTYPE</span>
          <h1>
            Understand your <br />
            <span>tomato leaves.</span>
          </h1>
          <p>
            Capture a leaf or upload from your gallery for instant AI disease
            classification across ten tomato categories.
          </p>

          <div className="hero-actions">
            <button type="button" className="btn-scan" onClick={start}>
              <ScanLine size={20} />
              <span>Start scanning</span>
            </button>

            <button
              type="button"
              className="btn-gallery"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={19} />
              <span>Upload from gallery</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <Leaf size={132} strokeWidth={0.9} />
        </div>
      </section>

      {/* 3-Column Benchmark Strip */}
      <div className="stats">
        <article>
          <strong>10</strong>
          <span>Leaf classes</span>
        </article>
        <article>
          <strong>95.85%</strong>
          <span>Test accuracy</span>
        </article>
        <article>
          <strong>2</strong>
          <span>AI models</span>
        </article>
      </div>

      {/* Research Notice Card */}
      <section className="panel">
        <div className="panel-header">
          <ShieldCheck size={18} />
          <h2>Research, not diagnosis</h2>
        </div>
        <p>
          Models were evaluated on a PlantVillage image-level test split. Field
          performance and biological validation remain unverified. Use clear
          photos of individual tomato leaves.
        </p>
      </section>
    </div>
  );
}