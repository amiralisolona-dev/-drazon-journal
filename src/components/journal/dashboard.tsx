import {useEffect,useMemo,useState} from 'react';
import {Link} from '@tanstack/react-router';
import {ArrowUpRight,ArrowDownRight,Plus,CalendarDays,TrendingUp,Target,Scale,Wallet,Sparkles,ChevronLeft,ChevronRight,BookOpen,Activity,Download,Trash2} from 'lucide-react';
import {AreaChart,Area,CartesianGrid,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts';
import {useJournal} from './provider';
import {metrics,net,downloadJson,type Trade} from '@/lib/journal';
import {TradeEditor,TradeDetail} from './trade-editor';
import {validateStoredLicense} from '@/lib/integration';
export function money(n:number|null){return n===null?'—':!Number.isFinite(n)?'∞':new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);}
export function PageHeading({fa,en,subfa,suben,action=true}:{fa:string;en:string;subfa:string;suben:string;action?:boolean}){const {t,lang}=useJournal();const [open,setOpen]=useState(false);return <><div className="page-heading"><div><div className="eyebrow">DRAZON JOURNAL <span> / </span> YOUR TRADING EDGE</div><h1>{t(fa,en)}</h1><p>{t(subfa,suben)}</p></div><div className="heading-actions"><span className="date-label"><CalendarDays size={16}/>{new Intl.DateTimeFormat(lang==='fa'?'fa-IR':'en-GB',{month:'long',day:'numeric',year:'numeric'}).format(new Date())}</span>{action&&<button className="primary-btn" onClick={async()=>{try{await validateStoredLicense();setOpen(true);}catch(err){alert(err instanceof Error?err.message:t('برای ثبت معامله جدید، ابتدا لایسنس را در تنظیمات فعال کن.','Activate your license in Settings before creating a new trade.'));}}}><Plus size={17}/>{t('معامله جدید','New trade')}</button>}</div></div><TradeEditor open={open} onClose={()=>setOpen(false)}/></>;}
export function Empty({fa,en}:{fa:string;en:string}){const {t}=useJournal();return <div className="empty"><div className="empty-icon"><Activity size={24}/></div><strong>{t(fa,en)}</strong><p>{t('با ثبت اولین معامله، مسیر رشدت را ببین.','Log your first trade to see your progress take shape.')}</p></div>;}
export function Equity({trades}:{trades:Trade[]}){const {t}=useJournal();const m=useMemo(()=>metrics(trades),[trades]);return <div className="panel equity-panel"><div className="panel-header"><div><h2>{t('مسیر سرمایه','Equity curve')}</h2><p>{t('سود و زیان تجمعی معاملات بسته‌شده','Cumulative net P/L of closed trades')}</p></div><span className="pill"><span className="status-dot"/>{t('سود خالص','Net performance')}</span></div><div className="equity-head"><strong dir="ltr">${money(m.total)}</strong><span>{t('سود و زیان خالص','Total net P/L')}</span></div>{m.count?<div className="chart-wrap" dir="ltr"><ResponsiveContainer width="100%" height={235}><AreaChart data={[{date:'Start',equity:0,drawdown:0},...m.curve]} margin={{top:10,right:12,bottom:0,left:0}}><defs><linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2}/><stop offset="100%" stopColor="var(--primary)" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="var(--border)" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="date" tick={{fill:'var(--muted-foreground)',fontSize:10}} axisLine={false} tickLine={false}/><YAxis tick={{fill:'var(--muted-foreground)',fontSize:10}} axisLine={false} tickLine={false} width={55}/><Tooltip contentStyle={{background:'var(--card)',border:'1px solid var(--border)',borderRadius:10}} formatter={(v:number)=>[money(v),t('سود خالص','Net P/L')]}/><Area type="monotone" dataKey="equity" stroke="var(--primary)" strokeWidth={2} fill="url(#goldFill)"/></AreaChart></ResponsiveContainer></div>:<div className="empty-chart"><div className="chart-grid"/><TrendingUp size={30}/><strong>{t('مسیر تو از اولین معامله شروع می‌شود','Your journey starts with your first trade')}</strong><span>{t('بدون داده نمایشی؛ فقط عملکرد واقعی شما.','No sample data. Just your real performance.')}</span><div className="chart-axis" dir="ltr"><span>$0</span><span>—</span><span>—</span><span>—</span></div></div>}<div className="chart-footer"><span>{t('بر اساس معاملات ثبت‌شده','Based on your journal records')}</span><span>{m.count} {t('معامله بسته','closed trades')}</span></div></div>;}
export function TradeTable({trades,compact=false}:{trades:Trade[];compact?:boolean}){const {t,deleteTrade}=useJournal();const [selected,setSelected]=useState<Trade|null>(null),[editing,setEditing]=useState<Trade|undefined>();return <>{!trades.length?<Empty fa="هنوز معامله‌ای ثبت نشده" en="Your journal is a blank canvas"/>:<div className="table-scroll"><table><thead><tr>{[t('نماد / بازار','Symbol / market'),t('جهت','Direction'),t('تاریخ','Date'),t('ستاپ','Setup'),t('سود و زیان','Net P/L'),t('وضعیت','Status'),t('عملیات','Actions')].map(s=><th key={s}>{s}</th>)}</tr></thead><tbody>{trades.slice().sort((a,b)=>Date.parse(b.openedAt)-Date.parse(a.openedAt)).slice(0,compact?5:trades.length).map(trade=><tr key={trade.id}><td><button className="symbol-button" onClick={()=>setSelected(trade)}><span className="symbol-icon">{trade.symbol.slice(0,1)}</span><span><strong dir="ltr">{trade.symbol}</strong><small>{trade.market}</small></span></button></td><td><span className={`direction ${trade.direction==='buy'?'positive':'negative'}`}>{trade.direction==='buy'?<ArrowUpRight size={14}/>:<ArrowDownRight size={14}/>} {trade.direction==='buy'?t('خرید','Buy'):t('فروش','Sell')}</span></td><td dir="ltr">{trade.openedAt.slice(0,10)}</td><td>{trade.setup||'—'}</td><td className={(net(trade)??0)>=0?'positive':'negative'} dir="ltr">{net(trade)===null?'—':`${(net(trade)??0)>0?'+':''}$${money(net(trade))}`}</td><td><span className="pill">{trade.exit===null?t('باز','Open'):t('بسته','Closed')}</span></td><td><div className="row-actions"><button onClick={()=>setEditing(trade)}>{t('ویرایش','Edit')}</button>{!compact&&<button className="negative" onClick={async()=>{try{await validateStoredLicense();}catch(err){alert(err instanceof Error?err.message:t('برای حذف یا ویرایش اطلاعات ابتدا لایسنس را فعال کن.','Activate your license before changing journal data.'));return;}if(confirm(t('این معامله حذف شود؟','Delete this trade?')))deleteTrade(trade.id);}}>{t('حذف','Delete')}</button>}</div></td></tr>)}</tbody></table></div>}<TradeDetail trade={selected} onClose={()=>setSelected(null)} onEdit={v=>{setSelected(null);setEditing(v);}}/><TradeEditor open={!!editing} onClose={()=>setEditing(undefined)} {...(editing?{trade:editing}:{})}/></>;}
export function Dashboard(){
 const {t,lang,data,saveNote,deleteNote}=useJournal();
 const message=t('سلام رفیق، خوش اومدی! 👋\n\nامیدوارم امروزت پر از تصمیم‌های درست و معاملات موفق باشه.\nیادت نره؛ مهم‌تر از سود کردن، پایبندی به برنامه و مدیریت درست ریسکه.\n\nامروز هم هوشمندانه معامله کن و یک قدم جلوتر باش.','Hey, welcome! 👋\n\nWishing you a day full of clear decisions and successful trades.\nRemember: sticking to your plan and managing risk matters more than making a profit.\n\nTrade smart today, and stay one step ahead.');
 const [visible,setVisible]=useState('');
 const [draft,setDraft]=useState('');
 const sortedNotes=data.notes.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 const [activeNoteId,setActiveNoteId]=useState<string|null>(null);
 useEffect(()=>{
  const key='drazon_home_welcome_typed_session_v1';
  try{if(sessionStorage.getItem(key)==='1'){setVisible(message);return;}}catch{}
  let typingTimer:number|undefined;
  let startTimer:number|undefined;
  const startTyping=()=>{
   if(typingTimer!==undefined)return;
   try{sessionStorage.setItem(key,'1');}catch{}
   let i=0;
   typingTimer=window.setInterval(()=>{i+=1;setVisible(message.slice(0,i));if(i>=message.length&&typingTimer!==undefined)window.clearInterval(typingTimer);},48);
  };
  if(document.documentElement.dataset['drazonSplashComplete']==='true')startTyping();
  else window.addEventListener('drazon-splash-complete',startTyping,{once:true});
  return()=>{
   window.removeEventListener('drazon-splash-complete',startTyping);
   if(startTimer!==undefined)window.clearTimeout(startTimer);
   if(typingTimer!==undefined)window.clearInterval(typingTimer);
  };
 },[message]);
 const activeIndex=sortedNotes.findIndex(note=>note.id===activeNoteId);
 const selectedIndex=activeIndex>=0?activeIndex:sortedNotes.length-1;
 const selectedNote=sortedNotes[selectedIndex];
 const dateLabel=(value:string)=>new Intl.DateTimeFormat(lang==='fa'?'fa-IR-u-ca-persian':'en-GB',{weekday:'long',year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'Asia/Tehran'}).format(new Date(value));
 async function addNote(){
  try{await validateStoredLicense();}catch(err){alert(err instanceof Error?err.message:t('برای ثبت یادداشت ابتدا لایسنس را فعال کن.','Activate your license before saving a note.'));return;}
  const text=draft.trim();
  if(!text)return;
  const stamp=new Date().toISOString();
  const note={id:stamp,date:stamp,text,mood:''};
  if(saveNote(note)){setDraft('');setActiveNoteId(note.id);}
 }
 function moveNote(direction:-1|1){
  if(!sortedNotes.length)return;
  const index=activeIndex>=0?activeIndex:sortedNotes.length-1;
  const next=Math.max(0,Math.min(sortedNotes.length-1,index+direction));
  setActiveNoteId(sortedNotes[next]?.id??null);
 }
 return <section className="home-page" aria-label={t('خانه','Home')}>
  <div className="home-welcome" aria-label={t('خوش‌آمدگویی','Welcome')}>
   <p className="home-typewriter" aria-live="polite">{visible}<span className="typing-cursor" aria-hidden="true"/></p>
  </div>
  <section className="daily-reflection panel" aria-labelledby="daily-reflection-title">
   <div className="daily-reflection-heading">
    <div><span className="daily-reflection-kicker">{t('یادگاری امروز','A NOTE TO YOUR FUTURE SELF')}</span><h2 id="daily-reflection-title">{t('امروز چه جمله‌ای را برای آینده‌ات به یادگار می‌گذاری؟','What would you like your future self to remember about today?')}</h2></div>
    <span className="daily-reflection-mark" aria-hidden="true">✦</span>
   </div>
   <p className="daily-reflection-copy">{t('گاهی یک جمله کوتاه می‌تواند یادآور مسیری باشد که طی کرده‌ای. یک جمله برای خودت بنویس؛ شاید بعدها همین چند کلمه به تو یادآوری کند از کجا شروع کردی و چقدر پیشرفت کرده‌ای.','A single sentence can capture a moment in your journey. Leave a note for your future self — a few words that may one day remind you where you started and how far you have come.')}</p>
   <label className="daily-reflection-label" htmlFor="daily-reflection-input">{t('جمله امروزت را اینجا بنویس','Write your sentence here')}</label>
   <textarea id="daily-reflection-input" className="daily-reflection-input" rows={3} maxLength={10000} value={draft} onChange={e=>setDraft(e.target.value)} placeholder={t('امروز می‌خواهم این را به خودم یادآوری کنم…','Today, I want to remind myself…')}/>
   <div className="daily-reflection-actions"><span>{t('این نوشته فقط در ژورنال خودت ذخیره می‌شود.','This note is saved in your journal.')}</span><button className="primary-btn" onClick={addNote} disabled={!draft.trim()}>{t('ثبت جمله','Save sentence')}</button></div>
   <div className="daily-notes-history">
    <div className="daily-notes-history-head"><strong>{t('یادداشت‌های روزهای گذشته','Your previous notes')}</strong><span>{sortedNotes.length} {t('یادداشت','notes')}</span></div>
    {selectedNote?<div className="daily-note-entry" key={selectedNote.id}><div className="daily-note-entry-top"><p>{selectedNote.text}</p><button type="button" className="daily-note-delete" aria-label={t('حذف جمله','Delete note')} title={t('حذف جمله','Delete note')} onClick={async()=>{try{await validateStoredLicense();}catch(err){alert(err instanceof Error?err.message:t('برای حذف یا ویرایش اطلاعات ابتدا لایسنس را فعال کن.','Activate your license before changing journal data.'));return;}if(confirm(t('این جمله برای همیشه حذف شود؟','Delete this note permanently?'))){deleteNote(selectedNote.id);setActiveNoteId(null);}}}><Trash2 size={14}/></button></div><time dateTime={selectedNote.date}>{dateLabel(selectedNote.date)}</time></div>:<div className="daily-note-empty">{t('هنوز جمله‌ای ثبت نکرده‌ای. اولین یادگاری‌ات را همین امروز بنویس.','No notes yet. Write your first little reminder today.')}</div>}
    <div className="daily-note-navigation"><button type="button" className="secondary-btn" onClick={()=>moveNote(-1)} disabled={!selectedNote||selectedIndex<=0}>{t('قدیمی‌تر','Older')} <ChevronRight size={16}/></button><button type="button" className="secondary-btn" onClick={()=>moveNote(1)} disabled={!selectedNote||selectedIndex>=sortedNotes.length-1}><ChevronLeft size={16}/> {t('جدیدتر','Newer')}</button></div>
   </div>
  </section>
 </section>;
}
export function Trades(){const {data,t}=useJournal();const [q,setQ]=useState('');const rows=data.trades.filter(v=>`${v.symbol} ${v.setup} ${v.notes}`.toLowerCase().includes(q.toLowerCase()));return <><PageHeading fa="دفتر معاملات" en="Trade journal" subfa="جزئیات را ثبت کن؛ از هر تصمیم یاد بگیر." suben="Record the details. Learn from every decision."/><div className="panel"><div className="panel-header"><input className="search" aria-label={t('جستجوی معاملات','Search trades')} placeholder={t('جستجوی نماد، ستاپ یا یادداشت…','Search symbol, setup or notes…')} value={q} onChange={e=>setQ(e.target.value)}/></div><TradeTable trades={rows}/></div></>;}
export function Analytics(){
 const {data,t,lang}=useJournal();
 const rows=data.trades;
 const m=useMemo(()=>metrics(rows),[rows]);
 const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1));
 const closed=useMemo(()=>rows.filter(x=>x.exit!==null),[rows]);
 const dateKey=(value:string)=>{const d=new Date(value);return Number.isNaN(d.getTime())?'':`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
 const daily=useMemo(()=>{const result=new Map<string,{count:number;net:number}>();closed.forEach(trade=>{const key=dateKey(trade.closedAt||trade.openedAt);if(!key)return;const item=result.get(key)??{count:0,net:0};item.count+=1;item.net+=net(trade)??0;result.set(key,item);});return result;},[closed]);
 const monthStart=new Date(month.getFullYear(),month.getMonth(),1);
 const firstDay=(monthStart.getDay()+6)%7;
 const daysInMonth=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const calendarCells=[...Array(firstDay).fill(null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 const [selectedDay,setSelectedDay]=useState('');
 const selectedTrades=selectedDay?closed.filter(x=>dateKey(x.closedAt||x.openedAt)===selectedDay):[];
 const adherence=closed.length?closed.filter(x=>x.adherence).length/closed.length:0;
 const riskRecorded=closed.length?closed.filter(x=>x.risk>0).length/closed.length:0;
 const detailRecorded=closed.length?closed.filter(x=>Boolean(x.setup.trim())&&Boolean(x.emotion.trim())).length/closed.length:0;
 const score=closed.length?Math.round(adherence*50+riskRecorded*25+detailRecorded*25):null;
 const stats=[
  [t('تعداد معاملات بسته‌شده','Closed trades'),String(m.count)],
  [t('نرخ برد','Win rate'),m.winRate===null?'—':`${m.winRate.toFixed(1)}%`],
  [t('میانگین سود','Average win'),money(m.averageWin)],
  [t('میانگین زیان','Average loss'),money(m.averageLoss)],
  [t('معاملات سودده','Winning trades'),String(m.wins)],
  [t('معاملات زیان‌ده','Losing trades'),String(m.losses)]
 ];
 const changeMonth=(delta:number)=>{setMonth(new Date(month.getFullYear(),month.getMonth()+delta,1));setSelectedDay('');};
 const monthLabel=new Intl.DateTimeFormat(lang==='fa'?'fa-IR':'en-GB',{month:'long',year:'numeric'}).format(month);
 const weekdayLabels=lang==='fa'?['ش','ی','د','س','چ','پ','ج']:['M','T','W','T','F','S','S'];
 return <><PageHeading fa="گزارش عملکرد" en="Performance report" subfa="خلاصه‌ای از عملکرد واقعی معاملاتت." suben="A clear overview of your actual trading performance." action={false}/>
 <div className="stat-grid analytics-stats">{stats.map(([label,value])=><div className="panel stat-card" key={label}><span>{label}</span><strong dir="ltr">{value}</strong></div>)}</div>
 <Equity trades={rows}/>
 <div className="analytics-lower-grid">
  <section className="panel report-calendar">
   <div className="panel-header"><div><h2>{t('تقویم معاملاتی','Trading calendar')}</h2><p>{t('عملکرد روزانه معاملات بسته‌شده','Daily results from closed trades')}</p></div><div className="calendar-month-controls"><button type="button" className="secondary-btn" onClick={()=>changeMonth(-1)} aria-label={t('ماه قبل','Previous month')}><ChevronRight size={17}/></button><strong>{monthLabel}</strong><button type="button" className="secondary-btn" onClick={()=>changeMonth(1)} aria-label={t('ماه بعد','Next month')}><ChevronLeft size={17}/></button></div></div>
   <div className="calendar-grid" dir="ltr">{weekdayLabels.map((day,i)=><span className="calendar-weekday" key={i}>{day}</span>)}{calendarCells.map((day,i)=>{if(!day)return <span key={'blank'+i}/>;const key=`${month.getFullYear()}-${String(month.getMonth()+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;const item=daily.get(key);return <button type="button" key={key} className={`calendar-day ${item?(item.net>0?'positive-day':item.net<0?'negative-day':'flat-day'):''} ${selectedDay===key?'selected':''}`} onClick={()=>setSelectedDay(selectedDay===key?'':key)}><strong>{day}</strong>{item&&<small>{item.count} {t('معامله','tr')}</small>}</button>;})}</div>
   <div className="calendar-legend"><span><i className="legend-dot positive-dot"/> {t('سودده','Profit')}</span><span><i className="legend-dot negative-dot"/> {t('زیان‌ده','Loss')}</span><span><i className="legend-dot flat-dot"/> {t('سر‌به‌سر','Breakeven')}</span></div>
   {selectedDay&&<div className="calendar-selection"><strong>{new Intl.DateTimeFormat(lang==='fa'?'fa-IR':'en-GB',{dateStyle:'full'}).format(new Date(selectedDay+'T12:00:00'))}</strong>{selectedTrades.length?<p>{selectedTrades.length} {t('معامله بسته‌شده','closed trades')} · <b className={selectedTrades.reduce((sum,x)=>sum+(net(x)??0),0)>=0?'positive':'negative'} dir="ltr">{money(selectedTrades.reduce((sum,x)=>sum+(net(x)??0),0))}</b></p>:<p>{t('در این روز معامله بسته‌شده‌ای ثبت نشده.','No closed trades recorded on this day.')}</p>}</div>}
  </section>
  <section className="panel discipline-score">
   <div className="panel-header"><div><h2>{t('امتیاز انضباط معاملاتی','Trading discipline score')}</h2><p>{t('بر اساس کیفیت ثبت و پایبندی به پلن','Based on plan adherence and journal quality')}</p></div><Target size={21}/></div>
   <div className="score-display"><strong>{score===null?'—':score}</strong><span>/100</span></div>
   <div className="score-track"><span style={{width:`${score??0}%`}}/></div>
   <div className="score-breakdown"><div><span>{t('پایبندی به پلن','Plan adherence')}</span><b>{Math.round(adherence*50)}/50</b></div><div><span>{t('ثبت میزان ریسک','Risk recorded')}</span><b>{Math.round(riskRecorded*25)}/25</b></div><div><span>{t('تکمیل جزئیات ستاپ و احساس','Setup & emotion details')}</span><b>{Math.round(detailRecorded*25)}/25</b></div></div>
   <p className="score-note">{closed.length<5?t('برای معنادارتر شدن امتیاز، حداقل ۵ معامله بسته‌شده ثبت کن.','Log at least 5 closed trades for a more meaningful score.'):t('این امتیاز معیار انضباط و کیفیت ثبت است، نه پیش‌بینی سودآوری.','This measures discipline and record quality, not profitability.')}</p>
  </section>
 </div>
 </>;
}
