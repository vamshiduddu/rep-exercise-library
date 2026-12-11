import {useEffect,useRef,useState} from 'react';
import {completedMovements, exerciseById, lastMovement, loggedSet, newSet, setLabel} from './workouts';
import type {Completed,Session,SetEntry} from './workouts';
import {getMuscleProfile,muscleLabels} from '../exercise-muscles';
import {ExercisePreview} from './exercise-preview';
import styles from './routines.module.css';

export function Workout({session,history,onChange,onFinish,onDiscard}:{
 session:Session;history:Completed[];onChange:(s:Session)=>void;onFinish:()=>void;onDiscard:()=>void;
}){
 const [confirmDiscard,setConfirmDiscard]=useState(false);
 const index=Math.max(0,session.movements.findIndex(m=>m.id===session.currentMovementId));
 const queueRef=useRef<HTMLOListElement>(null);
 const exerciseTitle=useRef<HTMLHeadingElement>(null);
 const pendingFocus=useRef(false);
 useEffect(()=>{
   const queue=queueRef.current;
   const selected=queue?.querySelector('[aria-current="step"]');
   if(!queue||!selected)return;
   const viewport=queue.getBoundingClientRect(), button=selected.getBoundingClientRect();
   if(button.right>viewport.right) queue.scrollLeft+=button.right-viewport.right+8;
   else if(button.left<viewport.left) queue.scrollLeft+=button.left-viewport.left-8;
 },[index]);
 useEffect(()=>{
   if(!pendingFocus.current) return;
   pendingFocus.current=false;
   exerciseTitle.current?.focus({preventScroll:true});
   exerciseTitle.current?.scrollIntoView({behavior:'instant',block:'start'});
 },[index]);
 const movement=session.movements[index];
 const completed=completedMovements(session);
 const total=completed.reduce((sum,m)=>sum+m.sets.length,0);
 const count=session.movements.length;
 if(!movement) return <p className={styles.muted}>This workout has no exercises.</p>;
 const last=lastMovement(history,movement.id);
 const exercise=exerciseById.get(movement.id);
 const targets=exercise?getMuscleProfile(exercise).primary.map((muscle)=>muscleLabels[muscle]):[];
 const hasDraft=movement.sets.some(s=>s.reps!==''||s.load!=='');
 const filled=movement.sets.filter(loggedSet).length;

 function go(next:number){
   const id=session.movements[next]?.id;
   if(id&&next!==index){pendingFocus.current=true;onChange({...session,currentMovementId:id});}
 }
 function patch(change:(sets:SetEntry[])=>SetEntry[]){
   onChange({...session,movements:session.movements.map(m=>m.id===movement.id?{...m,sets:change(m.sets)}:m)});
 }
 const syncSet=(setId:string,field:'reps'|'load',value:string)=>patch(sets=>sets.map(s=>s.id===setId?{...s,[field]:value}:s));

 return <>
  <header className={styles.activeHead}>
   <div><p className={styles.kicker}><i/> WORKOUT IN PROGRESS</p><h2>{session.name}</h2></div>
   <span className={styles.activeCount} aria-live="polite">{total} {total===1?'set':'sets'} logged</span>
  </header>
  <div className={styles.progressLabel}><span>Exercise {index+1} of {count}</span><span>{completed.length} of {count} with logged sets</span></div>
  <progress className={styles.progress} max={count} value={completed.length} aria-label="Exercises with logged sets" />
  <ol ref={queueRef} className={styles.queue} aria-label="Exercise queue">{session.movements.map((m,i)=>{
    const done=m.sets.some(loggedSet);
    return <li key={m.id}><button type="button" className={styles.queueButton} aria-current={i===index?'step':undefined} onClick={()=>go(i)}><span aria-hidden="true">{done?'✓':String(i+1).padStart(2,'0')}</span><span>{m.name}</span>{done?<span className={styles.srOnly}>, sets logged</span>:null}</button></li>
  })}</ol>

  <form onSubmit={e=>e.preventDefault()} className={styles.workoutForm}>
   <h3 className={styles.workoutExerciseTitle} tabIndex={-1} ref={exerciseTitle}>{movement.name}</h3>
   <div className={styles.workoutLayout}>
    <ExercisePreview key={movement.id} id={movement.id} name={movement.name} />
    <div className={styles.logging}>
     {targets.length||exercise?.equipment?<p className={styles.tags}>
       {targets.map(x=><span key={x}>{x}</span>)}{exercise?.equipment?<span>{exercise.equipment}</span>:null}
     </p>:null}
     <p className={styles.prior}>{last?<><strong>Last time:</strong> {last.sets.map(setLabel).join(' · ')}</>:'No previous sets logged.'}</p>
     {last&&!hasDraft?<button type="button" className="subButton" onClick={()=>patch(()=>last.sets.map(s=>({...s,id:crypto.randomUUID()})))}>Fill last sets</button>:null}
     <fieldset className={styles.movement} aria-label={'Sets for '+movement.name}>
      <legend>Sets <span>{movement.targetReps?'Target: '+movement.targetReps+' reps · ':''}{filled} logged</span></legend>
      {movement.sets.map((s,i)=><div className={styles.setRow} key={s.id}>
       <span className={styles.setIndex}>Set {i+1}</span>
       <label className={styles.field}>Reps<input aria-label={movement.name+' set '+(i+1)+' reps'} type="number" inputMode="numeric" min="1" max="999" step="1" value={s.reps} onChange={e=>syncSet(s.id,'reps',e.target.value)} placeholder={movement.targetReps?String(movement.targetReps):'–'} /></label>
       <label className={styles.field}>Weight (kg)<input aria-label={movement.name+' set '+(i+1)+' weight in kg'} type="number" inputMode="decimal" min="0" max="9999" step="any" value={s.load} onChange={e=>syncSet(s.id,'load',e.target.value)} placeholder="–" /></label>
       <button type="button" className={styles.icon} aria-label={'Remove set '+(i+1)+' for '+movement.name} disabled={movement.sets.length===1} onClick={()=>patch(sets=>sets.filter(x=>x.id!==s.id))}>×</button>
      </div>)}
      <div className={styles.actions}>
       <button type="button" className="subButton" onClick={()=>patch(sets=>[...sets,newSet()])}>+ Add set</button>
       {filled?<button type="button" className={styles.textButton} onClick={()=>patch(sets=>{const previous=[...sets].reverse().find(loggedSet);return previous?[...sets,{...previous,id:crypto.randomUUID()}]:sets;})}>Repeat last set</button>:null}
      </div>
     </fieldset>
     <p className={styles.hint}>Weight is optional. Incomplete or invalid sets aren’t saved.</p>
    </div>
   </div>

   <div className={styles.workoutNav}>
    <button type="button" className="subButton" disabled={index===0} onClick={()=>go(index-1)}>← Previous</button>
    <span className={styles.position}>{index+1} / {count}</span>
    {index+1<count?<button key="next" type="button" className="primary" onClick={e=>{e.preventDefault();go(index+1);}}>Next exercise →</button>:<button key="finish" type="button" className="primary" disabled={!total} onClick={onFinish}>Finish workout</button>}
   </div>
   <div className={styles.workoutFoot}>
    {index+1<count?<button type="button" className={styles.textButton} disabled={!total} onClick={onFinish}>Finish workout</button>:null}
    {!confirmDiscard?<button type="button" className={styles.textButton} onClick={()=>setConfirmDiscard(true)}>Discard</button>:<><button type="button" className="subButton" onClick={onDiscard}>Discard workout</button><button type="button" className={styles.textButton} onClick={()=>setConfirmDiscard(false)}>Keep logging</button></>}
   </div>
  </form>
 </>;
}
