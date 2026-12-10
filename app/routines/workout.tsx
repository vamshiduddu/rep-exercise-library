import { useState } from 'react';
import { completedMovements, lastMovement, newSet, setLabel } from './workouts';
import type {Completed, Session, SetEntry} from './workouts';
import styles from './routines.module.css';

export function Workout({session,history,onChange,onFinish,onDiscard}:{
 session:Session;history:Completed[];onChange:(s:Session)=>void;onFinish:()=>void;onDiscard:()=>void;
}){
 const [confirmDiscard,setConfirmDiscard]=useState(false);
 const total=completedMovements(session).reduce((sum,m)=>sum+m.sets.length,0);
 function patch(movementId:string,change:(sets:SetEntry[])=>SetEntry[]){
   onChange({...session,movements:session.movements.map(m=>m.id===movementId?{...m,sets:change(m.sets)}:m)});
 }
 return <>
  <p className={styles.kicker}>WORKOUT IN PROGRESS</p>
  <h2>{session.name}</h2>
  <p className={styles.muted}>Log the sets you actually did. Leave weight blank for bodyweight or untracked loads.</p>
  <form onSubmit={e=>{e.preventDefault();onFinish()}} className={styles.stack}>
  {session.movements.map((m,index)=>{
    const last=lastMovement(history,m.id);
    return <fieldset key={m.id} className={styles.movement}>
      <legend><span>{String(index+1).padStart(2,'0')}</span> {m.name}</legend>
      {last?<p className={styles.prior}><strong>Last time:</strong> {last.sets.map(setLabel).join(' · ')}</p>:<p className={styles.prior}>No previous sets logged.</p>}
      {m.sets.map((s,i)=><div className={styles.setRow} key={s.id}>
        <span className={styles.setIndex}>Set {i+1}</span>
        <label className={styles.field}>Reps<input aria-label={m.name+' set '+(i+1)+' reps'} type="number" inputMode="numeric" min="1" max="999" step="1" value={s.reps} onChange={e=>patch(m.id,sets=>sets.map(x=>x.id===s.id?{...x,reps:e.target.value}:x))}/></label>
        <label className={styles.field}>Weight (kg)<input aria-label={m.name+' set '+(i+1)+' weight in kg'} type="number" inputMode="decimal" min="0" max="9999" step="any" value={s.load} onChange={e=>patch(m.id,sets=>sets.map(x=>x.id===s.id?{...x,load:e.target.value}:x))}/></label>
        <button type="button" className={styles.icon} aria-label={'Remove set '+(i+1)+' for '+m.name} disabled={m.sets.length===1} onClick={()=>patch(m.id,sets=>sets.filter(x=>x.id!==s.id))}>×</button>
      </div>)}
      <button type="button" className="subButton" onClick={()=>patch(m.id,sets=>[...sets,newSet()])}>+ Add set</button>
    </fieldset>;
  })}
  <div className={styles.actions}>
   <button className="primary" disabled={!total}>Finish workout</button>
   {!confirmDiscard?<button type="button" className={styles.textButton} onClick={()=>setConfirmDiscard(true)}>Discard</button>:<><button type="button" className="subButton" onClick={onDiscard}>Discard workout</button><button type="button" className={styles.textButton} onClick={()=>setConfirmDiscard(false)}>Keep logging</button></>}
   <span className={styles.muted} aria-live="polite">{total} {total===1?'set':'sets'} ready to save. Blank sets won’t be saved.</span>
  </div>
  </form>
 </>;
}
