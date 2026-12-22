import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {backupSchema,emptyBackup,type Backup,type Trade,type Note,type Message} from '@/lib/journal';
type JournalContext={data:Backup;ready:boolean;error:string;lang:'fa'|'en';theme:'dark'|'light';setLang:(v:'fa'|'en')=>void;setTheme:(v:'dark'|'light')=>void;saveTrade:(t:Trade)=>boolean;deleteTrade:(id:string)=>void;saveNote:(n:Note)=>boolean;deleteNote:(id:string)=>void;saveMessages:(m:Message[])=>boolean;replace:(b:Backup)=>boolean;t:(fa:string,en:string)=>string};
const Context=createContext<JournalContext|null>(null);
const KEY='drazon_journal_rebuild_v2';
export function JournalProvider({children}:{children:ReactNode}){
 const [data,setData]=useState<Backup>(emptyBackup),[ready,setReady]=useState(false),[error,setError]=useState(''),[lang,setLangState]=useState<'fa'|'en'>('fa'),[theme,setThemeState]=useState<'dark'|'light'>('light');
 useEffect(()=>{try{const raw=localStorage.getItem(KEY);if(raw)setData(backupSchema.parse(JSON.parse(raw)));setLangState(localStorage.getItem('drazon_language_v2')==='en'?'en':'fa');setThemeState(localStorage.getItem('drazon_theme_v3')==='dark'?'dark':'light');}catch{setError('Stored journal could not be read. Original data has not been changed.');}finally{setReady(true);}},[]);
 useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==='fa'?'rtl':'ltr';document.documentElement.dataset['theme']=theme;},[lang,theme]);
 function persist(next:Backup){try{backupSchema.parse(next);localStorage.setItem(KEY,JSON.stringify(next));setData(next);setError('');return true;}catch{setError(lang==='fa'?'ذخیره انجام نشد. فضای دستگاه را بررسی کنید و نسخه پشتیبان بگیرید.':'Save failed. Check device storage and export a backup.');return false;}}
 function setLang(v:'fa'|'en'){setLangState(v);try{localStorage.setItem('drazon_language_v2',v);}catch{setError('Settings could not be saved.');}}
 function setTheme(v:'dark'|'light'){setThemeState(v);try{localStorage.setItem('drazon_theme_v3',v);}catch{setError('Settings could not be saved.');}}
 return <Context.Provider value={{data,ready,error,lang,theme,setLang,setTheme,t:(fa,en)=>lang==='fa'?fa:en,replace:persist,saveTrade:t=>persist({...data,trades:[...data.trades.filter(x=>x.id!==t.id),t]}),deleteTrade:id=>{persist({...data,trades:data.trades.filter(t=>t.id!==id)});},saveNote:n=>persist({...data,notes:[...data.notes.filter(x=>x.id!==n.id),n]}),deleteNote:id=>{persist({...data,notes:data.notes.filter(n=>n.id!==id)});},saveMessages:messages=>persist({...data,messages})}}>{children}</Context.Provider>;
}
export function useJournal(){const v=useContext(Context);if(!v)throw new Error('Journal provider unavailable');return v;}