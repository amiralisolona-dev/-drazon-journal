import {createFileRoute} from '@tanstack/react-router';
import {ReportCoach} from '@/components/journal/report-coach';
export const Route=createFileRoute('/coach')({head:()=>({meta:[{title:'DRAZON JOURNAL — AI Chat'},{name:'description',content:'A natural conversation with DRAZON AI.'}]}),component:ReportCoach});
