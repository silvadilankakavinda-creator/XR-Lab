import { useEffect, useState } from 'react';
export type Progress = { completed:string[]; scores:Record<string,number>; checklist:string[]; lastAssessedLesson?:string };
const defaultProgress:Progress = { completed:[], scores:{}, checklist:[] };
export function useStoredState<T>(key:string, initial:T):[T,(value:T|((previous:T)=>T))=>void]{
  const read=():T=>{ try { const saved=localStorage.getItem(key); return saved?JSON.parse(saved) as T:initial; } catch { return initial; } };
  const [value,setValue]=useState<T>(read);
  useEffect(()=>{
    const sync=(event:Event)=>{
      if(event instanceof StorageEvent && event.key!==key)return;
      if(event instanceof CustomEvent && event.detail?.key!==key)return;
      setValue(read());
    };
    window.addEventListener('storage',sync);
    window.addEventListener('xr-lab-storage',sync);
    return()=>{window.removeEventListener('storage',sync);window.removeEventListener('xr-lab-storage',sync)};
  },[key]);
  const update=(next:T|((previous:T)=>T))=>{
    const latest=read();
    const resolved=typeof next==='function'?(next as (previous:T)=>T)(latest):next;
    setValue(resolved);
    try {localStorage.setItem(key,JSON.stringify(resolved));window.dispatchEvent(new CustomEvent('xr-lab-storage',{detail:{key}}));} catch { /* Storage may be unavailable. */ }
  };
  return [value,update];
}
export function useProgress(){ return useStoredState<Progress>('xr-lab-progress-v1',defaultProgress); }
