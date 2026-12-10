'use client';

import { useState } from 'react';
import { DietDiary } from './diet-diary';
import { MealGuide } from './meal-guide';
import type { GuideMeal } from './meal-guide-data';

export function DietModule() {
  const [view,setView]=useState<'log'|'guide'>('log');
  const [starter,setStarter]=useState<{key:string;meal:GuideMeal}|null>(null);
  return <main id="main" className="shell dietModule">
    <div className="dietMode" role="group" aria-label="Diet views">
      <button aria-pressed={view==='log'} onClick={()=>setView('log')}>Food Log</button>
      <button aria-pressed={view==='guide'} onClick={()=>setView('guide')}>Telugu Meal Guide</button>
    </div>
    <div hidden={view!=='log'}><DietDiary starter={starter}/></div>
    {view==='guide'?<MealGuide onUse={meal=>{
      setStarter({key:crypto.randomUUID(),meal});setView('log');
    }}/>:null}
  </main>;
}
