import {
  RotateCcw,
  AlertTriangle,
  Sprout,
  ShieldCheck,
  BarChart3,
  Cpu,
} from 'lucide-react';
import type { Result as R } from '../../services/api';

interface ResultProps {
  result: R;
  again: () => void;
}

export default function Result({ result, again }: ResultProps) {
  const p = result.prediction;
  const clampedScore = Math.max(0, Math.min(100, p.confidence));

  return (
    <div className="result-screen">
      <section className="panel result-hero">
        <div className="result-topline">
          <span className="eyebrow">02 / PREDICTION</span>
          <span className="model-pill">
            <Cpu size={13} />
            {result.model}
          </span>
        </div>

        <h1>{p.name}</h1>
        <p className="benchmark-meta">
          PlantVillage benchmark {result.benchmarkAccuracy.toFixed(2)}%
        </p>

        <div className="score">
          <div>
            <strong>{clampedScore.toFixed(1)}%</strong>
            <span>Model score (not calibrated confidence)</span>
          </div>
          <div className="score-ring" aria-hidden="true">
            <span>{Math.round(clampedScore)}%</span>
          </div>
        </div>

        {result.uncertain && (
          <div className="warning alert-box" role="status">
            <AlertTriangle size={18} />
            <p>
              Uncertain result. Retake the photograph or consult an expert.
            </p>
          </div>
        )}
      </section>

      <section className="panel">
        <div className="section-heading">
          <BarChart3 size={17} />
          <h2>Top three predictions</h2>
        </div>

        <div className="alternatives-list">
          {result.alternatives.map((a) => {
            const altVal = Math.max(0, Math.min(100, a.confidence));
            return (
              <div className="prediction" key={a.classId}>
                <div className="prediction-row">
                  <span>{a.name}</span>
                  <b>{altVal.toFixed(1)}%</b>
                </div>
                <progress max={100} value={altVal} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <div className="section-heading">
          <Sprout size={17} />
          <h2>Typical symptoms</h2>
        </div>
        <p className="body-copy">
          {p.symptoms || 'No symptom notes available for this category.'}
        </p>
      </section>

      <section className="panel">
        <div className="section-heading">
          <ShieldCheck size={17} />
          <h2>General prevention</h2>
        </div>
        <p className="body-copy">
          {p.prevention || 'No prevention guidance available for this category.'}
        </p>

        {result.warning && (
          <div className="warning notice-box">
            <AlertTriangle size={17} />
            <p>{result.warning}</p>
          </div>
        )}
      </section>

      <div className="result-actions">
        <button type="button" className="btn-scan-again" onClick={again}>
          <RotateCcw size={19} />
          <span>Scan another leaf</span>
        </button>
      </div>
    </div>
  );
}