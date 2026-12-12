import {
  History as HistoryIcon,
  Trash2,
  ChevronRight,
  Clock,
} from 'lucide-react';
import type { Scan } from '../../services/api';

interface HistoryProps {
  items: Scan[];
  clear: () => void;
  open: (s: Scan) => void;
}

export default function History({ items, clear, open }: HistoryProps) {
  return (
    <div className="history-screen">
      <section className="panel history-panel">
        <div className="history-topline">
          <span className="eyebrow">03 / HISTORY</span>
          <span className="count-pill">
            {items.length} {items.length === 1 ? 'scan' : 'scans'}
          </span>
        </div>

        <h1>Previous scans</h1>
        <p className="history-note">
          Results are stored in this browser only. Photos are not saved.
        </p>

        {items.length === 0 ? (
          <div className="empty-history">
            <HistoryIcon size={36} strokeWidth={1.6} />
            <strong>No scans yet</strong>
            <span>Captured or uploaded leaf analyses will appear here.</span>
          </div>
        ) : (
          <>
            <div className="history-toolbar">
              <span className="toolbar-label">
                <Clock size={14} />
                Recent entries
              </span>
              <button
                type="button"
                className="secondary btn-clear"
                onClick={clear}
              >
                <Trash2 size={15} />
                <span>Clear history</span>
              </button>
            </div>

            <div className="history-list" role="list">
              {items.map((s) => {
                const conf = Math.max(0, Math.min(100, s.prediction.confidence));
                return (
                  <button
                    type="button"
                    className="history-item"
                    key={s.id}
                    onClick={() => open(s)}
                  >
                    <span className="history-info">
                      <b>{s.prediction.name}</b>
                      <small>
                        {new Date(s.date).toLocaleString()} · {s.model}
                      </small>
                    </span>

                    <span className="history-metric">
                      <strong>{conf.toFixed(1)}%</strong>
                      <ChevronRight size={16} aria-hidden="true" />
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </section>
    </div>
  );
}