'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { amountText, basis, dayKey, DIARY_KEY, EMPTY_DIARY, mealSlots, nutrition, parseDiary, shiftDay, units, validDate, type Diary, type Ingredient, type Meal, type MealSlot, type Template, type Unit } from './diet-data';

import type { MealStarter } from './meal-guide-data';

type DraftLine = { id: string; name: string; amount: string; unit: Unit; kcal: string; protein: string };
type Draft = { name: string; slot: MealSlot; ingredients: DraftLine[]; editId?: string };
const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });
const dateLabel = new Intl.DateTimeFormat('en-IN', { weekday:'short', day:'numeric', month:'short' });
const blankLine = (): DraftLine => ({ id:crypto.randomUUID(), name:'', amount:'', unit:'g', kcal:'', protein:'' });
const blankDraft = (slot: MealSlot = 'Breakfast'): Draft => ({ name:'', slot, ingredients:[blankLine()] });
const toDraft = (meal: Template | Meal, editId?: string): Draft => ({
  name:meal.name, slot:meal.slot, editId,
  ingredients:meal.ingredients.map(i=>({ id:i.id, name:i.name, unit:i.unit, amount:String(i.amount), kcal:i.kcal?.toString() ?? '', protein:i.protein?.toString() ?? '' })),
});
function starterDraft(meal: MealStarter):Draft {
  return {
    name:meal.name, slot:meal.slot,
    ingredients:(meal.logIngredients??meal.ingredients).map(i=>({...blankLine(),name:i.name,unit:i.unit??'g'})),
  };
}
function getIngredient(i: DraftLine): Ingredient {
  return {
    id:i.id, name:i.name.trim(), amount:Number(i.amount), unit:i.unit,
    kcal:i.kcal.trim() ? Number(i.kcal) : undefined,
    protein:i.protein.trim() ? Number(i.protein) : undefined,
  };
}
const totalLabel = (value: number, coverage: number, suffix: string) => coverage > 0 ? number.format(value) + ' ' + suffix : 'Not entered';

function IngredientFields({ value, index, canRemove, onChange, onRemove }: {
  value: DraftLine; index: number; canRemove: boolean; onChange: (patch:Partial<DraftLine>)=>void; onRemove:()=>void;
}) {
  const unitBasis = basis(value.unit);
  return <fieldset className="dietIngredient">
    <legend>Ingredient {index + 1}</legend>
    <div className="dietIngredientTop">
      <label>Food name<input required maxLength={100} value={value.name} onChange={e=>onChange({name:e.target.value})} placeholder="e.g. Rolled oats" /></label>
      {canRemove ? <button type="button" className="dietIcon" aria-label={'Remove ingredient ' + (index + 1)} onClick={onRemove}>×</button> : null}
    </div>
    <div className="dietFields">
      <label>Amount<input required type="number" min=".1" max="100000" step="any" inputMode="decimal" placeholder="0" value={value.amount} onChange={e=>onChange({amount:e.target.value})} /></label>
      <label>Unit<select value={value.unit} onChange={e=>onChange({unit:e.target.value as Unit,kcal:'',protein:''})}>{units.map(unit=><option key={unit} value={unit}>{unit === 'serving' ? 'Servings' : unit}</option>)}</select></label>
    </div>
    <div className="dietFields">
      <label>Calories <span>{unitBasis}</span><input type="number" min="0" max="10000" step="any" inputMode="decimal" placeholder="Optional" value={value.kcal} onChange={e=>onChange({kcal:e.target.value})} /></label>
      <label>Protein (g) <span>{unitBasis}</span><input type="number" min="0" max="1000" step="any" inputMode="decimal" placeholder="Optional" value={value.protein} onChange={e=>onChange({protein:e.target.value})} /></label>
    </div>
  </fieldset>;
}

function MealCard({ meal, onEdit, onRemove }: { meal:Meal; onEdit:()=>void; onRemove:()=>void }) {
  const n=nutrition(meal.ingredients);
  return <article className="dietMeal">
    <div className="dietMealHeader">
      <div><h4>{meal.name}</h4><p>{totalLabel(n.kcal,n.kcalCovered,'kcal')} · {totalLabel(n.protein,n.proteinCovered,'g protein')}</p></div>
      <button type="button" className="dietText" onClick={onEdit} aria-label={'Edit ' + meal.name}>Edit</button>
    </div>
    <ul>{meal.ingredients.map(i=><li key={i.id}><span>{i.name}</span><span>{amountText(i.amount,i.unit)}</span></li>)}</ul>
    <button className="dietText danger" onClick={onRemove} aria-label={'Remove ' + meal.name}>Remove</button>
  </article>;
}

export function DietDiary({starter}:{starter?:{key:string;meal:MealStarter}|null}) {
  const [diary,setDiary]=useState<Diary>(EMPTY_DIARY), [day,setDay]=useState(''), [today,setToday]=useState('');
  const [draft,setDraft]=useState<Draft|null>(null), [status,setStatus]=useState(''), [saveError,setSaveError]=useState('');
  const [removed,setRemoved]=useState<Meal|null>(null);
  const [handledStarter,setHandledStarter]=useState('');
  const incoming=starter&&starter.key!==handledStarter?starter:null;
  const composer=useRef<HTMLDivElement>(null);
  const nameInput=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    const local=dayKey();setDay(local);setToday(local);
    try {setDiary(parseDiary(localStorage.getItem(DIARY_KEY)));} catch {setSaveError('Browser storage is unavailable. Changes won’t survive a refresh.');}
  },[]);
  useEffect(()=>{
    if(!incoming||draft)return;
    setHandledStarter(incoming.key);
    setDraft(starterDraft(incoming.meal));
    setStatus('');
    requestAnimationFrame(()=>composer.current?.scrollIntoView({block:'nearest',behavior:'instant'}));
  },[draft,incoming]);

  const open=!!draft;
  useEffect(()=>{if(open)nameInput.current?.focus({preventScroll:true});},[open]);

  const meals=diary.meals.filter(m=>m.day===day);
  const daily=nutrition(meals.flatMap(m=>m.ingredients));
  const preview=draft ? nutrition(draft.ingredients.map(getIngredient)) : null;
  const partial=daily.count>0&&(daily.kcalCovered!==daily.count||daily.proteinCovered!==daily.count);
  const apply=(next:Diary)=>{
    setDiary(next);
    try {localStorage.setItem(DIARY_KEY,JSON.stringify(next));setSaveError('');}
    catch {setSaveError('Browser storage is unavailable. Changes won’t survive a refresh.');}
  };
  function changeDay(value: string) {
    if (!validDate(value)) return;
    if (draft?.editId) setDraft(null);
    setDay(value);setStatus('');setRemoved(null);
  }
  function begin(next:Draft) {
    setStatus('');setDraft(next);
    requestAnimationFrame(()=>composer.current?.scrollIntoView({block:'nearest',behavior:'instant'}));
  }
  function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if(!draft||!validDate(day))return;
    const name=draft.name.trim();
    const ingredients=draft.ingredients.map(getIngredient);
    if(!name||ingredients.some(i=>!i.name||!Number.isFinite(i.amount)||i.amount<=0)){
      setStatus('Enter a meal name and a food name and amount for each ingredient.');return;
    }
    const submitter=(e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement|null;
    if(submitter?.value==='template'){
      const template={id:crypto.randomUUID(),name,slot:draft.slot,ingredients};
      apply({...diary,templates:[...diary.templates,template]});
      setStatus('Saved “'+name+'” to Repeat meals.');
      return;
    }
    const meal={id:draft.editId??crypto.randomUUID(),day,name,slot:draft.slot,ingredients};
    apply({...diary,meals:draft.editId?diary.meals.map(m=>m.id===draft.editId?meal:m):[...diary.meals,meal]});
    setDraft(null);setRemoved(null);setStatus(draft.editId?'Updated “'+name+'”.':'Logged “'+name+'”.');
  }

  if(!day)return <section className="dietShell"><p className="eyebrow"><i/> DIET</p><h1>Food diary.</h1><p>Opening your diary…</p></section>;
  return <section className="dietShell" aria-label="Food diary">
    <header className="dietHero"><div><p className="eyebrow"><i/> REP LIBRARY / DIET</p><h1>Food <em>diary.</em></h1><p>Log meals, reuse recipes, and adjust portions without starting over.</p></div><span className="dietDevice">ON THIS DEVICE</span></header>
    <div className="dietToolbar">
      <div className="dietDate">
        <button className="dietIcon" aria-label="Previous day" onClick={()=>changeDay(shiftDay(day,-1))}>‹</button>
        <label><span>{day===today?'Today':dateLabel.format(new Date(day+'T12:00:00'))}</span><input type="date" aria-label="Diary date" value={day} onChange={e=>changeDay(e.target.value)} /></label>
        <button className="dietIcon" aria-label="Next day" onClick={()=>changeDay(shiftDay(day,1))}>›</button>
        {day!==today?<button className="dietText" onClick={()=>changeDay(today)}>Today</button>:null}
      </div>
      <button className="dietAction" onClick={()=>begin(blankDraft())}>+ Log meal</button>
    </div>
    {incoming&&draft?<div className="dietStarterPrompt">
      <p>You already have a meal open. Replace it with “{incoming.meal.name}”?</p>
      <button className="dietAction" onClick={()=>{setHandledStarter(incoming.key);begin(starterDraft(incoming.meal));}}>Use new entry</button>
      <button className="dietOutline" onClick={()=>setHandledStarter(incoming.key)}>Keep current meal</button>
    </div>:null}
    <div className="dietStats" aria-label="Day totals">
      <div><p>Calories logged</p><strong>{daily.kcalCovered>0?number.format(daily.kcal):'—'}</strong><span> kcal</span></div>
      <div><p>Protein logged</p><strong>{daily.proteinCovered>0?number.format(daily.protein):'—'}</strong><span> g</span></div>
      <div><p>Meals logged</p><strong>{meals.length}</strong></div>
    </div>
    {partial?<p className="dietHelp">Totals include only ingredients with nutrition entered.</p>:null}
    {saveError?<p className="dietWarning" role="alert">{saveError}</p>:null}
    <div className="dietStatus" role="status">{status}{removed?<button className="dietText" onClick={()=>{apply({...diary,meals:[...diary.meals,removed]});setRemoved(null);setStatus('Meal restored.');}}>Undo</button>:null}</div>
    <div className="dietGrid">
      <div className="diaryCard dietDay">
        <div className="dietSectionHeading"><p className="eyebrow"><i/> DAILY LOG</p><h2>{day===today?'Today’s meals':dateLabel.format(new Date(day+'T12:00:00'))}</h2></div>
        {mealSlots.map(slot=>{
          const list=meals.filter(m=>m.slot===slot);
          return <section className="dietSlot" key={slot} aria-label={slot}>
            <div className="dietSlotHead"><h3>{slot}</h3><button className="dietText" aria-label={'Add '+slot.toLowerCase()} onClick={()=>begin(blankDraft(slot))}>+ Add</button></div>
            {list.length?list.map(meal=><MealCard key={meal.id} meal={meal} onEdit={()=>begin(toDraft(meal,meal.id))} onRemove={()=>{apply({...diary,meals:diary.meals.filter(m=>m.id!==meal.id)});setRemoved(meal);if(draft?.editId===meal.id)setDraft(null);setStatus('Removed “'+meal.name+'”.');}}/>):<p className="dietEmpty">Nothing logged.</p>}
          </section>;
        })}
      </div>
      <div className="dietSide" ref={composer}>
        {draft?<section className="diaryCard dietComposer" aria-label={draft.editId?'Edit meal':'Log a meal'}>
          <div className="dietSectionHeading dietSplit"><div><p className="eyebrow"><i/> MEAL BUILDER</p><h2>{draft.editId?'Edit meal':'Log a meal'}</h2></div><button className="dietIcon" aria-label="Close meal builder" onClick={()=>setDraft(null)}>×</button></div>
          <form onSubmit={save}>
            <div className="dietFields dietMealFields">
              <label>Meal name<input ref={nameInput} required maxLength={100} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="e.g. Overnight oats" /></label>
              <label>Meal type<select value={draft.slot} onChange={e=>setDraft({...draft,slot:e.target.value as MealSlot})}>{mealSlots.map(slot=><option key={slot}>{slot}</option>)}</select></label>
            </div>
            <p className="dietHelp">Nutrition is optional. Enter label values using the unit shown, and we’ll scale them to your portion.</p>
            {draft.ingredients.map((i,index)=><IngredientFields key={i.id} value={i} index={index} canRemove={draft.ingredients.length>1}
              onChange={patch=>setDraft({...draft,ingredients:draft.ingredients.map(line=>line.id===i.id?{...line,...patch}:line)})}
              onRemove={()=>setDraft({...draft,ingredients:draft.ingredients.filter(line=>line.id!==i.id)})}
            />)}
            <button type="button" className="dietOutline" onClick={()=>setDraft({...draft,ingredients:[...draft.ingredients,blankLine()]})}>+ Add ingredient</button>
            {preview&&(preview.kcalCovered||preview.proteinCovered)?<p className="dietPreview" aria-live="polite">Entered nutrition: {totalLabel(preview.kcal,preview.kcalCovered,'kcal')} · {totalLabel(preview.protein,preview.proteinCovered,'g protein')}</p>:null}
            <div className="dietButtons">
              <button type="submit" className="dietAction" value="log">{draft.editId?'Save changes':'Log meal'}</button>
              <button type="submit" className="dietOutline" value="template">Save as repeat meal</button>
            </div>
          </form>
        </section>:null}
        <section className="diaryCard dietSaved" aria-label="Repeat meals">
          <div className="dietSectionHeading"><p className="eyebrow"><i/> TEMPLATES</p><h2>Repeat meals</h2></div>
          <p className="dietHelp">Save a meal once, then adjust the portions the next time you log it.</p>
          {diary.templates.length?<ul>{diary.templates.map(t=><li key={t.id}>
            <div><strong>{t.name}</strong><p>{t.slot} · {t.ingredients.length} {t.ingredients.length===1?'ingredient':'ingredients'}</p></div>
            <button className="dietOutline" aria-label={'Use '+t.name} onClick={()=>begin(toDraft(t))}>Use</button>
            <button className="dietIcon" aria-label={'Remove template '+t.name} onClick={()=>{apply({...diary,templates:diary.templates.filter(x=>x.id!==t.id)});setStatus('Removed repeat meal “'+t.name+'”.');}}>×</button>
          </li>)}</ul>:<p className="dietEmpty">No saved meals yet.</p>}
        </section>
      </div>
    </div>
    <p className="dietPrivacy">Your diary and repeat meals stay in this browser. They don’t sync across devices.</p>
  </section>;
}
