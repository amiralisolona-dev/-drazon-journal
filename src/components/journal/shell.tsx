import {Link,useLocation} from '@tanstack/react-router';
import {LayoutDashboard,BookOpen,ChartNoAxesCombined,Settings,Globe,Plus} from 'lucide-react';
import {useState,type ReactNode} from 'react';
import {useJournal} from './provider';
import {TradeEditor} from './trade-editor';

export function JournalShell({children}:{children:ReactNode}){
 const {t,lang,setLang,ready,error}=useJournal();
 const path=useLocation().pathname;
 const [adding,setAdding]=useState(false);
 const links=[
  {to:'/',icon:LayoutDashboard,fa:'خانه',en:'Home'},
  {to:'/trades',icon:BookOpen,fa:'معاملات',en:'Trades'},
  {to:'/analytics',icon:ChartNoAxesCombined,fa:'گزارش',en:'Reports'},
  {to:'/settings',icon:Settings,fa:'تنظیمات',en:'Settings'}
 ] as const;
 return <div className="app-shell mobile-app-shell">
  <aside className="sidebar legacy-sidebar" aria-hidden="true"/>
  <div className="main-area">
   <header className="topbar">
    <div className="topbar-start"><img className="topbar-logo" src="/drazon-symbol.svg" alt="DRAZON dragon mark"/><strong>DRAZON JOURNAL</strong></div>
    <div className="topbar-actions"><button className="language-btn" onClick={()=>setLang(lang==='fa'?'en':'fa')} aria-label={t('تغییر زبان','Change language')}><Globe size={16}/>{lang==='fa'?'EN':'فارسی'}</button></div>
   </header>
   <main className="content">{error&&<div role="alert" className="error-banner">{error}</div>}{!ready?<div className="panel empty"><p>{t('در حال خواندن ژورنال…','Loading journal…')}</p><Link to="/settings">{t('بازیابی و راهنما','Recovery & help')}</Link></div>:children}</main>
   <footer className="main-footer"><span>DRAZON JOURNAL</span><span>{t('با آگاهی معامله کن. با انضباط رشد کن.','Trade with clarity. Grow with discipline.')}</span></footer>
  </div>
  <nav className="bottom-nav" aria-label={t('ناوبری اصلی','Main navigation')}>
   <Link to="/" className={`bottom-nav-item ${path==='/'?'active':''}`}><LayoutDashboard/><span>{t('خانه','Home')}</span></Link>
   <Link to="/trades" className={`bottom-nav-item ${path==='/trades'?'active':''}`}><BookOpen/><span>{t('معاملات','Trades')}</span></Link>
   <button className="bottom-nav-add" onClick={()=>setAdding(true)} aria-label={t('ثبت معامله','Add trade')}><span><Plus size={27}/></span><small>{t('ثبت معامله','Add trade')}</small></button>
   <Link to="/analytics" className={`bottom-nav-item ${path==='/analytics'?'active':''}`}><ChartNoAxesCombined/><span>{t('گزارش','Reports')}</span></Link>
   <Link to="/settings" className={`bottom-nav-item ${path==='/settings'?'active':''}`}><Settings/><span>{t('تنظیمات','Settings')}</span></Link>
  </nav>
  <TradeEditor open={adding} onClose={()=>setAdding(false)}/>
 </div>;
}