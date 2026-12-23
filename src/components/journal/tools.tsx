import {useEffect,useState,type FormEvent} from 'react';
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Link} from '@tanstack/react-router';
import {Sparkles,Send,Trash2,RotateCcw,ShieldCheck,Download,Upload,Smartphone,Languages,Palette,LockKeyhole,Database,NotebookPen,Check,ArrowUpRight,Copy} from 'lucide-react';
import {useJournal} from './provider';
import {playUiSound} from '@/lib/ui-sound';
import {PageHeading,money} from './dashboard';
import {backupSchema,emptyBackup,downloadJson,legacyKeys,mergeBackup,messageSchema,noteSchema,metrics,type Backup} from '@/lib/journal';
import {activateLicense,askCoach,existingSupabase,getStoredLicense,validateStoredLicense,createWebLicenseLink,redeemWebLicenseLink,checkWebLicenseApproval,listPendingWebLicenseRequests,respondToWebLicenseRequest,type PendingWebLicenseRequest} from '@/lib/integration';
import {Dialog,DialogContent,DialogTitle,DialogDescription} from '@/components/ui/dialog';
async function loadAppVersion(){const response=await fetch('/app-update.json?version='+Date.now(),{cache:'no-store'});if(!response.ok)throw new Error('version_manifest_unavailable');const info=await response.json() as {version:string;webVersion?:string};if(Capacitor.isNativePlatform()){const native=await App.getInfo();return native.version;}return info.webVersion??info.version;}
export function Notes(){const {data,t,saveNote}=useJournal();const [date,setDate]=useState(new Date().toLocaleDateString('en-CA')),[text,setText]=useState(''),[mood,setMood]=useState(''),[saved,setSaved]=useState(false);useEffect(()=>{const n=data.notes.find(n=>n.date===date);setText(n?.text??'');setMood(n?.mood??'');setSaved(false);},[date,data.notes]);async function submit(e:FormEvent){e.preventDefault();try{await validateStoredLicense();}catch(err){alert(err instanceof Error?err.message:t('برای ثبت یادداشت ابتدا لایسنس را فعال کن.','Activate your license before saving a reflection.'));return;}if(saveNote({id:data.notes.find(n=>n.date===date)?.id??crypto.randomUUID(),date,text,mood}))setSaved(true);}return <><PageHeading fa="یک لحظه برای بازنگری" en="A moment to reflect" subfa="ذهن آرام، تصمیم دقیق. قبل و بعد از بازار بنویس." suben="A calmer mind. A clearer decision. Reflect before and after the market." action={false}/><div className="notes-layout"><form className="panel note-form" onSubmit={submit}><div className="panel-header"><h2><NotebookPen size={20}/>{t('یادداشت روزانه','Daily reflection')}</h2><input type="date" aria-label={t('تاریخ یادداشت','Reflection date')} value={date} onChange={e=>setDate(e.target.value)} required/></div><div className="reflection-prompts"><strong>{t('امروز به چه چیزی متعهدی؟','What will you commit to today?')}</strong><span>{t('برنامه ورود و خروج، مدیریت ریسک و درس امروزت را بنویس.','Write your entry and exit plan, your risk limits, and today’s lessons.')}</span></div><label className="field"><span>{t('حالت ذهنی','Mindset')}</span><input value={mood} maxLength={100} onChange={e=>{setMood(e.target.value);setSaved(false);}} placeholder={t('آرام، متمرکز، مضطرب…','Calm, focused, anxious…')}/></label><label className="field"><span>{t('بازنگری امروز','Today’s reflection')}</span><textarea rows={12} value={text} maxLength={10000} onChange={e=>{setText(e.target.value);setSaved(false);}} placeholder={t('چه چیزی خوب پیش رفت؟ چه چیزی را می‌توانم بهتر انجام دهم؟','What went well? What could I do better?')} required/></label><button className="primary-btn" type="submit"><Check size={16}/>{saved?t('ذخیره شد','Saved'):t('ذخیره یادداشت','Save reflection')}</button></form><div className="panel note-history"><div className="panel-header"><h2>{t('یادداشت‌های گذشته','Reflection history')}</h2><span className="pill">{data.notes.length}</span></div>{!data.notes.length?<div className="empty"><NotebookPen size={28}/><strong>{t('اولین صفحه را بنویس','Write your first page')}</strong><p>{t('یادداشت‌های تو اینجا محفوظ می‌مانند.','Your reflections will be collected here.')}</p></div>:data.notes.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(n=><button className={`note-history-item ${date===n.date?'selected':''}`} key={n.id} onClick={()=>setDate(n.date)}><small>{n.date}</small><strong>{n.mood||t('یادداشت روزانه','Daily reflection')}</strong><p>{n.text.slice(0,120)}</p></button>)}</div></div></>;}
export function Coach(){
 const {data,t,saveMessages}=useJournal();
 const [input,setInput]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false),[licenseActive,setLicenseActive]=useState(false);
 const m=metrics(data.trades);
 useEffect(()=>{try{setLicenseActive(!!getStoredLicense());}catch{setLicenseActive(false);}},[]);
 async function send(e?:FormEvent){
  e?.preventDefault();
  const question=input.trim();
  if(!question||sending)return;
  setError('');setSending(true);
  const context={metrics:{closedTrades:m.count,netPnl:m.total,winRate:m.winRate},recentTrades:data.trades.filter(x=>x.exit!==null).slice(-12).map(x=>({symbol:x.symbol,direction:x.direction,entry:x.entry,exit:x.exit,stop:x.stop,target:x.target,volume:x.volume,risk:x.risk,fees:x.fees,setup:x.setup,session:x.session,emotion:x.emotion,adherence:x.adherence,notes:x.notes,openedAt:x.openedAt,closedAt:x.closedAt})),recentReflections:data.notes.slice(-5).map(x=>({date:x.date,mood:x.mood,text:x.text.slice(0,1200)}))};
  try{
   const answer=await askCoach({message:question,history:data.messages.slice(-12),context});
   const saved=saveMessages([...data.messages.slice(-498),{role:'user',content:question},{role:'assistant',content:answer}]);
   if(!saved)throw new Error(t('ذخیره گفتگو انجام نشد. از نسخه پشتیبان استفاده کن.','The conversation could not be saved. Export a backup and try again.'));
   setInput('');
  }catch(err){setError(err instanceof Error?err.message:t('ارتباط با مربی برقرار نشد.','Could not connect to the coach.'));}
  finally{setSending(false);}
 }
 return <><PageHeading fa="مربی هوشمند DRAZON" en="Your DRAZON AI coach" subfa="نگاهی عمیق‌تر به تصمیم‌ها، الگوها و ذهنیت معاملاتی تو." suben="A deeper look at your decisions, patterns, and trading mindset." action={false}/><div className="coach-layout"><div className="panel chat-panel"><div className="panel-header"><div className="chat-title"><div className="ai-icon small"><Sparkles size={20}/></div><div><h2>DRAZON AI</h2><p>{t('مربی تخصصی معامله‌گری','Specialist trading coach')}</p></div></div><button className="icon-btn" aria-label={t('پاک کردن گفتگو','Clear chat')} onClick={()=>{if(confirm(t('تاریخچه گفتگو پاک شود؟','Clear your chat history?')))saveMessages([]);}}><Trash2 size={18}/></button></div><div className="chat-body">{!data.messages.length?<div className="coach-welcome"><div className="ai-icon"><Sparkles size={29}/></div><h2>{t('هر معامله، فرصتی برای یادگیری.','Every trade is a chance to learn.')}</h2><p>{t('درباره مدیریت ریسک، انضباط یا عملکرد ژورنالت سؤال کن.','Ask about risk management, discipline, or your journal performance.')}</p><div className="chat-suggestions">{[['عملکرد من را تحلیل کن','Analyze my performance'],['چطور ریسک را مدیریت کنم؟','How can I manage risk?'],['الگوهای رفتاری من چیست؟','What are my behavioral patterns?']].map(([fa,en])=><button key={en} onClick={()=>setInput(t(fa??'',en??''))}>{t(fa??'',en??'')}<ArrowUpRight size={14}/></button>)}</div></div>:data.messages.map((message,i)=><div className={'chat-message '+message.role} key={i}><strong>{message.role==='assistant'?'DRAZON AI':t('شما','You')}</strong><p>{message.content}</p></div>)}{error&&<div role="alert" className="chat-error"><AlertCircle size={18}/><p>{error}</p><button className="text-button" onClick={()=>void send()}><RotateCcw size={15}/>{t('تلاش مجدد','Retry')}</button></div>}</div><div className="connection-notice"><LockKeyhole size={14}/>{licenseActive?t('مجوز فعال است • پیام از مسیر امن Supabase به مربی ارسال می‌شود','License active • messages are sent securely to the Supabase coach function'):t('برای استفاده از مربی، ابتدا مجوز را در تنظیمات فعال کن','Activate your license in Settings to use the coach')}</div><form className="chat-composer" onSubmit={send}><textarea aria-label={t('پیام به مربی','Message your coach')} value={input} onChange={e=>setInput(e.target.value)} placeholder={t('سؤال خود را بنویس…','Ask your coach…')} rows={2}/><button className="primary-btn" type="submit" disabled={!input.trim()||sending||!licenseActive} aria-label={t('ارسال پیام','Send message')}>{sending?t('در حال ارسال…','Sending…'):<Send size={18}/>}</button></form><p className="chat-disclaimer">{t('تحلیل هوشمند جایگزین تصمیم‌گیری شما نیست؛ توصیه مالی ارائه نمی‌شود.','AI reflections are not financial advice. Your decisions remain your own.')}</p></div><aside className="panel context-panel"><div className="panel-header"><h2>{t('زمینه ژورنال','Journal context')}</h2><Database size={18}/></div><p>{t('برای پاسخ دقیق‌تر، خلاصه عملکرد، معاملات اخیر و یادداشت‌های مرتبط ارسال می‌شود.','A summary of performance, recent trades, and relevant reflections is shared for better answers.')}</p>{[[t('معاملات بسته','Closed trades'),String(m.count)],[t('سود خالص','Net P/L'),money(m.total)],[t('نرخ برد','Win rate'),m.winRate===null?'—':m.winRate.toFixed(1)+'%']].map(([k,v])=><div className="context-row" key={k}><span>{k}</span><strong dir="ltr">{v}</strong></div>)}<Link className="secondary-btn" to="/analytics">{t('رفتن به تحلیل','Jump to analytics')}<ArrowUpRight size={16}/></Link><div className="provider-info"><ShieldCheck size={21}/><strong>{t('اعتبارسنجی مجوز و دستگاه','License & device validation')}</strong><p>{t('کلید Groq در سمت سرور باقی می‌ماند و در مرورگر قرار نمی‌گیرد.','The Groq API key stays on the server and is never exposed in the browser.')}</p></div></aside></div></>;
}
function escapePdfText(value:unknown){return String(value??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]??c));}
export function SettingsPage(){
 const {data,t,lang,setLang,theme,setTheme,soundEnabled,setSoundEnabled,replace}=useJournal();
 const [pending,setPending]=useState<Backup|null>(null),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [licenseCode,setLicenseCode]=useState(''),[licenseInfo,setLicenseInfo]=useState(getStoredLicense),[activating,setActivating]=useState(false);
 const [appVersion,setAppVersion]=useState('1.0.6');
 const [webLink,setWebLink]=useState(''),[linkRedeeming,setLinkRedeeming]=useState(false);
 const [webRequests,setWebRequests]=useState<PendingWebLicenseRequest[]>([]),[respondingRequest,setRespondingRequest]=useState('');
 // Keep the settings screen responsive: non-essential network checks start after the first paint.
 useEffect(()=>{
  let active=true;
  const timer=window.setTimeout(()=>{
   if(!active)return;
   const stored=getStoredLicense();
   setLicenseInfo(stored);
   if(stored)void validateStoredLicense().then(()=>{if(active)setLicenseInfo(getStoredLicense());}).catch(()=>{if(active)setLicenseInfo(null);});
   void loadAppVersion().then(version=>{if(active)setAppVersion(version);}).catch(()=>{});
  },450);
  return()=>{active=false;window.clearTimeout(timer);};
 },[]);
 useEffect(()=>{
  const params=new URLSearchParams(window.location.search);
  const token=params.get('web');
  if(!token)return;
  setLinkRedeeming(true);
  void redeemWebLicenseLink(token).then(()=>{
   setNotice(t('درخواست اتصال ارسال شد؛ برای فعال‌سازی، باید آن را از گوشی اندروید تأیید کنی.','Connection request sent. Approve it from your Android phone to activate this computer.'));
  }).catch(err=>{
   setError(err instanceof Error?err.message:t('این لینک نامعتبر است یا قبلاً استفاده شده.','This link is invalid or has already been used.'));
  }).finally(()=>{
   params.delete('web');
   const query=params.toString();
   window.history.replaceState({},'',window.location.pathname+(query?'?'+query:'')+window.location.hash);
   setLinkRedeeming(false);
  });
 },[]);
 useEffect(()=>{
  if(Capacitor.isNativePlatform()||!window.localStorage.getItem('drazon_journal_web_request_v1'))return;
  let active=true,checking=false,finished=false;
  let timer:number|undefined;
  const check=async()=>{
   if(checking||!active||finished)return;checking=true;
   try{
    const result=await checkWebLicenseApproval();
    if(result.valid){finished=true;if(timer)window.clearInterval(timer);setLicenseInfo(getStoredLicense());setNotice(t('اتصال کامپیوتر با تأیید گوشی فعال شد.','Computer access was approved from your phone.'));setLinkRedeeming(false);}
   }catch(err){
    if(active){finished=true;if(timer)window.clearInterval(timer);setError(err instanceof Error?err.message:t('درخواست اتصال رد شد یا اعتبار آن تمام شد.','The connection request was rejected or expired.'));setLinkRedeeming(false);}
   }finally{checking=false;}
  };
  setLinkRedeeming(true);
  void check();
  timer=window.setInterval(()=>void check(),3000);
  return()=>{active=false;if(timer)window.clearInterval(timer);};
 },[]);
 useEffect(()=>{
  if(!Capacitor.isNativePlatform()||!licenseInfo?.code){setWebRequests([]);return;}
  let active=true,loading=false;
  const refresh=async()=>{
   if(loading||!active)return;loading=true;
   try{const items=await listPendingWebLicenseRequests();if(active)setWebRequests(items);}
   catch{if(active)setWebRequests([]);}
   finally{loading=false;}
  };
  void refresh();
  const timer=window.setInterval(()=>void refresh(),4000);
  return()=>{active=false;window.clearInterval(timer);};
 },[licenseInfo?.code]);
 async function handleWebRequest(requestId:string,approve:boolean){
  setRespondingRequest(requestId);setError('');
  try{
   await respondToWebLicenseRequest(requestId,approve);
   setNotice(approve?t('اتصال کامپیوتر تأیید شد.','Computer connection approved.'):t('درخواست اتصال رد شد.','Connection request rejected.'));
   setWebRequests(current=>current.filter(item=>item.id!==requestId));
  }catch(err){setError(err instanceof Error?err.message:t('ثبت پاسخ انجام نشد.','Could not submit your response.'));}
  finally{setRespondingRequest('');}
 }
 async function submitLicense(e:FormEvent){
  e.preventDefault();setActivating(true);setError('');setNotice('');setWebLink('');
  const submittedCode=licenseCode;
  try{
   await activateLicense(submittedCode);
   setLicenseInfo(getStoredLicense());setLicenseCode('');
   if(Capacitor.isNativePlatform()){
    try{
     const link=await createWebLicenseLink(submittedCode);
     setWebLink(link.webUrl);
     setNotice(t('لایسنس فعال شد. لینک اختصاصی نسخه کامپیوتر آماده است.','License activated. Your private computer link is ready.'));
    }catch{
     setNotice(t('لایسنس فعال شد، اما ساخت لینک کامپیوتر انجام نشد. دوباره فعال‌سازی را بزن.','License activated, but the computer link could not be created. Activate again to retry.'));
    }
   }else{
    setNotice(t('لایسنس با موفقیت روی این دستگاه فعال شد.','License successfully activated on this device.'));
   }
  }catch(err){
   setError(err instanceof Error?err.message:t('فعال‌سازی لایسنس انجام نشد.','License activation failed.'));
  }finally{setActivating(false);}
 }
 async function generateWebLink(){
  const stored=getStoredLicense();
  if(!stored?.code){setError(t('برای ساخت لینک، ابتدا لایسنس را دوباره وارد کن.','Re-enter your license to create a computer link.'));return;}
  setActivating(true);setError('');setNotice('');
  try{
   const link=await createWebLicenseLink(stored.code);
   setWebLink(link.webUrl);
   setNotice(t('لینک اختصاصی جدید آماده شد. لینک قبلی دیگر قابل استفاده نیست.','A new private link is ready. The previous unused link has been revoked.'));
  }catch(err){
   setError(err instanceof Error?err.message:t('ساخت لینک نسخه کامپیوتر انجام نشد.','Could not create the computer access link.'));
  }finally{setActivating(false);}
 }
 async function copyWebLink(){
  try{
   if(!navigator.clipboard?.writeText)throw new Error('clipboard_unavailable');
   await navigator.clipboard.writeText(webLink);
   setNotice(t('لینک کپی شد.','Link copied.'));
  }catch{
   setNotice(t('کادر لینک را انتخاب کن و به‌صورت دستی کپی کن.','Select the link field and copy it manually.'));
  }
 }
 async function importFile(file:File|undefined){
  if(!file)return;setError('');setNotice('');try{await validateStoredLicense();}catch(err){setError(err instanceof Error?err.message:t('برای بازیابی اطلاعات ابتدا لایسنس را فعال کن.','Activate your license before restoring data.'));return;}
  if(file.size>25000000){setError(t('فایل بیش از ۲۵ مگابایت است.','File exceeds 25 MB.'));return;}
  try{setPending(backupSchema.parse(JSON.parse(await file.text())));}
  catch{setError(t('فایل معتبر نسخه ۲ نیست. هیچ داده‌ای تغییر نکرد.','Not a valid v2 backup. No data has changed.'));}
 }
 function exportPdf(){
  try{
   const rows=data.trades.slice().sort((a,b)=>Date.parse(b.openedAt)-Date.parse(a.openedAt));
   const date=(v:string)=>v?new Date(v).toLocaleString(lang==='fa'?'fa-IR':'en-US'):'—';
   const number=(v:number)=>new Intl.NumberFormat(lang==='fa'?'fa-IR':'en-US',{maximumFractionDigits:5}).format(v);
   const body=rows.map((trade,index)=>{
    const pnl=trade.exit===null?null:(trade.exit-trade.entry)*(trade.direction==='buy'?1:-1)*trade.volume*trade.contract-trade.fees;
    const details=[
     [t('تاریخ ورود','Opened'),date(trade.openedAt)],[t('تاریخ خروج','Closed'),date(trade.closedAt)],
     [t('نوع بازار','Market'),trade.market],[t('جهت','Direction'),trade.direction.toUpperCase()],
     [t('قیمت ورود','Entry'),number(trade.entry)],[t('قیمت خروج','Exit'),trade.exit===null?'—':number(trade.exit)],
     [t('حد ضرر','Stop loss'),number(trade.stop)],[t('حد سود','Take profit'),number(trade.target)],
     [t('حجم','Volume'),number(trade.volume)],[t('ضریب قرارداد','Contract'),number(trade.contract)],
     [t('ریسک','Risk'),number(trade.risk)],[t('کارمزد','Fees'),number(trade.fees)],
     [t('ستاپ','Setup'),trade.setup],[t('سشن','Session'),trade.session],
     [t('احساسات','Emotion'),trade.emotion],[t('پایبندی به پلن','Plan followed'),trade.adherence?t('بله','Yes'):t('خیر','No')]
    ];
    const detailRows=details.map(([label,value])=>'<tr><th>'+escapePdfText(label)+'</th><td>'+escapePdfText(value)+'</td></tr>').join('');
    const screenshot=trade.screenshot?'<div class="chart"><strong>'+escapePdfText(t('تصویر ثبت‌شده معامله','Trade screenshot'))+'</strong><img src="'+trade.screenshot+'" /></div>':'';
    return '<tbody class="trade"><tr class="main"><td>'+(index+1)+'</td><td>'+escapePdfText(trade.symbol)+'</td><td>'+escapePdfText(trade.direction.toUpperCase())+'</td><td>'+escapePdfText(number(trade.entry))+'</td><td>'+escapePdfText(trade.exit===null?'—':number(trade.exit))+'</td><td>'+escapePdfText(pnl===null?t('باز','Open'):number(pnl))+'</td><td>'+escapePdfText(trade.exit===null?t('باز','Open'):t('بسته','Closed'))+'</td></tr><tr><td colspan="7"><div class="details"><table>'+detailRows+'</table><div class="notes"><strong>'+escapePdfText(t('یادداشت معامله','Trade notes'))+':</strong> '+escapePdfText(trade.notes||'—')+'</div>'+screenshot+'</div></td></tr></tbody>';
   }).join('');
   const html='<!doctype html><html lang="'+lang+'" dir="'+(lang==='fa'?'rtl':'ltr')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DRAZON JOURNAL - '+escapePdfText(t('گزارش معاملات','Trade report'))+'</title><style>@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;color:#20252b;font-size:10px;margin:0}h1{font-size:20px;margin:0 0 5px}p{color:#59616b;margin:4px 0 14px}.summary{display:flex;gap:22px;padding:10px;background:#f1f3f5;border-radius:6px;margin-bottom:14px}.summary b{font-size:12px}table{width:100%;border-collapse:collapse}.main th,.main td{border:1px solid #d9dde2;padding:8px;text-align:center}.main{background:#f1f3f5;font-weight:bold}.trade{break-inside:avoid}.details{padding:9px 4px 14px}.details table{width:100%;margin-bottom:8px}.details th,.details td{border:1px solid #e1e4e8;padding:5px;text-align:start;width:25%}.details th{background:#f7f8fa}.notes{line-height:1.9;white-space:pre-wrap;margin:7px 0}.chart{margin-top:8px}.chart img{display:block;max-width:280px;max-height:180px;object-fit:contain;margin-top:5px}.empty{padding:20px;text-align:center;border:1px solid #ddd}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}</style></head><body><h1>DRAZON JOURNAL</h1><p>'+escapePdfText(t('گزارش کامل معاملات','Complete trading report'))+' · '+escapePdfText(new Date().toLocaleString(lang==='fa'?'fa-IR':'en-US'))+'</p><div class="summary"><span>'+escapePdfText(t('تعداد معاملات','Total trades'))+': <b>'+rows.length+'</b></span><span>'+escapePdfText(t('بسته‌شده','Closed'))+': <b>'+rows.filter(x=>x.exit!==null).length+'</b></span><span>'+escapePdfText(t('باز','Open'))+': <b>'+rows.filter(x=>x.exit===null).length+'</b></span></div>'+(rows.length?'<table><thead><tr><th>#</th><th>'+escapePdfText(t('نماد','Symbol'))+'</th><th>'+escapePdfText(t('جهت','Side'))+'</th><th>'+escapePdfText(t('ورود','Entry'))+'</th><th>'+escapePdfText(t('خروج','Exit'))+'</th><th>'+escapePdfText(t('سود/زیان خالص','Net P/L'))+'</th><th>'+escapePdfText(t('وضعیت','Status'))+'</th></tr></thead>'+body+'</table>':'<div class="empty">'+escapePdfText(t('هنوز معامله‌ای ثبت نشده است.','No trades have been recorded yet.'))+'</div>')+'</body></html>';
   const win=window.open('','_blank');if(!win){setError(t('اجازه بازشدن پنجره گزارش داده نشد. پنجره‌های بازشو را فعال کن.','The report window was blocked. Please allow pop-ups and try again.'));return;}
   win.document.open();win.document.write(html);win.document.close();win.onload=()=>{win.focus();win.print();};
   setNotice(t('گزارش آماده است؛ در پنجره چاپ گزینه ذخیره به‌صورت PDF را انتخاب کن.','Your report is ready. Choose Save as PDF in the print dialog.'));
  }catch{setError(t('ساخت گزارش PDF انجام نشد. دوباره تلاش کن.','Could not create the PDF report. Please try again.'));}
 }
 return <><PageHeading fa="تنظیمات" en="Settings" subfa="ظاهر برنامه و اطلاعات معاملاتی‌ات را مدیریت کن." suben="Manage your app appearance and trading records." action={false}/>{error&&<div className="error-banner" role="alert">{error}</div>}{notice&&<div className="notice-banner" role="status">{notice}</div>}<div className="settings-grid"><section className="panel settings-panel settings-appearance" aria-label={t('تنظیمات نمایش','Display settings')}><div className="setting-row"><div className="setting-label"><strong>{t('زبان','Language')}</strong></div><div className="segment settings-segment"><button type="button" className={lang==='fa'?'selected':''} aria-pressed={lang==='fa'} onClick={()=>{playUiSound(soundEnabled);setLang('fa');}}>فارسی</button><button type="button" className={lang==='en'?'selected':''} aria-pressed={lang==='en'} onClick={()=>{playUiSound(soundEnabled);setLang('en');}}>English</button></div></div><div className="setting-row"><div className="setting-label"><strong>{t('تم','Theme')}</strong></div><div className="segment settings-segment"><button type="button" className={theme==='dark'?'selected':''} aria-pressed={theme==='dark'} onClick={()=>{playUiSound(soundEnabled);setTheme('dark');}}>{t('تیره','Dark')}</button><button type="button" className={theme==='light'?'selected':''} aria-pressed={theme==='light'} onClick={()=>{playUiSound(soundEnabled);setTheme('light');}}>{t('روشن','Light')}</button></div></div><div className="setting-row"><div className="setting-label"><strong>{t('صدای کلیک دکمه‌ها','Button click sound')}</strong></div><div className="segment settings-segment"><button type="button" className={soundEnabled?'selected':''} aria-pressed={soundEnabled} onClick={()=>{playUiSound(true);setSoundEnabled(!soundEnabled);}}>{soundEnabled?t('روشن','On'):t('خاموش','Off')}</button></div></div></section><section className="panel settings-panel license-settings"><h2><LockKeyhole size={20}/>{t('لایسنس برنامه','App license')}</h2><p>{t('برای ثبت معامله و استفاده از مربی هوشمند، لایسنس معتبر را فعال کن. هر لایسنس حداکثر روی دو دستگاه قابل فعال‌سازی است.','Activate a valid license to log trades and use the AI coach. Each license can be activated on up to two devices.')}</p>{licenseInfo?<div className="license-status"><span className="license-status-dot"/><div><strong>{t('لایسنس روی این دستگاه فعال است','License is active on this device')}</strong><small>{t('ظرفیت دستگاه‌ها','Device limit')}: {licenseInfo.maxDevices??2} · {licenseInfo.expiresAt?t('انقضا','Expires')+': '+new Date(licenseInfo.expiresAt).toLocaleDateString(lang==='fa'?'fa-IR':'en-US'):t('بدون تاریخ انقضا','No expiration date')}</small></div></div>:<div className="license-status inactive"><span className="license-status-dot"/><div><strong>{t('لایسنس فعال نیست','No active license')}</strong><small>{t('امکانات ثبت و ارسال پیام تا فعال‌سازی قفل هستند.','Trade logging and coach messaging are locked until activation.')}</small></div></div>}{linkRedeeming&&<div className="notice-banner" role="status">{t('در انتظار تأیید گوشی اندروید…','Waiting for approval from your Android phone…')}</div>}{Capacitor.isNativePlatform()&&licenseInfo&&!webLink&&<button type="button" className="secondary-btn" disabled={activating} onClick={()=>void generateWebLink()}>{activating?t('در حال ساخت لینک…','Creating link…'):t('ساخت لینک نسخه کامپیوتر','Create computer access link')}</button>}{webLink&&Capacitor.isNativePlatform()&&<div className="field"><span>{t('لینک اختصاصی نسخه کامپیوتر','Private computer access link')}</span><input value={webLink} readOnly dir="ltr" onFocus={e=>e.currentTarget.select()}/><button type="button" className="secondary-btn" onClick={()=>void copyWebLink()}><Copy size={16}/>{t('کپی لینک','Copy link')}</button><small>{t('لینک ۲۴ ساعت اعتبار دارد؛ کامپیوتر فقط پس از تأیید این گوشی فعال می‌شود.','The link expires in 24 hours. This computer activates only after approval from this phone.')}</small></div>}{Capacitor.isNativePlatform()&&webRequests.length>0&&<div className="field"><strong>{t('درخواست‌های اتصال کامپیوتر','Computer connection requests')}</strong><small>{t('فقط در صورت درخواست خودت، اتصال را تأیید کن.','Approve only if you initiated this request.')}</small>{webRequests.map(request=><div key={request.id} className="license-status"><span className="license-status-dot"/><div><strong>{request.device_label||'DRAZON JOURNAL Web'}</strong><small>{new Date(request.created_at).toLocaleString(lang==='fa'?'fa-IR':'en-US')} · {t('در انتظار تأیید','Awaiting approval')}</small><div className="setting-buttons"><button type="button" className="primary-btn" disabled={!!respondingRequest} onClick={()=>void handleWebRequest(request.id,true)}>{respondingRequest===request.id?t('در حال ثبت…','Saving…'):t('تأیید اتصال','Approve')}</button><button type="button" className="secondary-btn" disabled={!!respondingRequest} onClick={()=>void handleWebRequest(request.id,false)}>{t('رد درخواست','Reject')}</button></div></div></div>)}</div>}<form className="license-form" onSubmit={submitLicense}><label className="field"><span>{t('کد لایسنس','License key')}</span><input value={licenseCode} onChange={e=>setLicenseCode(e.target.value)} placeholder="DRAZON-XXXX-XXXX-XXXX-XXXX-XXXX" autoComplete="off" dir="ltr" minLength={8} required/></label><button className="primary-btn" type="submit" disabled={activating||licenseCode.trim().length<8}>{activating?t('در حال بررسی…','Checking…'):t('فعال‌سازی لایسنس','Activate license')}</button></form></section><section className="panel settings-panel"><h2><Database size={20}/>{t('پشتیبان‌گیری و بازیابی','Backup & restore')}</h2><p>{t('از تمام معاملات، یادداشت‌ها و گفتگوها نسخه پشتیبان بگیر و پس از نصب مجدد یا تعویض گوشی آن را بازیابی کن. فایل بکاپ را در جای امنی نگه دار.','Back up all trades, reflections, and conversations. Restore them after reinstalling or changing phones. Keep the backup file somewhere safe.')}</p><div className="setting-buttons"><button className="primary-btn" onClick={()=>downloadJson(data,`drazon-journal-backup-${new Date().toISOString().slice(0,10)}.json`)}><Download size={17}/>{t('دریافت نسخه پشتیبان','Download backup')}</button><label className="secondary-btn upload-btn"><Upload size={17}/>{t('بازیابی نسخه پشتیبان','Restore backup')}<input type="file" accept="application/json,.json" aria-label={t('فایل نسخه پشتیبان','Backup file')} onChange={e=>{void importFile(e.target.files?.[0]);e.target.value='';}}/></label></div><div className="data-counts">{data.trades.length} {t('معامله','trades')} · {data.notes.length} {t('یادداشت','reflections')} · {data.messages.length} {t('پیام','messages')}</div></section><section className="panel settings-panel"><h2><Download size={20}/>{t('گزارش PDF معاملات','Trading report PDF')}</h2><p>{t('یک گزارش جدول‌بندی‌شده از معاملاتت همراه با جزئیات ورود و خروج، حد ضرر و سود، حجم، ریسک، کارمزد، ستاپ، یادداشت‌ها و تصاویر ذخیره‌شده بساز. در پنجره چاپ، ذخیره به‌صورت PDF را انتخاب کن.','Create a tabular report of your trades with entry and exit, stop loss and take profit, volume, risk, fees, setup, notes, and saved screenshots. Choose Save as PDF in the print dialog.')}</p><button className="primary-btn" onClick={exportPdf}><Download size={17}/>{t('ساخت گزارش PDF','Generate PDF report')}</button><div className="data-counts">{data.trades.length} {t('معامله در گزارش','trades in report')}</div></section></div><Dialog open={!!pending} onOpenChange={v=>{if(!v)setPending(null);}}><DialogContent><DialogTitle>{t('تأیید بازیابی اطلاعات','Confirm data restore')}</DialogTitle><DialogDescription>{t('فایل معتبر است. رکوردهای جدید اضافه و شناسه‌های یکسان جایگزین می‌شوند. سایر رکوردها حذف نمی‌شوند.','The backup is valid. New records will be added and matching IDs replaced. Other records will remain.')}</DialogDescription><p>{pending?.trades.length} {t('معامله','trades')} · {pending?.notes.length} {t('یادداشت','reflections')} · {pending?.messages.length} {t('پیام','messages')}</p><p>{t('پیشنهاد می‌کنیم قبل از ادامه از اطلاعات فعلی هم بکاپ بگیری.','We recommend backing up your current data before continuing.')}</p><button className="secondary-btn" onClick={()=>downloadJson(data,'drazon-before-restore.json')}>{t('پشتیبان از اطلاعات فعلی','Back up current data')}</button><div className="dialog-actions"><button className="secondary-btn" onClick={()=>setPending(null)}>{t('انصراف','Cancel')}</button><button className="primary-btn" onClick={()=>{if(pending&&replace(mergeBackup(data,pending))){setPending(null);setNotice(t('اطلاعات با موفقیت بازیابی شد.','Data restored successfully.'));}}}>{t('تأیید و بازیابی','Confirm & restore')}</button></div></DialogContent></Dialog><footer className="settings-legal-note">{t('© کلیه حقوق مادی و معنوی، ایده‌ها، طراحی و قابلیت‌های DRAZON JOURNAL متعلق به تیم DRAZON TRADING است. هرگونه کپی‌برداری، تکثیر، بازنشر یا استفاده بدون مجوز ممنوع بوده و می‌تواند مشمول پیگیری قانونی شود.','© All intellectual property rights, ideas, design, and features of DRAZON JOURNAL belong to the DRAZON TRADING team. Any unauthorized copying, reproduction, redistribution, or use is prohibited and may result in legal action.')}</footer><div className="settings-version" style={{textAlign:'center',fontSize:'11px',opacity:0.48,marginTop:'12px',paddingBottom:'6px'}}>{t('نسخه برنامه','App version')} <span dir="ltr">v{appVersion}</span></div></>;
}