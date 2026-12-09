import { createFileRoute } from '@tanstack/react-router';
import { Workflow } from '@/features/payments/workflow';
export const Route = createFileRoute('/mass-payments')({
 head:()=>({meta:[{title:'Create a Batch | Mass Payments'},{name:'description',content:'Upload, validate, review and approve synthetic bulk payment batches with a complete simulated execution workflow.'},{property:'og:title',content:'Create a Batch | Mass Payments'},{property:'og:description',content:'One streamlined workflow from CSV upload to individual payment results.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Workflow,
});
