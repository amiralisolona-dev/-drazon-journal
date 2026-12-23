import {Link,useLocation} from '@tanstack/react-router';
import {LayoutDashboard,BookOpen,ChartNoAxesCombined,Settings,Headset,Sparkles} from 'lucide-react';
import {useEffect,useState,type ReactNode} from 'react';
import {useJournal} from './provider';


// Five balanced destinations: DRAZON AI is the central primary action.
export function JournalShell({children}:{children:ReactNode}){
 const {t,ready,error}=useJournal();
 const path=useLocation().pathname;
 const [showSplash,setShowSplash]=useState(true);
 const [leavingSplash,setLeavingSplash]=useState(false);
 useEffect(()=>{
  const leave=window.setTimeout(()=>setLeavingSplash(true),9650);
  const finish=window.setTimeout(()=>{
   document.documentElement.dataset['drazonSplashComplete']='true';
   window.dispatchEvent(new Event('drazon-splash-complete'));
   setShowSplash(false);
  },10000);
  return ()=>{window.clearTimeout(leave);window.clearTimeout(finish);};
 },[]);
 return <div className="app-shell mobile-app-shell">
  <aside className="sidebar legacy-sidebar" aria-hidden="true"/>
  <div className="main-area">
   <header className="topbar">
    <div className="topbar-start"><img src="/drazon-symbol-real.svg" alt="DRAZON" style={{width:42,height:42,objectFit:"contain",display:"block"}}/><div className="topbar-brand-copy"><strong>DRAZON JOURNAL</strong><span>STAY AHEAD</span></div></div><a className="topbar-support" href="https://t.me/DRAZON_Support1" target="_blank" rel="noreferrer" aria-label={t("پشتیبانی تلگرام","Telegram support")} title={t("پشتیبانی","Support")}><Headset size={22} strokeWidth={1.9}/></a>
   </header>
   <main className="content">{error&&<div role="alert" className="error-banner">{error}</div>}{!ready?<div className="panel empty"><p>{t('در حال خواندن ژورنال…','Loading journal…')}</p><Link preload="intent" to="/settings">{t('بازیابی و راهنما','Recovery & help')}</Link></div>:children}</main>
   <footer className="main-footer"><span>DRAZON JOURNAL</span><span>{t('با آگاهی معامله کن. با انضباط رشد کن.','Trade with clarity. Grow with discipline.')}</span></footer>
  </div>
  <nav className="bottom-nav" aria-label={t('ناوبری اصلی','Main navigation')}>
   <Link preload="intent" to="/" className={`bottom-nav-item ${path==='/'?'active':''}`}><LayoutDashboard/><span>{t('خانه','Home')}</span></Link>
   <Link preload="intent" to="/trades" className={`bottom-nav-item ${path==='/trades'?'active':''}`}><BookOpen/><span>{t('معاملات','Trades')}</span></Link>
   <Link preload="intent" to="/coach" className={`bottom-nav-item bottom-nav-ai ${path==='/coach'?'active':''}`}><span className="bottom-nav-ai-icon"><Sparkles size={24}/></span><span>DRAZON AI</span></Link>
   <Link preload="intent" to="/analytics" className={`bottom-nav-item ${path==='/analytics'?'active':''}`}><ChartNoAxesCombined/><span>{t('گزارش','Reports')}</span></Link>
   <Link preload="intent" to="/settings" className={`bottom-nav-item ${path==='/settings'?'active':''}`}><Settings/><span>{t('تنظیمات','Settings')}</span></Link>
  </nav>
  {showSplash&&<div className={`drazon-splash${leavingSplash?' is-leaving':''}`} role="status" aria-label={t('در حال ورود به DRAZON JOURNAL','Entering DRAZON JOURNAL')}>
   <div className="drazon-splash-content">
    <div className="drazon-splash-mark">
     <span className="drazon-splash-orbit orbit-one"/>
     <span className="drazon-splash-orbit orbit-two"/>
     <span className="drazon-splash-halo"/>
     <img src="/drazon-symbol-real.svg" alt="DRAZON" />
    </div>
    <div className="drazon-splash-brand">DRAZON <span>JOURNAL</span></div>
    <div className="drazon-splash-tagline">TRADE <i/> REVIEW <i/> EVOLVE</div>
    <div className="drazon-splash-progress" aria-hidden="true"><span/></div>
    <div className="drazon-splash-loading">{t('در حال آماده‌سازی ژورنال شما','PREPARING YOUR JOURNAL')}</div>
   </div>
   <div className="drazon-splash-footer">DRAZON TRADING <span>•</span> PRECISION · DISCIPLINE · EXCELLENCE</div>
  </div>}
 </div>;
}