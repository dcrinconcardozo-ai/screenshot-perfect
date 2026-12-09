import { Check, Clock3, AlertCircle, XCircle, ArrowUpRight, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from '@tanstack/react-router';
import { usePayments } from './context';
import { money, total, type Batch } from './model';
export function Status({ children }: { children: string }) {
  const tone = ['Completed','Approved','Clear','Valid'].includes(children) ? 'success' : ['Failed','Blocked','Errors','Rejected'].includes(children) ? 'danger' : ['Awaiting approval','Review required','Warnings','Partial completion'].includes(children) ? 'warning' : 'neutral';
  const Icon = tone === 'success' ? Check : tone === 'danger' ? XCircle : tone === 'warning' ? AlertCircle : Clock3;
  return <span className={`status status-${tone}`}><Icon size={12}/>{children}</span>;
}
export function PageHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) { return <div className="page-heading"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>; }
export function CreateBatch({ label = 'Create payment batch' }: { label?: string }) { const { reset } = usePayments(); return <Button asChild><Link to="/mass-payments" onClick={reset}><span className="text-lg leading-none">+</span>{label}</Link></Button>; }
export const sampleBatches = [
  { id:'MP-2026-0127', name:'December contractor payouts', date:'Dec 09, 2026', count:24, amount:18450, status:'Awaiting approval', initials:'DC', color:'blue' },
  { id:'MP-2026-0126', name:'November supplier payments', date:'Dec 08, 2026', count:48, amount:42380, status:'Completed', initials:'NS', color:'teal' },
  { id:'MP-2026-0125', name:'Monthly team reimbursements', date:'Dec 07, 2026', count:16, amount:3280.5, status:'Partial completion', initials:'TR', color:'violet' },
  { id:'MP-2026-0124', name:'Freelancer payments', date:'Dec 06, 2026', count:32, amount:12760, status:'Completed', initials:'FP', color:'blue' },
  { id:'MP-2026-0123', name:'Office & operations', date:'Dec 05, 2026', count:12, amount:8940, status:'Completed', initials:'OO', color:'teal' },
];
export function batchStatus(batch: Batch) { const rows = batch.rows.filter(r=>!r.excluded); return batch.executed ? rows.every(r=>r.status==='Completed') ? 'Completed' : rows.every(r=>r.status==='Failed') ? 'Failed' : 'Partial completion' : batch.approval; }
export function BatchTable({ compact = false, query = '', filter = 'All statuses' }: { compact?: boolean; query?: string; filter?: string }) {
  const { history } = usePayments();
  const records = [...history.map(b => ({ id:b.id,name:b.name,date:'Dec 09, 2026',count:b.rows.filter(r=>!r.excluded).length,amount:total(b.rows.filter(r=>!r.excluded)),status:batchStatus(b),initials:b.name.split(' ').slice(0,2).map(s=>s[0]).join(''),color:'blue' })), ...sampleBatches].filter(b => `${b.name} ${b.id}`.toLowerCase().includes(query.toLowerCase()) && (filter==='All statuses' || b.status===filter));
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Batch name</th><th>Created</th><th>Payments</th><th>Total amount</th><th>Status</th><th/></tr></thead><tbody>{records.slice(0,compact ? 5 : undefined).map(b=><tr key={b.id}><td><div className="batch-cell"><span className={`batch-avatar avatar-${b.color}`}>{b.initials}</span><div><strong>{b.name}</strong><small>{b.id}</small></div></div></td><td>{b.date}</td><td>{b.count} payments</td><td className="amount-cell">{money(b.amount)}</td><td><Status>{b.status}</Status></td><td><Button variant="ghost" size="icon" title="View batch" asChild><Link to="/payment-history" search={{ batch: b.id }}><ChevronRight size={16}/></Link></Button></td></tr>)}</tbody></table>{records.length===0 && <div className="empty-state">No batches match your search.</div>}</div>;
}
export function SmallLink({ children }: {children: React.ReactNode}) { return <Link className="text-primary text-sm font-medium inline-flex items-center gap-1" to="/payment-history" search={{}}>{children}<ArrowUpRight size={14}/></Link>; }
