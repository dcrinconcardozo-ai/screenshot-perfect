import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { PaymentHistory } from '@/features/payments/history';
export const Route = createFileRoute('/payment-history')({
 validateSearch:z.object({batch:z.string().optional()}),
 head:()=>({meta:[{title:'Payment History | Mass Payments'},{name:'description',content:'Review batch history, individual outcomes and audit events in your synthetic payment workspace.'},{property:'og:title',content:'Payment History | Mass Payments'},{property:'og:description',content:'Every batch, every outcome. A complete synthetic payment history.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:HistoryPage,
});
function HistoryPage(){const {batch}=Route.useSearch();const navigate=Route.useNavigate();return <PaymentHistory {...(batch?{selected:batch}:{})} onClose={()=>void navigate({search:{}})}/>;}
