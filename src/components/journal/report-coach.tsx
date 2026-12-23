import {useEffect,useRef,useState,type FormEvent} from 'react';
import {AlertCircle,ArrowDown,LockKeyhole,RotateCcw,Send,Sparkles,Trash2} from 'lucide-react';
import {useJournal} from './provider';
import {validateStoredLicense} from '@/lib/integration';
import {metrics} from '@/lib/journal';
import {askCoach} from '@/lib/integration';


function formatInline(text:string){
 return text.split(/(\\*\\*[^*]+\\*\\*|`[^`]+`|\\*[^*]+\\*)/g).map((part,index)=>{
  if(part.startsWith('**')&&part.endsWith('**'))return <strong key={index}>{part.slice(2,-2)}</strong>;
  if(part.startsWith('`')&&part.endsWith('`'))return <code key={index}>{part.slice(1,-1)}</code>;
  if(part.startsWith('*')&&part.endsWith('*'))return <em key={index}>{part.slice(1,-1)}</em>;
  return part;
 });
}
function MessageContent({content}:{content:string}){
 const cleaned=content.replace(/```[\\w-]*\\n?/g,'').replace(/```/g,'').replace(/\\\\(?:b|w|d)(?=\\s|[,.;:!?)]|$)/g,'').replace(/\\\\n/g,'\\n').trim();
 const blocks:React.ReactNode[]=[];let items:string[]=[];let kind:'ul'|'ol'|null=null;
 const flush=()=>{if(!kind||!items.length)return;const children=items.map((item,i)=><li key={i}>{formatInline(item)}</li>);blocks.push(kind==='ol'?<ol key={'list'+blocks.length}>{children}</ol>:<ul key={'list'+blocks.length}>{children}</ul>);items=[];kind=null;};
 cleaned.split('\\n').forEach((raw,index)=>{const line=raw.trim();if(!line){flush();return;}const bullet=line.match(/^(?:[-*•])\\s+(.+)/),numbered=line.match(/^\\d+[.)]\\s+(.+)/);if(bullet||numbered){const next=bullet?'ul':'ol';if(kind&&kind!==next)flush();kind=next;items.push((bullet??numbered)![1]);return;}flush();const heading=line.match(/^#{1,3}\\s+(.+)/);blocks.push(heading?<h3 key={'h'+index}>{formatInline(heading[1])}</h3>:<p key={'p'+index}>{formatInline(line)}</p>);});flush();
 return <div className="chat-rich-content">{blocks}</div>;
}

export function ReportCoach(){
 const {data,t,saveMessages}=useJournal();
 const [input,setInput]=useState('');
 const [error,setError]=useState('');
 const [sending,setSending]=useState(false);
 const [retryMessage,setRetryMessage]=useState('');
 const [showScrollToBottom,setShowScrollToBottom]=useState(false);
 const [licenseActive,setLicenseActive]=useState(false);
 const bodyRef=useRef<HTMLDivElement>(null);
 const m=metrics(data.trades);
 const visibleMessages=data.messages.slice(-40);
 useEffect(()=>{void validateStoredLicense().then(()=>setLicenseActive(true)).catch(()=>setLicenseActive(false));},[]);
 useEffect(()=>{const el=bodyRef.current;if(el){el.scrollTo({top:el.scrollHeight,behavior:'smooth'});setShowScrollToBottom(false);}},[data.messages,sending,error]);
 function handleChatScroll(){const el=bodyRef.current;if(!el)return;setShowScrollToBottom(el.scrollHeight-el.scrollTop-el.clientHeight>120);}
 function scrollToLatest(){const el=bodyRef.current;if(!el)return;el.scrollTo({top:el.scrollHeight,behavior:'smooth'});setShowScrollToBottom(false);}
 async function send(e?:FormEvent, retryText?:string){
  e?.preventDefault();
  const question=(retryText??input).trim();
  if(!question||sending)return;
  setError('');
  setSending(true);
  const isRetry=Boolean(retryText);
  try{await validateStoredLicense();setLicenseActive(true);}catch(err){setLicenseActive(false);setError(err instanceof Error?err.message:t('برای ارسال پیام ابتدا لایسنس را در تنظیمات فعال کن.','Activate your license in Settings before sending messages.'));setSending(false);return;}
  const userMessage={role:'user' as const,content:question};
  const lastSaved=data.messages[data.messages.length-1];
  const baseMessages=isRetry&&lastSaved?.role==='user'&&lastSaved.content===question?data.messages.slice(-500,-1):data.messages.slice(-499);
  try{
   if(!isRetry){
    const saved=saveMessages([...baseMessages,userMessage]);
    if(!saved)throw new Error(t('ذخیره پیام انجام نشد. ابتدا نسخه پشتیبان بگیر.','The message could not be saved. Export a backup and try again.'));
    setInput('');
   }
   setRetryMessage(question);
   const wantsJournalContext=/(ژورنال|معامل|عملکرد|سود|زیان|گزارش|اشتباه|تحلیل|چارت|نمودار|ستاپ|برد|باخت|trade|journal|performance|profit|loss|analy[sz]|chart|setup|win rate)/i.test(question);
   const context=wantsJournalContext?{
    overview:{loggedTrades:data.trades.length,closedTrades:m.count,wins:m.wins,losses:m.losses,winRate:m.winRate,netPnl:m.total,averageWin:m.averageWin,averageLoss:m.averageLoss,profitFactor:m.profitFactor,expectancy:m.expectancy,maxDrawdown:m.drawdown,maxWinStreak:m.maxWinStreak,maxLossStreak:m.maxLossStreak},
    trades:data.trades.slice(-30).map(x=>({symbol:x.symbol,market:x.market,direction:x.direction,entry:x.entry,exit:x.exit,stop:x.stop,target:x.target,volume:x.volume,contract:x.contract,risk:x.risk,setup:x.setup,session:x.session,emotion:x.emotion,adherence:x.adherence,notes:x.notes,openedAt:x.openedAt,closedAt:x.closedAt,closed:x.exit!==null})),
    reflections:data.notes.slice(-10).map(x=>({date:x.date,mood:x.mood,text:x.text}))
   }:{};
   const wantsTradeImage=/(عکس|تصویر|اسکرین.?شات|این معامله|معامله اخیر|معامله رو|ستا(?:پ)?|چارت|نمودار|تحلیل تکنیکال|بررسی کن|بررسی معامله|chart|screenshot|image|setup|technical analysis)/i.test(question);
   const screenshots=wantsTradeImage?data.trades.filter(x=>x.screenshot).sort((a,b)=>Date.parse(b.openedAt)-Date.parse(a.openedAt)).slice(0,1).reverse():[];
   const images=screenshots.map(x=>({label:[x.symbol,x.direction==='buy'?'BUY':'SELL',x.setup,x.openedAt,'Entry '+x.entry,'SL '+x.stop,'TP '+x.target].filter(Boolean).join(' · '),dataUrl:x.screenshot}));
   const [answer]=await Promise.all([
    askCoach({message:question,history:baseMessages.slice(-6),context,images}),
    new Promise(resolve=>setTimeout(resolve,1600))
   ]);
   const saved=saveMessages([...baseMessages,userMessage,{role:'assistant',content:answer}]);
   if(!saved)throw new Error(t('ذخیره پاسخ انجام نشد. فضای دستگاه را بررسی کن.','The reply could not be saved. Check device storage.'));
   setRetryMessage('');
  }catch(err){
   setError(err instanceof Error?err.message:t('ارتباط با مربی برقرار نشد.','Could not connect to the coach.'));
  }finally{setSending(false);}
 }
 return <section className="coach-chat-page">
  <div className="report-coach-heading"><div><span className="eyebrow">DRAZON INTELLIGENCE</span><h1>{t('گفت‌وگو با مربی هوشمند','Chat with DRAZON AI')}</h1><p>{t('دستیار تخصصی ترید و بازارهای مالی','Your dedicated trading and markets assistant')}</p></div><div className="ai-icon small"><Sparkles size={20}/></div></div>
  <div className="panel chat-panel coach-chat-full">
   <div className="panel-header"><div className="chat-title"><div className="ai-icon small"><Sparkles size={20}/></div><div><h2>DRAZON AI</h2><p>{t('همراه هوشمند معاملاتی تو','Your intelligent trading companion')}</p></div></div><div className="chat-header-actions"><span className="chat-count">{t(String(visibleMessages.length)+' از ۴۰ پیام اخیر',String(visibleMessages.length)+' of the latest 40 messages')}</span><button className="icon-btn" type="button" aria-label={t('پاک کردن گفتگو','Clear chat')} title={t('پاک کردن گفتگو','Clear chat')} onClick={()=>{if(confirm(t('تاریخچه این گفتگو پاک شود؟','Clear this chat history?'))){saveMessages([]);setError('');setRetryMessage('');}}}><Trash2 size={18}/></button></div></div>
   <div className="coach-chat-scroll-wrap">
   <div className="chat-body coach-chat-body" ref={bodyRef} onScroll={handleChatScroll}>
    {!visibleMessages.length?<div className="coach-welcome"><div className="ai-icon"><Sparkles size={29}/></div><h2>{t('سلام! خوش اومدی 👋','Hey! Good to see you 👋')}</h2><p>{t('درباره بازار، تحلیل، استراتژی یا عملکرد معاملاتت هر سؤالی داری بپرس.','Ask about markets, analysis, strategy, or your trading performance.')}</p></div>:visibleMessages.map((message,i)=><div className={'chat-message '+message.role} key={data.messages.length-visibleMessages.length+i}><strong>{message.role==='assistant'?'DRAZON AI':t('شما','You')}</strong><MessageContent content={message.content}/></div>)}
    {sending&&<div className="chat-message assistant chat-pending" role="status" aria-label={t('در حال نوشتن پاسخ','Assistant is typing')}><strong>DRAZON AI</strong><div className="typing-indicator"><i/><i/><i/></div></div>}
    {error&&<div role="alert" className="chat-error"><AlertCircle size={18}/><p>{error}</p><button className="text-button" type="button" onClick={()=>void send(undefined,retryMessage)} disabled={!retryMessage||sending}><RotateCcw size={15}/>{t('تلاش مجدد','Retry')}</button></div>}
   </div>
   {showScrollToBottom&&<button className="chat-scroll-bottom" type="button" onClick={scrollToLatest} aria-label={t("رفتن به آخر گفتگو","Go to latest message")} title={t("رفتن به آخر گفتگو","Go to latest message")}><ArrowDown size={19}/></button>}
   </div>
   <div className="connection-notice"><LockKeyhole size={14}/>{licenseActive?t('لایسنس فعال است • ارسال پیام مجاز است','License active • messaging enabled'):t('برای ارسال پیام، لایسنس معتبر لازم است','A valid license is required to send messages')}</div>
   <form className="chat-composer coach-chat-composer" onSubmit={send}><textarea aria-label={t('پیام خود را بنویس','Write a message')} value={input} onChange={e=>setInput(e.target.value)} placeholder={t('پیامت رو اینجا بنویس…','Write your message…')} rows={2}/><button className="primary-btn" type="submit" disabled={!input.trim()||sending} aria-label={t('ارسال پیام','Send message')}><Send size={18}/></button></form>
   <p className="chat-disclaimer">{t('پاسخ‌های معاملاتی برای کمک به تصمیم‌گیری هستند و تضمین سود یا سیگنال قطعی نیستند.','Trading responses are informational and do not guarantee profits or certain signals.')}</p>
  </div>
 </section>;
}
