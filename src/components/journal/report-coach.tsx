import {useEffect,useRef,useState,type FormEvent} from 'react';
import {AlertCircle,ArrowUpRight,LockKeyhole,RotateCcw,Send,ShieldCheck,Sparkles,Trash2,Image as ImageIcon} from 'lucide-react';
import {useJournal} from './provider';
import {metrics} from '@/lib/journal';
const money=(n:number|null)=>n===null?'—':!Number.isFinite(n)?'∞':new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
import {askCoach,getStoredLicense} from '@/lib/integration';

export function ReportCoach(){
 const {data,t,saveMessages}=useJournal();
 const [input,setInput]=useState('');
 const [error,setError]=useState('');
 const [sending,setSending]=useState(false);
 const [licenseActive,setLicenseActive]=useState(false);
 const bodyRef=useRef<HTMLDivElement>(null);
 const m=metrics(data.trades);
 const screenshots=data.trades.filter(x=>x.screenshot).slice(-2);
 useEffect(()=>{try{setLicenseActive(!!getStoredLicense());}catch{setLicenseActive(false);}},[]);
 useEffect(()=>{const el=bodyRef.current;if(el)el.scrollTop=el.scrollHeight;},[data.messages,sending,error]);
 async function send(e?:FormEvent){
  e?.preventDefault();
  const question=input.trim();
  if(!question||sending||!licenseActive)return;
  setError('');
  setSending(true);
  const context={
   overview:{loggedTrades:data.trades.length,closedTrades:m.count,wins:m.wins,losses:m.losses,winRate:m.winRate,netPnl:m.total,averageWin:m.averageWin,averageLoss:m.averageLoss,profitFactor:m.profitFactor,expectancy:m.expectancy,maxDrawdown:m.drawdown,maxWinStreak:m.maxWinStreak,maxLossStreak:m.maxLossStreak},
   trades:data.trades.slice(-80).map(x=>({symbol:x.symbol,market:x.market,direction:x.direction,entry:x.entry,exit:x.exit,stop:x.stop,target:x.target,volume:x.volume,contract:x.contract,risk:x.risk,setup:x.setup,session:x.session,emotion:x.emotion,adherence:x.adherence,notes:x.notes,openedAt:x.openedAt,closedAt:x.closedAt,closed:x.exit!==null})),
   reflections:data.notes.slice(-40).map(x=>({date:x.date,mood:x.mood,text:x.text})),
   screenshotLabels:screenshots.map(x=>({symbol:x.symbol,date:x.openedAt,setup:x.setup}))
  };
  const images=screenshots.map(x=>({label:[x.symbol,x.setup,x.openedAt].filter(Boolean).join(' · '),dataUrl:x.screenshot}));
  try{
   const answer=await askCoach({message:question,history:data.messages.slice(-12),context,images});
   const saved=saveMessages([...data.messages.slice(-498),{role:'user',content:question},{role:'assistant',content:answer}]);
   if(!saved)throw new Error(t('ذخیره گفتگو انجام نشد. ابتدا نسخه پشتیبان بگیر.','The conversation could not be saved. Export a backup and try again.'));
   setInput('');
  }catch(err){
   setError(err instanceof Error?err.message:t('ارتباط با مربی برقرار نشد.','Could not connect to the coach.'));
  }finally{setSending(false);}
 }
 return <section className="report-coach-section">
  <div className="report-coach-heading"><div><span className="eyebrow">DRAZON INTELLIGENCE</span><h2>{t('مربی هوشمند ترید','AI trading coach')}</h2><p>{t('پایین گزارش عملکرد، درباره معاملات و مسیر پیشرفتت گفت‌وگو کن.','Ask about your trades, decisions, and progress right below your performance report.')}</p></div><div className="ai-icon small"><Sparkles size={20}/></div></div>
  <div className="coach-layout">
   <div className="panel chat-panel">
    <div className="panel-header"><div className="chat-title"><div className="ai-icon small"><Sparkles size={20}/></div><div><h2>DRAZON AI</h2><p>{t('مربی اختصاصی معامله‌گری','Your dedicated trading coach')}</p></div></div><button className="icon-btn" type="button" aria-label={t('پاک کردن گفتگو','Clear chat')} title={t('پاک کردن گفتگو','Clear chat')} onClick={()=>{if(confirm(t('تاریخچه این گفتگو پاک شود؟','Clear this chat history?')))saveMessages([]);}}><Trash2 size={18}/></button></div>
    <div className="chat-body" ref={bodyRef}>
     {!data.messages.length?<div className="coach-welcome"><div className="ai-icon"><Sparkles size={29}/></div><h2>{t('هر معامله، فرصتی برای یادگیری.','Every trade is a chance to learn.')}</h2><p>{t('مربی به آمار، معاملات ثبت‌شده، یادداشت‌ها و تصاویر نمودار اخیرت دسترسی دارد. هر سؤال مرتبط با ترید داری آزادانه بپرس.','Your coach can review your stats, logged trades, notes, and recent chart screenshots. Ask any trading-related question.')}</p><div className="chat-suggestions">{[['عملکرد معاملاتی من را تحلیل کن','Analyze my trading performance'],['بزرگ‌ترین اشتباه من چیست؟','What is my biggest mistake?'],['از روی ژورنالم چه چیزی را باید بهتر کنم؟','What should I improve based on my journal?']].map(([fa,en])=><button type="button" key={en} onClick={()=>setInput(t(fa??'',en??''))}>{t(fa??'',en??'')}<ArrowUpRight size={14}/></button>)}</div></div>:data.messages.map((message,i)=><div className={'chat-message '+message.role} key={i}><strong>{message.role==='assistant'?'DRAZON AI':t('شما','You')}</strong><p>{message.content}</p></div>)}
     {sending&&<div className="chat-message assistant"><strong>DRAZON AI</strong><p>{t('در حال بررسی ژورنال و آماده‌سازی پاسخ…','Reviewing your journal and preparing a response…')}</p></div>}
     {error&&<div role="alert" className="chat-error"><AlertCircle size={18}/><p>{error}</p><button className="text-button" type="button" onClick={()=>void send()}><RotateCcw size={15}/>{t('تلاش مجدد','Retry')}</button></div>}
    </div>
    <div className="connection-notice"><LockKeyhole size={14}/>{licenseActive?t('مجوز فعال • ارتباط امن از طریق Supabase','License active • secure Supabase connection'):t('برای استفاده از مربی، ابتدا مجوز را در تنظیمات فعال کن.','Activate your license in Settings to use the coach.')}</div>
    <form className="chat-composer" onSubmit={send}><textarea aria-label={t('پیام به مربی','Message your coach')} value={input} onChange={e=>setInput(e.target.value)} placeholder={t('سؤالت درباره ترید را بنویس…','Ask your trading question…')} rows={2}/><button className="primary-btn" type="submit" disabled={!input.trim()||sending||!licenseActive} aria-label={t('ارسال پیام','Send message')}>{sending?t('در حال ارسال…','Sending…'):<Send size={18}/>}</button></form>
    <p className="chat-disclaimer">{t('اطلاعات ژورنال فقط برای تحلیل معاملاتی ارسال می‌شود. پاسخ‌ها تضمین سود یا سیگنال قطعی نیستند.','Journal data is used only for trading analysis. Responses are not guaranteed profits or certain signals.')}</p>
   </div>
   <aside className="panel context-panel"><div className="panel-header"><h2>{t('اطلاعات در دسترس مربی','Coach context')}</h2><ShieldCheck size={18}/></div><p>{t('خلاصه کل عملکرد، ۸۰ معامله اخیر، ۴۰ یادداشت اخیر و تا ۲ تصویر نمودار آخر در تحلیل استفاده می‌شود.','The coach receives overall performance, up to 80 recent trades, 40 recent notes, and up to 2 latest chart screenshots.')}</p>{[[t('معاملات ثبت‌شده','Logged trades'),String(data.trades.length)],[t('معاملات بسته‌شده','Closed trades'),String(m.count)],[t('سود / زیان خالص','Net P/L'),money(m.total)],[t('نرخ برد','Win rate'),m.winRate===null?'—':m.winRate.toFixed(1)+'%'],[t('یادداشت‌ها','Notes'),String(data.notes.length)]].map(([k,v])=><div className="context-row" key={k}><span>{k}</span><strong dir="ltr">{v}</strong></div>)}<div className="provider-info"><ImageIcon size={20}/><strong>{t('تحلیل تصویر نمودار','Chart image analysis')}</strong><p>{screenshots.length?t(String(screenshots.length)+' تصویر اخیر برای بررسی بصری ارسال می‌شود.',String(screenshots.length)+' recent screenshot(s) will be sent for visual review.'):t('هنوز تصویری در معاملاتت بارگذاری نشده.','No trade screenshots have been uploaded yet.')}</p></div><div className="provider-info"><LockKeyhole size={20}/><strong>{t('حریم خصوصی','Privacy')}</strong><p>{t('کلید سرویس فقط روی سرور می‌ماند؛ گفتگو روی همین دستگاه ذخیره می‌شود.','The provider key stays server-side; chat history is stored on this device.')}</p></div></aside>
  </div>
 </section>;
}