'use client';

import { useState } from 'react';
import { quickSnacks, type QuickSnack } from './quick-snacks-data';

const filters=['All','Sweet','Savory'] as const;

function SnackIcon({kind}:{kind:string}) {
  return <svg className="snackIcon" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <circle cx="24" cy="24" r="20" fill="currentColor" opacity=".12"/>
    {kind==='bhuna-chana'?<>
      <circle cx="19" cy="18" r="5" stroke="currentColor" strokeWidth="1.5"/><circle cx="29" cy="22" r="5" stroke="currentColor" strokeWidth="1.5"/><circle cx="22" cy="30" r="5" stroke="currentColor" strokeWidth="1.5"/>
    </>:kind==='rice-cake-pb'?<>
      <path d="M14 26q-2-10 10-12 11 0 12 10t-13 11q-9-1-9-9Z" stroke="currentColor" strokeWidth="1.5"/><path d="m19 26 4-3 5 2 3-4m-8 9h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </>:kind==='boiled-eggs'?<>
      <path d="M25 12c5 0 10 9 10 15a10 10 0 0 1-20 0c0-6 5-15 10-15Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="25" cy="27" r="4" fill="currentColor"/>
    </>:<>
      <path d="M13 22h22c-1 7-5 12-11 12s-10-5-11-12Zm5 15h12m-9-17 9-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </>}
  </svg>;
}

function SnackCard({snack,onUse}:{snack:QuickSnack;onUse:()=>void}) {
  return <article className={'snackCard snackColor-'+snack.color}>
    <header>
      <SnackIcon kind={snack.id}/>
      <div><p className="snackTag">{snack.tag} · {snack.prep}</p><h2>{snack.name}</h2></div>
    </header>
    <p className="snackSummary">{snack.summary}</p>
    <p className="snackTip">{snack.tip}</p>
    <div className="snackActions">
      <button className="guideLog" aria-label={'Start log for '+snack.name} onClick={onUse}>Start log</button>
      <details className="snackStores">
        <summary>Find ingredients</summary>
        <ul>{snack.items.map(item=><li key={item.url}><a href={item.url} target="_blank" rel="noreferrer"><span>{item.store}</span>{item.name}</a></li>)}</ul>
      </details>
    </div>
  </article>;
}

export function QuickSnacks({onUse}:{onUse:(snack:QuickSnack)=>void}) {
  const [filter,setFilter]=useState<(typeof filters)[number]>('All');
  return <section className="quickSnacks" aria-label="Quick Snacks">
    <header className="snackHero">
      <p className="eyebrow"><i/> QUICK-COMMERCE PICKS</p>
      <h1>Snack <em>break.</em></h1>
      <p>Simple things you can keep in the fridge or pantry. Find ingredients on Blinkit or Instamart, then log the portion you actually ate.</p>
    </header>
    <div className="snackTop">
      <div className="guideChips" role="group" aria-label="Snack flavor">{filters.map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
      <p>Product listings only. Check stock and price for your delivery address.</p>
    </div>
    <div className="snackGrid">
      {quickSnacks.filter(s=>filter==='All'||s.flavor===filter).map(snack=><SnackCard key={snack.id} snack={snack} onUse={()=>onUse(snack)}/>)}
    </div>
  </section>;
}
