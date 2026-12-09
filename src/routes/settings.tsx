import { createFileRoute } from '@tanstack/react-router';
import { Settings } from '@/features/payments/settings';
export const Route = createFileRoute('/settings')({
 head:()=>({meta:[{title:'Workspace Settings | Mass Payments'},{name:'description',content:'Explore prototype maker-checker roles, illustrative approval policy and simulated risk safeguards.'},{property:'og:title',content:'Workspace Settings | Mass Payments'},{property:'og:description',content:'Manage your demo role and illustrative payment approval policy.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary_large_image'}]}),
 component:Settings,
});
