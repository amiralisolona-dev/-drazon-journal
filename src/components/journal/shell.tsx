import {Link,useLocation} from '@tanstack/react-router';
import {LayoutDashboard,BookOpen,ChartNoAxesCombined,Settings,Headset,Sparkles} from 'lucide-react';
import {useEffect,useState,type ReactNode} from 'react';
import {Capacitor} from '@capacitor/core';
import {SplashScreen} from '@capacitor/splash-screen';
import {playUiSound} from '@/lib/ui-sound';
import {Megaphone,X,ArrowUpLeft} from 'lucide-react';
import {useJournal} from './provider';

// The splash stays visible for at least 12 seconds while the journal prepares underneath.
export function JournalShell({children}:{children:ReactNode}){
 const {t,ready,error,soundEnabled}=useJournal();
 const path=useLocation().pathname;
 function playNavigationSound(){playUiSound(soundEnabled);}
 useEffect(()=>{
  if(!Capacitor.isNativePlatform())return;
  // Keep the native launch screen until the React splash is present and has painted.
  let first=0,second=0;
  const reveal=()=>{
   if(!document.querySelector('.drazon-splash')){first=window.requestAnimationFrame(reveal);return;}
   first=window.requestAnimationFrame(()=>{second=window.requestAnimationFrame(()=>{void SplashScreen.hide({fadeOutDuration:180}).catch(()=>{});});});
  };
  first=window.requestAnimationFrame(reveal);
  return()=>{window.cancelAnimationFrame(first);window.cancelAnimationFrame(second);};
 },[]);
 const [networkStatus,setNetworkStatus]=useState<'checking'|'online'|'offline'>('checking');
 const [networkRetry,setNetworkRetry]=useState(0);
 useEffect(()=>{
  let active=true;
  let timer:number|undefined;
  let checking=false;
  const checkConnection=async()=>{
   if(checking||!active)return;
   checking=true;
   try{
    const response=await fetch(`${window.location.origin}/?drazon-network-check=${Date.now()}`,{method:'GET',cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(7000)});
    if(!response.ok)throw new Error('network_unavailable');
    if(active)setNetworkStatus('online');
   }catch{
    if(active)setNetworkStatus('offline');
   }finally{
    checking=false;
    if(active)timer=window.setTimeout(checkConnection,8000);
   }
  };
  const handleOffline=()=>setNetworkStatus('offline');
  const handleOnline=()=>{setNetworkStatus('checking');if(timer)window.clearTimeout(timer);void checkConnection();};
  void checkConnection();
  window.addEventListener('offline',handleOffline);
  window.addEventListener('online',handleOnline);
  return()=>{
   active=false;
   if(timer)window.clearTimeout(timer);
   window.removeEventListener('offline',handleOffline);
   window.removeEventListener('online',handleOnline);
  };
 },[networkRetry]);
 const [showSplash,setShowSplash]=useState(true);
 const [leavingSplash,setLeavingSplash]=useState(false);
 const [minimumSplashTimeElapsed,setMinimumSplashTimeElapsed]=useState(false);
 useEffect(()=>{
  const root=document.documentElement;
  if(showSplash){root.dataset['drazonSplashActive']='true';}
  else{delete root.dataset['drazonSplashActive'];}
  return()=>{delete root.dataset['drazonSplashActive'];};
 },[showSplash]);
 const [announcement,setAnnouncement]=useState<{id:string;titleFa?:string;titleEn?:string;bodyFa?:string;bodyEn?:string;actionLabelFa?:string;actionLabelEn?:string}|null>(null);
 const [announcementDismissed,setAnnouncementDismissed]=useState(false);
 useEffect(()=>{
  if(!Capacitor.isNativePlatform())return;
  let active=true;
  fetch('/app-announcement.json?check='+Date.now(),{cache:'no-store'}).then(response=>{if(!response.ok)throw new Error('announcement_unavailable');return response.json();}).then(value=>{
   if(!active||value?.enabled!==true||typeof value?.id!=='string')return;
   setAnnouncement(value);
   try{setAnnouncementDismissed(localStorage.getItem('drazon_dismissed_announcement_v1')===value.id);}catch{setAnnouncementDismissed(false);}
  }).catch(()=>{});
  return()=>{active=false;};
 },[]);
 useEffect(()=>{
  const minimumDuration=window.setTimeout(()=>setMinimumSplashTimeElapsed(true),12000);
  return ()=>window.clearTimeout(minimumDuration);
 },[]);
 useEffect(()=>{
  if(networkStatus!=='online'){
   setShowSplash(true);
   setLeavingSplash(false);
   return;
  }
  if(!ready||!minimumSplashTimeElapsed)return;
  setLeavingSplash(true);
  const finish=window.setTimeout(()=>{
   document.documentElement.dataset['drazonSplashComplete']='true';
   window.dispatchEvent(new Event('drazon-splash-complete'));
   setShowSplash(false);
  },350);
  return ()=>window.clearTimeout(finish);
 },[ready,minimumSplashTimeElapsed,networkStatus]);
 return <div className="app-shell mobile-app-shell">
  <aside className="sidebar legacy-sidebar" aria-hidden="true"/>
  <div className="main-area">
   <header className="topbar">
    <div className="topbar-start"><img src="/drazon-symbol-real.svg" alt="DRAZON" style={{width:42,height:42,objectFit:"contain",display:"block"}}/><div className="topbar-brand-copy"><strong>DRAZON JOURNAL</strong><span>STAY AHEAD</span></div></div><a className="topbar-support" href="https://t.me/DRAZON_Support1" target="_blank" rel="noreferrer" aria-label={t("پشتیبانی تلگرام","Telegram support")} title={t("پشتیبانی","Support")} onClick={playNavigationSound}><Headset size={22} strokeWidth={1.9}/></a>
   </header>
   {announcement&&!announcementDismissed&&<section className="app-announcement" role="status"><div className="app-announcement-icon"><Megaphone size={20}/></div><div className="app-announcement-copy"><strong>{t(announcement.titleFa||"اطلاعیه DRAZON",announcement.titleEn||"DRAZON announcement")}</strong><p>{t(announcement.bodyFa||"",announcement.bodyEn||"")}</p><Link to="/settings" className="app-announcement-action">{t(announcement.actionLabelFa||"رفتن به تنظیمات بروزرسانی",announcement.actionLabelEn||"Go to update settings")}<ArrowUpLeft size={15}/></Link></div><button type="button" className="app-announcement-close" aria-label={t("بستن اطلاعیه","Dismiss announcement")} onClick={()=>{setAnnouncementDismissed(true);try{localStorage.setItem("drazon_dismissed_announcement_v1",announcement.id);}catch{}}}><X size={17}/></button></section>}
   <main className="content">{error&&<div role="alert" className="error-banner">{error}</div>}{!ready?<div className="panel empty"><p>{t('در حال خواندن ژورنال…','Loading journal…')}</p><Link preload="render" to="/settings">{t('بازیابی و راهنما','Recovery & help')}</Link></div>:children}</main>
   <footer className="main-footer"><span>DRAZON JOURNAL</span><span>{t('با آگاهی معامله کن. با انضباط رشد کن.','Trade with clarity. Grow with discipline.')}</span></footer>
  </div>
  <nav className="bottom-nav" aria-label={t('ناوبری اصلی','Main navigation')}>
   <Link onClick={playNavigationSound} preload="intent" to="/" className={`bottom-nav-item ${path==='/'?'active':''}`}><LayoutDashboard/><span>{t('خانه','Home')}</span></Link>
   <Link onClick={playNavigationSound} preload="intent" to="/trades" className={`bottom-nav-item ${path==='/trades'?'active':''}`}><BookOpen/><span>{t('معاملات','Trades')}</span></Link>
   <Link onClick={playNavigationSound} preload="intent" to="/coach" className={`bottom-nav-item bottom-nav-ai ${path==='/coach'?'active':''}`}><span className="bottom-nav-ai-icon"><Sparkles size={24}/></span><span>DRAZON AI</span></Link>
   <Link onClick={playNavigationSound} preload="render" to="/analytics" className={`bottom-nav-item ${path==='/analytics'?'active':''}`}><ChartNoAxesCombined/><span>{t('گزارش','Reports')}</span></Link>
   <Link onClick={playNavigationSound} preload="intent" to="/settings" className={`bottom-nav-item ${path==='/settings'?'active':''}`}><Settings/><span>{t('تنظیمات','Settings')}</span></Link>
  </nav>
  {showSplash&&<div className={`drazon-splash drazon-splash-cinematic${leavingSplash?' is-leaving':''}`} role="status" aria-label={t('در حال ورود به DRAZON JOURNAL','Entering DRAZON JOURNAL')}>
   <div className="drazon-splash-vignette"/>
   <div className="drazon-splash-grid"/>
   <div className="drazon-splash-beam beam-left"/>
   <div className="drazon-splash-beam beam-right"/>
   <div className="drazon-splash-market" aria-hidden="true">
    <span className="market-candle c1"/><span className="market-candle c2"/><span className="market-candle c3"/><span className="market-candle c4"/><span className="market-candle c5"/><span className="market-candle c6"/><span className="market-candle c7"/><span className="market-candle c8"/><span className="market-candle c9"/><span className="market-candle c10"/><span className="market-candle c11"/><span className="market-candle c12"/>
   </div>
   <div className="drazon-splash-energy energy-one"/><div className="drazon-splash-energy energy-two"/>
   <div className="drazon-splash-content">
    <div className="drazon-splash-mark">
     <span className="drazon-splash-orbit orbit-one"/>
     <span className="drazon-splash-orbit orbit-two"/>
     <span className="drazon-splash-orbit orbit-three"/>
     <span className="drazon-splash-halo"/>
     <span className="drazon-splash-core-flare"/>
     <img src="/drazon-symbol-real.svg" alt="DRAZON"/>
    </div>
    <div className="drazon-splash-brand">DRAZON <span>JOURNAL</span></div>
    <div className="drazon-splash-tagline">TRADE <i/> REVIEW <i/> EVOLVE</div>
    <div className="drazon-splash-progress" aria-hidden="true"><span/></div>
    <div className="drazon-splash-loading">{networkStatus==='offline'?t('لطفاً اتصال اینترنت خود را بررسی کنید','PLEASE CHECK YOUR INTERNET CONNECTION'):networkStatus==='checking'?t('در حال بررسی اتصال اینترنت…','CHECKING INTERNET CONNECTION…'):t('در حال آماده‌سازی ژورنال شما','PREPARING YOUR JOURNAL')}</div>
    {networkStatus==='offline'&&<button type="button" className="drazon-network-retry" onClick={()=>{setNetworkStatus('checking');setNetworkRetry(value=>value+1);}}>{t('تلاش مجدد','TRY AGAIN')}</button>}
   </div>
   <div className="drazon-splash-footer">DRAZON TRADING <span>•</span> PRECISION · DISCIPLINE · EXCELLENCE</div>
  </div>}
 </div>;
}