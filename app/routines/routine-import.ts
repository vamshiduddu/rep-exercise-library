import {exercises, newSession} from './workouts';
import type {Completed, Routine} from './workouts';

export type RoutineImport = {routine:Routine; labels:string[]; date:string; completedAt:string; sets:number; reps:number};
const clean = (v:unknown,max:number) => typeof v==='string' && v.trim().length<=max ? v.trim() : '';

export function parseRoutineImport(hash:string):RoutineImport|null {
  if(!hash.startsWith('#import=') || hash.length>7000) return null;
  try {
    const p=JSON.parse(decodeURIComponent(hash.slice(8)));
    if(!p || p.v!==1 || typeof p.id!=='string' || !/^[a-z0-9-]{8,64}$/.test(p.id)) return null;
    const name=clean(p.name,64);
    if(!name || !Array.isArray(p.exercises) || p.exercises.length<1 || p.exercises.length>20) return null;
    const labels:string[]=p.exercises.map((v:unknown)=>clean(v,80));
    if(labels.some(label=>!label) || new Set(labels.map(label=>label.toLowerCase())).size!==labels.length) return null;
    const {sets,reps}=p;
    if(!Number.isInteger(sets) || sets<1 || sets>12 || !Number.isInteger(reps) || reps<1 || reps>999) return null;
    if(typeof p.date!=='string' || !/^20\d{2}-\d{2}-\d{2}$/.test(p.date)) return null;
    const [year,month,day]=p.date.split('-').map(Number);
    const date=new Date(year,month-1,day,12);
    if(date.getFullYear()!==year || date.getMonth()!==month-1 || date.getDate()!==day) return null;
    const customNames:Record<string,string>={};
    const ids=labels.map((label,i)=>{
      const match=exercises.find(exercise=>exercise.name.toLowerCase()===label.toLowerCase());
      const id=match?.id ?? 'import-'+p.id+'-'+i;
      customNames[id]=label;
      return id;
    });
    return {routine:{id:'import-'+p.id,name,exercises:ids,customNames,target:{sets,reps}},labels,date:p.date,completedAt:date.toISOString(),sets,reps};
  } catch {return null;}
}

export function importedSession(plan:RoutineImport):Completed {
  const session=newSession(plan.routine);
  return {...session,id:plan.routine.id,completedAt:plan.completedAt,movements:session.movements.map(m=>({
    ...m,sets:m.sets.map(s=>({...s,reps:String(plan.reps)}))
  }))};
}
