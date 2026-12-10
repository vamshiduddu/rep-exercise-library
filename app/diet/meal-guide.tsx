'use client';

import { useEffect, useRef, useState } from 'react';
import { guideMeals, prepTips, rotations, type GuideGroup, type GuideMeal } from './meal-guide-data';

const filters: ('All'|GuideGroup)[]=['All','Breakfast','Main meals','Salads'];
const plateSlots=['Breakfast','Lunch','Dinner','Optional side or snack'];

function PlateArt({ meal }: { meal:GuideMeal }) {
  return <svg className="guidePlateArt" viewBox="0 0 188 138" aria-hidden="true" fill="none">
    <path d="M17 15h154M17 123h154M94 9v120" stroke="currentColor" opacity=".16" strokeDasharray="3 6"/>
    <circle cx="94" cy="69" r="49" fill="#211a15" stroke="currentColor" strokeWidth="2"/>
    <circle cx="94" cy="69" r="42" stroke="currentColor" opacity=".45"/>
    {meal.group==='Salads' ? <>
      <path d="M60 71q8-17 19-14-3-14 13-14 13-1 16 12 12-7 19 6 8 9-1 23-11 13-27 12-22 3-39-10Z" fill="currentColor" opacity=".46"/>
      <path d="m65 73 9-9m8 19 16-19m5 25 13-15m-22 4 6 14m11-39 7 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round"/>
      <circle cx="84" cy="60" r="4" fill="#f2c077"/><circle cx="116" cy="86" r="3" fill="#e1836f"/><circle cx="103" cy="53" r="4" fill="#f2c077"/>
    </> : meal.group==='Breakfast' ? <>
      <path d="M61 74q12-23 40-29 13 3 20 14-8 24-36 35-15 2-24-20Z" fill="currentColor" opacity=".72"/>
      <path d="M70 75q16-22 39-23M79 85q22-9 32-23" stroke="#211a15" strokeWidth="2" strokeLinecap="round" opacity=".65"/>
      <circle cx="117" cy="84" r="12" fill="currentColor" opacity=".38"/><circle cx="117" cy="84" r="6" fill="#f5ba83"/>
    </> : <>
      <path d="M65 80q-4-26 22-30 21 2 25 15-4 22-24 25-18 2-23-10Z" fill="#f5dabd" opacity=".91"/>
      <path d="M81 63l4 2m-11 6 4 2m15-9 3-3m-10 17 5-2" stroke="#b68465" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="111" cy="79" r="17" fill="currentColor" opacity=".75"/><path d="M105 79l6-5 7 5m-8 5 4-1" stroke="#271a13" strokeWidth="2" strokeLinecap="round"/>
      <path d="M101 45q12-2 20 12m-6-13 5 10" stroke="#a8b587" strokeWidth="3.2" strokeLinecap="round"/>
    </>}
    <path d="M153 46v32m-3-31v11m6-11v11m-121-9v26m-4-26q-5 13 4 13" opacity=".45" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>;
}

function RecipeCard({meal,open,onToggle,onUse}:{meal:GuideMeal;open:boolean;onToggle:()=>void;onUse:()=>void}) {
  return <article className={'guideRecipe guideColor-'+meal.color} id={'guide-recipe-'+meal.id}>
    <div className="guideArt"><span>{meal.label}</span><PlateArt meal={meal}/></div>
    <div className="guideRecipeBody">
      <p className="guideTime">{meal.time}</p>
      <h3>{meal.name}</h3>{meal.telugu?<p className="guideTelugu" lang="te">{meal.telugu}</p>:null}
      <p className="guideDescription">{meal.summary}</p>
      <div className="guideRecipeActions">
        <button className="guideOutline" aria-controls={'guide-steps-'+meal.id} aria-expanded={open} onClick={onToggle}>{open?'Hide prep':'View prep'}<span aria-hidden="true">{open?' −':' +'}</span></button>
        <button className="guideLog" aria-label={'Start log for '+meal.name} onClick={onUse}>Start log <span aria-hidden="true">↗</span></button>
      </div>
      <div className="guideRecipeSteps" id={'guide-steps-'+meal.id} hidden={!open}>
        <h4>What you’ll use</h4>
        <p>{meal.ingredients.map(x=>x.name).join(' · ')}</p>
        <h4>How to make it</h4>
        <ol>{meal.steps.map(s=><li key={s}>{s}</li>)}</ol>
        <p className="guideTip"><strong>Prep trick:</strong> {meal.tip}</p>
      </div>
    </div>
  </article>;
}

export function MealGuide({onUse}:{onUse:(meal:GuideMeal)=>void}) {
  const [day,setDay]=useState(0);
  const [group,setGroup]=useState<(typeof filters)[number]>('All');
  const [expanded,setExpanded]=useState<Record<string,boolean>>({});
  const [jump,setJump]=useState('');
  const collection=useRef<HTMLElement>(null);
  const choice=rotations[day];
  useEffect(()=>{
    if(!jump)return;
    const card=document.getElementById('guide-recipe-'+jump);
    card?.scrollIntoView({block:'start',behavior:'instant'});
    card?.querySelector<HTMLButtonElement>('.guideOutline')?.focus({preventScroll:true});
    setJump('');
  },[jump]);
  function showRecipe(id:string) {
    setGroup('All');
    setExpanded(previous=>({...previous,[id]:true}));
    setJump(id);
  }
  return <section className="mealGuide" aria-label="Telugu Meal Guide">
    <header className="guideHero">
      <div><p className="eyebrow"><i/> TELUGU KITCHEN</p><h1>What’s for <em>lunch?</em></h1><p>Familiar Telugu meals, bright salads, and small prep tricks that make tomorrow easier.</p>
        <button className="guideLog" onClick={()=>collection.current?.scrollIntoView({block:'start',behavior:'instant'})}>Browse meals <span aria-hidden="true">↓</span></button></div>
      <div className="guideHeroArt"><PlateArt meal={guideMeals[3]} /><span lang="te">మన ఇంటి భోజనం</span></div>
    </header>
    <section className="guidePlan" aria-labelledby="guide-plan-heading">
      <div className="guideSectionHeader"><div><p className="eyebrow"><i/> MIX AND MATCH</p><h2 id="guide-plan-heading">A 3-day meal rotation</h2><p>Use it as a starting point. Swap dishes to suit what’s in your kitchen.</p></div>
        <div className="guideChips" role="group" aria-label="Example day">{rotations.map((r,index)=><button key={r.name} aria-pressed={day===index} onClick={()=>setDay(index)}>{r.name}</button>)}</div>
      </div>
      <p className="guidePlanNote">{choice.note}</p>
      <div className="guidePlanGrid">{choice.meals.map((id,index)=>{
        const meal=guideMeals.find(x=>x.id===id);
        if(!meal)return null;
        return <button key={plateSlots[index]} onClick={()=>showRecipe(id)} aria-label={'View '+meal.name+' for '+plateSlots[index]}><span>{plateSlots[index]}</span><strong>{meal.name}</strong><svg viewBox="0 0 12 12" width="11" height="11" className="guidePlanArrow" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.2"><path d="M3 9l6-6m-4 0h4v4"/></svg></button>;
      })}</div>
    </section>
    <section className="guideCollection" ref={collection} aria-labelledby="guide-collection-heading">
      <div className="guideSectionHeader"><div><p className="eyebrow"><i/> THE RECIPE BOX</p><h2 id="guide-collection-heading">Pick what sounds good</h2></div>
        <div className="guideChips" role="group" aria-label="Recipe category">{filters.map(f=><button key={f} aria-pressed={group===f} onClick={()=>setGroup(f)}>{f}</button>)}</div>
      </div>
      <div className="guideRecipes">{guideMeals.filter(m=>group==='All'||m.group===group).map(meal=><RecipeCard key={meal.id} meal={meal} open={!!expanded[meal.id]} onToggle={()=>setExpanded(x=>({...x,[meal.id]:!x[meal.id]}))} onUse={()=>onUse(meal)} />)}</div>
    </section>
    <section className="guidePrep" aria-labelledby="guide-prep-heading">
      <div className="guideSectionHeader"><div><p className="eyebrow"><i/> LESS WORK TOMORROW</p><h2 id="guide-prep-heading">Prep shortcuts</h2></div></div>
      <div className="guidePrepGrid">{prepTips.map((t,i)=><article key={t.name}><span>{String(i+1).padStart(2,'0')}</span><h3>{t.name}</h3><p>{t.text}</p></article>)}</div>
    </section>
    <p className="guideFootnote">Meal ideas, not a prescribed diet. For general Indian balanced-meal guidance, see <a href="https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf#page=18" target="_blank" rel="noreferrer">ICMR–National Institute of Nutrition</a>.</p>
  </section>;
}
