import { z } from 'zod';
export const tradeSchema = z.object({
 id:z.string().min(1), symbol:z.string().min(1).max(30), market:z.string().max(40), direction:z.enum(['buy','sell']),
 entry:z.number().positive(), exit:z.number().positive().nullable(), stop:z.number().nonnegative(), target:z.number().nonnegative(), volume:z.number().positive(), contract:z.number().positive(), risk:z.number().nonnegative(), fees:z.number().nonnegative(),
 setup:z.string().max(100), session:z.string().max(50), emotion:z.string().max(100), adherence:z.boolean(), notes:z.string().max(10000), openedAt:z.string().refine(v=>!Number.isNaN(Date.parse(v))), closedAt:z.string().refine(v=>v===''||!Number.isNaN(Date.parse(v))), screenshot:z.string().max(3000000).refine(v=>v===''||/^data:image\/(png|jpeg|webp);base64,/.test(v))
});
export type Trade=z.infer<typeof tradeSchema>;
export const noteSchema=z.object({id:z.string(),date:z.string(),text:z.string().max(10000),mood:z.string().max(100)});
export const messageSchema=z.object({role:z.enum(['user','assistant']),content:z.string().max(30000)});
export const backupSchema=z.object({version:z.literal(2),trades:z.array(tradeSchema).max(10000),notes:z.array(noteSchema).max(10000),messages:z.array(messageSchema).max(500)});
export type Backup=z.infer<typeof backupSchema>;
export type Note=z.infer<typeof noteSchema>;
export type Message=z.infer<typeof messageSchema>;
export const emptyBackup:Backup={version:2,trades:[],notes:[],messages:[]};
export const legacyKeys=['drazon_journal_daily_notes_history_v1','drazon_journal_daily_note_v1','drazon_journal_license_v1','drazon_journal_device_v1','drazon_journal_coach_history_v1'] as const;
export function net(t:Trade){return t.exit===null?null:(t.exit-t.entry)*(t.direction==='buy'?1:-1)*t.volume*t.contract-t.fees;}
export function metrics(trades:Trade[]){
 const closed=trades.filter(t=>t.exit!==null).sort((a,b)=>Date.parse(a.closedAt||a.openedAt)-Date.parse(b.closedAt||b.openedAt));
 const values=closed.map(t=>net(t)??0), wins=values.filter(v=>v>0),losses=values.filter(v=>v<0),profit=wins.reduce((a,b)=>a+b,0),loss=-losses.reduce((a,b)=>a+b,0);
 let equity=0,peak=0,drawdown=0,winStreak=0,lossStreak=0,maxWinStreak=0,maxLossStreak=0;
 const curve=closed.map((t,i)=>{const v=values[i]??0;equity+=v;peak=Math.max(peak,equity);drawdown=Math.max(drawdown,peak-equity);winStreak=v>0?winStreak+1:0;lossStreak=v<0?lossStreak+1:0;maxWinStreak=Math.max(maxWinStreak,winStreak);maxLossStreak=Math.max(maxLossStreak,lossStreak);return {date:(t.closedAt||t.openedAt).slice(0,10),equity,drawdown:peak-equity};});
 const rs=closed.filter(t=>t.risk>0).map(t=>(net(t)??0)/t.risk);
 return {count:closed.length,total:equity,wins:wins.length,losses:losses.length,breakeven:values.filter(v=>v===0).length,winRate:closed.length?wins.length/closed.length*100:null,profitFactor:loss?profit/loss:profit?Infinity:null,expectancy:closed.length?equity/closed.length:null,averageWin:wins.length?profit/wins.length:null,averageLoss:losses.length?-loss/losses.length:null,averageR:rs.length?rs.reduce((a,b)=>a+b,0)/rs.length:null,drawdown,maxWinStreak,maxLossStreak,curve};
}
export function breakdown(trades:Trade[],dimension:string){const groups=new Map<string,Trade[]>();trades.filter(t=>t.exit!==null).forEach(t=>{const d=new Date(t.closedAt||t.openedAt);let key=dimension==='symbol'?t.symbol:dimension==='setup'?t.setup:dimension==='session'?t.session:dimension==='month'?d.toISOString().slice(0,7):dimension==='day'?d.toISOString().slice(0,10):new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-((d.getUTCDay()+6)%7))).toISOString().slice(0,10);key=key||'—';groups.set(key,[...(groups.get(key)??[]),t]);});return [...groups].map(([name,rows])=>({name,...metrics(rows)}));}
export function mergeBackup(a:Backup,b:Backup):Backup {const merge=<T extends {id:string}>(x:T[],y:T[])=>[...new Map([...x,...y].map(v=>[v.id,v])).values()];return backupSchema.parse({version:2,trades:merge(a.trades,b.trades),notes:merge(a.notes,b.notes),messages:[...a.messages,...b.messages].slice(-500)});}
export function downloadJson(data:unknown,name:string){const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}