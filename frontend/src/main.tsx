import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Leaf,
  House,
  ScanLine,
  History as HistoryIcon,
} from 'lucide-react';
import Home from './pages/Home';
import Scanner from './pages/Scanner';
import Result from './pages/Result';
import History from './pages/History';
import type { Result as R, Scan } from './services/api';
import './styles/main.scss';

type PageId = 'home' | 'scan' | 'result' | 'history';

const NAV_ITEMS: Array<{
  id: Exclude<PageId, 'result'>;
  name: string;
  Icon: typeof House;
}> = [
  { id: 'home', name: 'Home', Icon: House },
  { id: 'scan', name: 'Scan', Icon: ScanLine },
  { id: 'history', name: 'History', Icon: HistoryIcon },
];

function createScanId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `scan-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function App() {
  const [page, setPage] = useState<PageId>('home');
  const [result, setResult] = useState<R | null>(null);
  const [items, setItems] = useState<Scan[]>(() => {
    try {
      const raw = localStorage.getItem('synleaf-history');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  function save(next: Scan[]) {
    setItems(next);
    try {
      localStorage.setItem('synleaf-history', JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode errors
    }
  }

  function receive(r: R) {
    setResult(r);
    const nextScan: Scan = {
      ...r,
      id: createScanId(),
      date: new Date().toISOString(),
    };
    save([nextScan, ...items].slice(0, 100));
    setPage('result');
  }

  function startScan() {
    setPage('scan');
  }

  return (
    <div className="app-shell">
      <header>
        <div className="brand">
          <span className="brand-badge" aria-hidden="true">
            <Leaf size={18} strokeWidth={2.2} />
          </span>
          <span>
            SynLeaf <b>AI</b>
            <small>SMART CROP SCANNER</small>
          </span>
        </div>
      </header>

      <main>
        {page === 'home' && <Home start={startScan} />}
        {page === 'scan' && <Scanner onResult={receive} />}
        {page === 'result' && result && (
          <Result result={result} again={startScan} />
        )}
        {page === 'history' && (
          <History
            items={items}
            clear={() => save([])}
            open={(s) => {
              setResult(s);
              setPage('result');
            }}
          />
        )}
      </main>

      <footer>
        Developed By Tushar Bisane - CE26021 · Tomato leaves only
      </footer>

      <nav aria-label="Primary navigation">
        {NAV_ITEMS.map(({ id, name, Icon }) => {
          const isActive = page === id || (id === 'scan' && page === 'result');
          return (
            <button
              type="button"
              key={id}
              className={isActive ? 'active' : ''}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setPage(id)}
            >
              <Icon size={18} strokeWidth={isActive ? 2.4 : 2} />
              <span>{name}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);