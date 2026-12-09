import Papa from 'papaparse';

export const COLUMNS = ['recipient_name', 'iban', 'amount', 'currency', 'reference'];
export type Risk = 'Clear' | 'Review required' | 'Blocked';
export type PaymentStatus = 'Pending' | 'Processing' | 'Completed' | 'Failed';
export type Payment = { id: string; recipient_name: string; iban: string; amount: string; currency: string; reference: string; excluded: boolean; errors: string[]; warnings: string[]; risk: Risk; status: PaymentStatus; attempts: number; retryable: boolean };
export type Role = 'Maker' | 'Checker';
export type Approval = 'Draft' | 'Awaiting approval' | 'Approved' | 'Rejected';
export type Batch = { id: string; name: string; file: string; rows: Payment[]; date: string; source: string; step: number; approval: Approval; maker: string | null; checker: string | null; audit: string[]; executed: boolean };
export const money = (value: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(value);
export const activeRows = (batch: Batch) => batch.rows.filter(row => !row.excluded);
export const total = (rows: Payment[]) => rows.reduce((sum, row) => sum + (Number.isFinite(Number(row.amount)) ? Math.round(Number(row.amount) * 100) : 0), 0) / 100;
export const signature = (row: Payment) => [row.iban.replace(/\s/g, '').toUpperCase(), Math.round(Number(row.amount) * 100), row.currency.toUpperCase(), row.reference.trim().toLowerCase()].join('|');
export const DEMO_CSV = `recipient_name,iban,amount,currency,reference
Northstar Studio,DE89370400440532013000,2450.00,EUR,INV-2026-104
Atlas Logistics,GB82WEST12345698765432,3800.00,EUR,INV-2026-205
Meridian Consulting,FR1420041010050500013M02606,1750.00,EUR,INV-2026-087
Bloom Creative,NL91ABNA0417164300,960.00,EUR,INV-2026-062
Harbor Technologies,DE89370400440532013001,5200.00,EUR,INV-2026-311
Northstar Studio,DE89370400440532013000,2450.00,EUR,INV-2026-104
Atlas Logistics,GB82WEST12345698765432,3800.00,EUR,INV-2026-206
Summit Partners,ES9121000418450200051332,12500.00,EUR,INV-2026-420
Cedar Supplies,IT60X0542811101000000123456,640.00,EUR,INV-2026-033
Lumen Digital,BE68539007547034,1850.00,EUR,INV-2026-119`;

export function validIban(value: string) {
  const iban = value.replace(/\s/g, '').toUpperCase();
  const lengths: Record<string, number> = { AL:28,AD:24,AT:20,AZ:28,BH:22,BE:16,BA:20,BR:29,BG:22,CR:22,HR:21,CY:28,CZ:24,DK:18,DO:28,EE:20,FO:18,FI:18,FR:27,GE:22,DE:22,GI:23,GR:27,GL:18,GT:28,HU:28,IS:26,IE:22,IL:23,IT:27,JO:30,KZ:20,XK:20,KW:30,LV:21,LB:28,LI:21,LT:20,LU:20,MT:31,MR:27,MU:30,MD:24,MC:27,ME:22,NL:18,NO:15,PK:24,PS:29,PL:28,PT:25,QA:29,RO:24,SM:27,SA:24,RS:22,SK:24,SI:19,ES:24,SE:24,CH:21,TN:24,TR:26,AE:23,GB:22,VA:22,UA:29,BY:28,SV:28,LC:32,SC:31,ST:25,TL:23 };
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban) || lengths[iban.slice(0, 2)] !== iban.length) return false;
  const digits = (iban.slice(4) + iban.slice(0,4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  let remainder = 0;
  for (const digit of digits) remainder = (remainder * 10 + Number(digit)) % 97;
  return remainder === 1;
}
export function validateRows(rows: Payment[]): Payment[] {
  const seen = new Set<string>();
  const potential = new Set<string>();
  return rows.map(row => {
    if (row.excluded) return { ...row, errors: [], warnings: [] };
    const errors: string[] = []; const warnings: string[] = [];
    for (const key of COLUMNS) if (!String(row[key as keyof Payment] ?? '').trim()) errors.push(`${key.replace('_', ' ')} is required`);
    if (!validIban(row.iban)) errors.push('Invalid IBAN format or checksum');
    if (!/^\d+(\.\d{1,2})?$/.test(row.amount) || Number(row.amount) <= 0 || !Number.isFinite(Number(row.amount))) errors.push('Amount must be positive with up to 2 decimals');
    if (row.currency !== 'EUR') errors.push('Only EUR is supported');
    const exact = signature(row); const similar = [row.iban.replace(/\s/g, '').toUpperCase(), Number(row.amount), row.currency].join('|');
    if (seen.has(exact)) errors.push('Exact duplicate payment instruction');
    else if (potential.has(similar)) warnings.push('Potential duplicate — different reference');
    seen.add(exact); potential.add(similar);
    return { ...row, errors, warnings };
  });
}
export function parseCsv(text: string, size = new Blob([text]).size): Payment[] {
  if (size > 5 * 1024 * 1024) throw new Error('File exceeds the 5 MB limit.');
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: 'greedy', transformHeader: h => h.trim().replace(/^\uFEFF/, '') });
  if (parsed.errors.length) throw new Error(`CSV structure error: ${parsed.errors[0]?.message ?? 'Malformed file'}`);
  if (!COLUMNS.every(column => parsed.meta.fields?.includes(column))) throw new Error('Missing required columns. Use the downloadable CSV template.');
  if (parsed.data.length > 1000) throw new Error('A batch can contain a maximum of 1,000 payment instructions.');
  if (!parsed.data.length) throw new Error('The CSV contains no payment instructions.');
  return validateRows(parsed.data.map((row, index) => ({ id: `row-${index + 1}`, recipient_name: row['recipient_name']?.trim() ?? '', iban: row['iban']?.trim() ?? '', amount: row['amount']?.trim() ?? '', currency: row['currency']?.trim() ?? '', reference: row['reference']?.trim() ?? '', excluded: false, errors: [], warnings: [], risk: Number(row['amount']) >= 10000 ? 'Blocked' : Number(row['amount']) >= 5000 ? 'Review required' : 'Clear', status: 'Pending', attempts: 0, retryable: false })));
}
export function newBatch(): Batch {
  return { id: 'MP-2026-0128', name: 'December supplier payments', file: '', rows: [], date: '2026-12-10', source: 'Operating account • 4821', step: 0, approval: 'Draft', maker: null, checker: null, audit: [], executed: false };
}
export function approvalIssue(batch: Batch, role: Role, user: string, dual: boolean): string | null {
  if (role !== 'Checker') return 'Switch to the Checker role to approve this batch.';
  if (batch.approval !== 'Awaiting approval') return 'This batch has not been submitted for approval.';
  if (dual && user === batch.maker) return 'The Maker and Checker must be different users.';
  if (activeRows(batch).some(row => row.errors.length)) return 'Resolve blocking validation errors first.';
  return null;
}
export function executionIssue(batch: Batch, dual: boolean): string | null {
  const rows = activeRows(batch);
  if (!rows.length) return 'No payment instructions are included.';
  if (rows.some(row => row.errors.length)) return 'Resolve blocking validation errors before execution.';
  if (rows.some(row => row.risk !== 'Clear')) return 'Unresolved simulated compliance holds prevent execution. Exclude held payments to continue.';
  if (batch.approval !== 'Approved') return 'Required approval is missing. Submit the batch to a Checker.';
  if (dual && (!batch.checker || batch.checker === batch.maker)) return 'A different Checker must approve this batch.';
  return null;
}
export function executeRows(rows: Payment[], completed: ReadonlySet<string>, retry = false): Payment[] {
  const executed = new Set(completed);
  return rows.map(row => {
    if (row.excluded || row.errors.length || row.risk !== 'Clear' || row.status === 'Completed') return row;
    if (retry ? row.status !== 'Failed' || !row.retryable : row.status !== 'Pending' && row.status !== 'Processing') return row;
    const key = signature(row);
    if (executed.has(key)) return { ...row, status: 'Failed', retryable: false, warnings: [...row.warnings, 'Idempotency safeguard: instruction already executed'] };
    const fail = !retry && (row.id === 'row-4' || row.id === 'row-9');
    if (!fail) executed.add(key);
    return { ...row, status: fail ? 'Failed' : 'Completed', attempts: row.attempts + 1, retryable: fail && row.id === 'row-4' };
  });
}
export function downloadCsv(filename: string, rows: unknown[]) {
  const url = URL.createObjectURL(new Blob([Papa.unparse(rows)], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
