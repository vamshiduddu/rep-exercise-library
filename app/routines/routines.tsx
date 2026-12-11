'use client';

import {useEffect,useRef,useState} from 'react';
import type {FormEvent} from 'react';
import {exercises, routineName, initialData, readData, storageKey, newSession, completedMovements, setLabel} from './workouts';
import type {Data,Routine} from './workouts';
import {importedSession, parseRoutineImport} from './routine-import';
import type {RoutineImport} from './routine-import';
import {Workout} from './workout';
import styles from './routines.module.css';

export function Routines(){
 const [data,setData]=useState(initialData);
 const [ready,setReady]=useState(false);
 const [draft,setDraft]=useState<Routine|null>(null);
 const [pick,setPick]=useState('');
 const [notice,setNotice]=useState('');
 const [incoming,setIncoming]=useState<RoutineImport|null>(null);
 const [storageError,setStorageError]=useState(false);
 const editor=useRef<HTMLElement>(null);
 const activePanel=useRef<HTMLElement>(null);
 useEffect(()=>{
   setData(readData());setReady(true);
   function checkImport(){
     const hash=window.location.hash;
     const plan=parseRoutineImport(hash);
     setIncoming(plan);
     if(hash.startsWith('#import=')&&!plan)setNotice('This workout link is invalid.');
   }
   checkImport();
   window.addEventListener('hashchange',checkImport);
   return ()=>window.removeEventListener('hashchange',checkImport);
 },[]);
 useEffect(()=>{if(draft?.id) editor.current?.scrollIntoView({block:'start'})},[draft?.id]);
 useEffect(()=>{if(data.active?.id) activePanel.current?.scrollIntoView({block:'start'})},[data.active?.id]);
 function persist(next:Data){
   setData(next);
   try{localStorage.setItem(storageKey,JSON.stringify(next));setStorageError(false)}
   catch{setStorageError(true)}
 }
 function closeImport(){
   window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);
   setIncoming(null);
 }
 function saveImport(logCompleted:boolean){
   if(!incoming)return;
   const current=readData();
   const hasRoutine=current.routines.some(r=>r.id===incoming.routine.id);
   const hasLog=current.history.some(s=>s.id===incoming.routine.id);
   const next={
     ...current,
     routines:hasRoutine?current.routines:[incoming.routine,...current.routines],
     history:logCompleted&&!hasLog?[importedSession(incoming),...current.history]:current.history
   };
   try{localStorage.setItem(storageKey,JSON.stringify(next));}
   catch{setStorageError(true);return;}
   setStorageError(false);setData(next);closeImport();
   setNotice(logCompleted?(hasLog?'This workout is already in history.':'Routine saved and completed workout logged.'):(hasRoutine?'This routine is already saved.':'Routine saved.'));
 }
 function edit(routine?:Routine){setDraft(routine?{...routine,exercises:[...routine.exercises]}:{id:crypto.randomUUID(),name:'',exercises:[]});setPick('');setNotice('')}
 function submit(e:FormEvent){
   e.preventDefault();
   if(!draft?.name.trim()||!draft.exercises.length) return;
   const routine={...draft,name:draft.name.trim()};
   const exists=data.routines.some(r=>r.id===routine.id);
   persist({...data,routines:exists?data.routines.map(r=>r.id===routine.id?routine:r):[routine,...data.routines]});
   setDraft(null);setNotice('Routine saved.');
 }
 function shift(index:number,delta:number){
   if(!draft || index+delta<0 || index+delta>=draft.exercises.length) return;
   const next=[...draft.exercises];[next[index],next[index+delta]]=[next[index+delta],next[index]];
   setDraft({...draft,exercises:next});
 }
 function finish(){
   if(!data.active) return;
   const movements=completedMovements(data.active);
   if(!movements.length) return;
   const entry={...data.active,movements,completedAt:new Date().toISOString()};
   persist({...data,active:null,history:[entry,...data.history]});
   setNotice('Workout logged.');
 }
 return <>
  <header className={styles.hero}>
    <div><p className="eyebrow"><i/> TRAINING / ROUTINES</p><h1>Make it a <em>routine.</em></h1><p>Build a strength session once. Then follow it one exercise at a time.</p></div>
    {data.active?<button className="primary" onClick={()=>activePanel.current?.scrollIntoView({block:'start'})}>Resume workout →</button>:<button className="primary" disabled={!ready} onClick={()=>edit()}>+ New routine</button>}
  </header>
  <p className={styles.device}>Routines and workouts are saved in this browser. No account or cloud sync.</p>
  {storageError?<p className={styles.alert} role="alert">Browser storage isn’t available. Changes won’t survive closing or refreshing this page.</p>:null}
  <p className={styles.status} role="status">{notice}</p>

  {incoming?<section className={styles.panel} aria-labelledby="import-routine">
    <p className={styles.kicker}>WORKOUT IMPORT</p>
    <h2 id="import-routine">{incoming.routine.name}</h2>
    <p>{incoming.labels.length} exercises · {incoming.labels.length*incoming.sets} sets · {incoming.labels.length*incoming.sets*incoming.reps} reps</p>
    <ol className={styles.plan}>{incoming.labels.map(label=><li key={label}><span>{label}</span><span>{incoming.sets} × {incoming.reps}</span></li>)}</ol>
    <p className={styles.muted}>Save it as a reusable routine. If you finished it, you can also log it for <time dateTime={incoming.date}>{new Date(incoming.completedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</time>. Weights are left blank.</p>
    <div className={styles.actions}>
      <button type="button" className="primary" onClick={()=>saveImport(true)}>Save routine and log workout</button>
      <button type="button" className="subButton" onClick={()=>saveImport(false)}>Save routine only</button>
      <button type="button" className={styles.textButton} onClick={closeImport}>Cancel</button>
    </div>
  </section>:null}

  {draft?<section ref={editor} className={styles.panel} aria-label="Routine editor">
    <h2>{data.routines.some(r=>r.id===draft.id)?'Edit routine':'New routine'}</h2>
    <form onSubmit={submit} className={styles.stack}>
      <label className={styles.field}>Routine name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} placeholder="e.g. Push day" required maxLength={64}/></label>
      <div className={styles.picker}><label className={styles.field}>Choose a strength exercise<select value={pick} onChange={e=>setPick(e.target.value)}><option value="">Select from Rep Library</option>{exercises.filter(x=>!draft.exercises.includes(x.id)).map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label><button type="button" className="subButton" disabled={!pick} onClick={()=>{setDraft({...draft,exercises:[...draft.exercises,pick]});setPick('')}}>Add exercise</button></div>
      {draft.exercises.length?<ol className={styles.plan}>{draft.exercises.map((id,index)=><li key={id}><span>{routineName(draft,id)}</span><div className={styles.actions}><button type="button" className={styles.icon} aria-label={'Move '+routineName(draft,id)+' up'} onClick={()=>shift(index,-1)} disabled={index===0}>↑</button><button type="button" className={styles.icon} aria-label={'Move '+routineName(draft,id)+' down'} onClick={()=>shift(index,1)} disabled={index===draft.exercises.length-1}>↓</button><button type="button" className={styles.icon} aria-label={'Remove '+routineName(draft,id)} onClick={()=>setDraft({...draft,exercises:draft.exercises.filter(x=>x!==id)})}>×</button></div></li>)}</ol>:<p className={styles.muted}>Add at least one strength exercise to save your routine.</p>}
      <div className={styles.actions}><button className="primary" disabled={!draft.name.trim()||!draft.exercises.length}>Save routine</button><button type="button" className="subButton" onClick={()=>setDraft(null)}>Cancel</button></div>
    </form>
  </section>:null}

  {data.active?<section ref={activePanel} className={styles.active} aria-label="Active workout"><Workout key={data.active.id} session={data.active} history={data.history} onChange={active=>persist({...data,active})} onFinish={finish} onDiscard={()=>{persist({...data,active:null});setNotice('Workout discarded.')}}/></section>:null}

  <section className={styles.block} aria-labelledby="saved-routines"><h2 id="saved-routines">Saved routines</h2>
  {!ready?<p className={styles.muted}>Loading routines…</p>:!data.routines.length?<div className={styles.empty}>
    <div><p className={styles.kicker}>YOUR TRAINING PLAN</p><h3>Start with a session you repeat.</h3><p>Save the order your trainer gave you or make a plan of your own.</p><button className="primary" onClick={()=>edit()}>Create first routine →</button></div>
    <ol className={styles.emptySteps}><li><span>01</span> Pick exercises</li><li><span>02</span> Set your order</li><li><span>03</span> Start and log sets</li></ol>
  </div>:<div className={styles.grid}>{data.routines.map(r=><article key={r.id} className={styles.routineCard}>
    <p className={styles.routineTag}><span aria-hidden="true">↗</span> {r.exercises.length} {r.exercises.length===1?'EXERCISE':'EXERCISES'}{r.target?' · '+r.target.sets+' × '+r.target.reps+' EACH':''}</p><h3>{r.name}</h3><ol className={styles.routineList}>{r.exercises.map((id,i)=><li key={id}><span className={styles.order} aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{routineName(r,id)}</li>)}</ol>
    <div className={styles.actions}><button className="primary" disabled={!!data.active} onClick={()=>{setNotice('');persist({...data,active:newSession(r)})}}>Start workout <span aria-hidden="true">→</span></button><button className="subButton" onClick={()=>edit(r)}>Edit</button><button className={styles.textButton} onClick={()=>{if(window.confirm('Delete '+r.name+'? Completed workouts will stay in history.')){persist({...data,routines:data.routines.filter(x=>x.id!==r.id)});if(draft?.id===r.id)setDraft(null);setNotice('Routine deleted.')}}}>Delete</button></div>
  </article>)}</div>}
  </section>

  <section className={styles.block} aria-labelledby="workout-history"><h2 id="workout-history">Workout history</h2>
  {data.history.length?<div className={styles.stack}>{data.history.map(s=><details className={styles.history} key={s.id}><summary><strong>{s.name}</strong> <time dateTime={s.completedAt}>{new Date(s.completedAt).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</time><span>{s.movements.reduce((count,m)=>count+m.sets.length,0)} sets</span></summary><ul>{s.movements.map(m=><li key={m.id}><strong>{m.name}</strong><span>{m.sets.map(setLabel).join(' · ')}</span></li>)}</ul></details>)}</div>:<p className={styles.muted}>{ready?'Completed workouts will appear here.':'Loading workouts…'}</p>}
  </section>
 </>;
}
