import { useState } from 'react';
import { LayoutGrid, Gauge, Dna, MessageSquareText } from 'lucide-react';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import RiskPredictor from './pages/RiskPredictor';
import CrimeDNA from './pages/CrimeDNA';
import NLPQuery from './pages/NLPQuery';
import { useConnection } from './api/useConnection';

const MOBILE_NAV = [
  { id: 'dashboard', icon: LayoutGrid },
  { id: 'risk', icon: Gauge },
  { id: 'dna', icon: Dna },
  { id: 'nlp', icon: MessageSquareText },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const { status } = useConnection();

  return (
    <div className="flex h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <Sidebar active={page} onNavigate={setPage} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopBar page={page} connection={status} />

        <main className="flex-1 overflow-y-auto p-5 md:p-6 pb-20 md:pb-6">
          {page === 'dashboard' && <Dashboard isOnline={status === 'online'} />}
          {page === 'risk' && <RiskPredictor />}
          {page === 'dna' && <CrimeDNA />}
          {page === 'nlp' && <NLPQuery />}
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 flex justify-around items-center border-t border-[var(--color-line)] bg-[var(--color-panel)]/95 backdrop-blur-sm py-2">
        {MOBILE_NAV.map(({ id, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setPage(id)}
            className={`p-2.5 rounded-md ${page === id ? 'text-[var(--color-amber)]' : 'text-[var(--color-muted)]'}`}
          >
            <Icon size={20} />
          </button>
        ))}
      </nav>
    </div>
  );
}
