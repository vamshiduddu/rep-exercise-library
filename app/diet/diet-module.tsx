'use client';

import { useEffect, useState } from 'react';
import { DietDiary } from './diet-diary';
import { MealGuide } from './meal-guide';
import { QuickSnacks } from './quick-snacks';
import type { MealStarter } from './meal-guide-data';

type View = 'log'|'guide'|'snacks';
const hashes:Record<View,string>={log:'',guide:'#meal-guide',snacks:'#quick-snacks'};

export function DietModule() {
  const [view,setView]=useState<View>('log');
  const [starter,setStarter]=useState<{key:string;meal:MealStarter}|null>(null);
  useEffect(()=>{
    const sync=()=>{
      const hash=window.location.hash;
      setView(hash===hashes.snacks?'snacks':hash===hashes.guide?'guide':'log');
    };
    sync();
    window.addEventListener('hashchange',sync);
    return ()=>window.removeEventListener('hashchange',sync);
  },[]);
  const show=(next:View)=>{
    setView(next);
    const url=window.location.pathname+window.location.search+hashes[next];
    if(window.location.hash!==hashes[next])window.history.replaceState(window.history.state,'',url);
  };
  const startLog=(meal:MealStarter)=>{
    setStarter({key:crypto.randomUUID(),meal});
    show('log');
  };
  return <main id="main" className="shell dietModule">
    <div className="dietMode" role="group" aria-label="Diet views">
      <button aria-pressed={view==='log'} onClick={()=>show('log')}>Food Log</button>
      <button aria-pressed={view==='guide'} onClick={()=>show('guide')}>Telugu Meal Guide</button>
      <button aria-pressed={view==='snacks'} onClick={()=>show('snacks')}>Quick Snacks</button>
    </div>
    <div hidden={view!=='log'}><DietDiary starter={starter}/></div>
    {view==='guide'?<MealGuide onUse={startLog}/>:null}
    {view==='snacks'?<QuickSnacks onUse={startLog}/>:null}
  </main>;
}
