import { createFileRoute } from '@tanstack/react-router';
import { Overview } from '@/features/payments/overview';
export const Route = createFileRoute('/')({
 head:()=>({meta:[{title:'Overview | Mass Payments'},{name:'description',content:'Your business payment workspace. Track batches, approvals, and outcomes in the Mass Payments prototype.'},{property:'og:title',content:'Overview | Mass Payments'},{property:'og:description',content:'A clear view of business payments, approvals and batch activity.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Overview,
});
