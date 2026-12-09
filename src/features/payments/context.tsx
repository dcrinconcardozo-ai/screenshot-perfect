import { createContext, useContext, useState, type ReactNode } from 'react';
import { newBatch, type Batch, type Role } from './model';

type Store = { batch: Batch; setBatch: React.Dispatch<React.SetStateAction<Batch>>; role: Role; setRole: (role: Role) => void; dual: boolean; setDual: (dual: boolean) => void; user: string; reset: () => void; history: Batch[]; saveHistory: (batch: Batch) => void; completed: Set<string> };
const Context = createContext<Store | null>(null);
export function PaymentsProvider({ children }: { children: ReactNode }) {
  const [batch, setBatch] = useState<Batch>(newBatch);
  const [role, setRole] = useState<Role>('Maker');
  const [dual, setDualState] = useState(true);
  const [history, setHistory] = useState<Batch[]>([]);
  const [completed] = useState(() => new Set<string>());
  const setDual = (value: boolean) => { setDualState(value); setBatch(b => ({ ...b, approval: 'Draft', checker: null, audit: [...b.audit, 'Approval policy changed · Previous approval invalidated'] })); };
  const reset = () => { setBatch({ ...newBatch(), id: `MP-2026-${String(128 + history.length).padStart(4,'0')}` }); setRole('Maker'); };
  const saveHistory = (value: Batch) => setHistory(items => [value, ...items.filter(item => item.id !== value.id)]);
  return <Context.Provider value={{ batch, setBatch, role, setRole, dual, setDual, user: role === 'Maker' ? 'Alex Morgan' : 'Jamie Chen', reset, history, saveHistory, completed }}>{children}</Context.Provider>;
}
export function usePayments() { const value = useContext(Context); if (!value) throw new Error('Payments provider is required'); return value; }
