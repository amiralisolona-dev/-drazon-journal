import {Link,useLocation} from '@tanstack/react-router';
import {LayoutDashboard,BookOpen,ChartNoAxesCombined,Settings,Plus,Headset,MessageCircle,Sparkles} from 'lucide-react';
import {useState,type ReactNode} from 'react';
import {useJournal} from './provider';
import {TradeEditor} from './trade-editor';

export function JournalShell({children}:{children:ReactNode}){
 const {t,ready,error}=useJournal();
 const path=useLocation().pathname;
 const [adding,setAdding]=useState(false);
 const links=[
  {to:'/',icon:LayoutDashboard,fa:'خانه',en:'Home'},
  {to:'/trades',icon:BookOpen,fa:'معاملات',en:'Trades'},
  {to:'/coach',icon:MessageCircle,fa:'چت',en:'Chat'},
  {to:'/analytics',icon:ChartNoAxesCombined,fa:'گزارش',en:'Reports'},
  {to:'/settings',icon:Settings,fa:'تنظیمات',en:'Settings'}
 ] as const;
 return <div className="app-shell mobile-app-shell">
  <aside className="sidebar legacy-sidebar" aria-hidden="true"/>
  <div className="main-area">
   <header className="topbar">
    <div className="topbar-start"><img src="/drazon-symbol-real.svg" alt="DRAZON" style={{width:42,height:42,objectFit:"contain",display:"block"}}/><div className="topbar-brand-copy"><strong>DRAZON JOURNAL</strong><span>STAY AHEAD</span></div></div><a className="topbar-support" href="https://t.me/DRAZON_Support1" target="_blank" rel="noreferrer" aria-label={t("پشتیبانی تلگرام","Telegram support")} title={t("پشتیبانی","Support")}><Headset size={22} strokeWidth={1.9}/></a>
   </header>
   <main className="content">{error&&<div role="alert" className="error-banner">{error}</div>}{!ready?<div className="panel empty"><p>{t('در حال خواندن ژورنال…','Loading journal…')}</p><Link to="/settings">{t('بازیابی و راهنما','Recovery & help')}</Link></div>:children}</main>
   <footer className="main-footer"><span>DRAZON JOURNAL</span><span>{t('با آگاهی معامله کن. با انضباط رشد کن.','Trade with clarity. Grow with discipline.')}</span></footer>
  </div>
  <nav className="bottom-nav" aria-label={t('ناوبری اصلی','Main navigation')}>
   <Link to="/" className={`bottom-nav-item ${path==='/'?'active':''}`}><LayoutDashboard/><span>{t('خانه','Home')}</span></Link>
   <Link to="/trades" className={`bottom-nav-item ${path==='/trades'?'active':''}`}><BookOpen/><span>{t('معاملات','Trades')}</span></Link>
   <Link to="/coach" className={`bottom-nav-item ${path==='/coach'?'active':''}`}><Sparkles/><span>{t('مربی هوشمند','AI Coach')}</span></Link>
   <button className="bottom-nav-add" onClick={()=>setAdding(true)} aria-label={t('ثبت معامله','Add trade')}><span><Plus size={27}/></span><small>{t('ثبت معامله','Add trade')}</small></button>
   <Link to="/analytics" className={`bottom-nav-item ${path==='/analytics'?'active':''}`}><ChartNoAxesCombined/><span>{t('گزارش','Reports')}</span></Link>
   <Link to="/settings" className={`bottom-nav-item ${path==='/settings'?'active':''}`}><Settings/><span>{t('تنظیمات','Settings')}</span></Link>
  </nav>
  <TradeEditor open={adding} onClose={()=>setAdding(false)}/>
 </div>;
}