import seeded from '../../data/exercises.json';

export const exercises = seeded.filter(x => x.target !== 'cardiovascular system' && x.id !== 'rl-butterfly-stretch').sort((a,b) => a.name.localeCompare(b.name));
export const exerciseById = new Map(seeded.map(exercise => [exercise.id,exercise]));
export const exerciseNames = new Map(seeded.map(({id,name}) => [id,name]));
export const unit = (exerciseId:string) => exerciseNames.get(exerciseId) ?? 'Exercise unavailable';
export const storageKey = 'rep-routines:v1';

export type Routine = {id:string; name:string; exercises:string[]; customNames?:Record<string,string>; target?:{sets:number;reps:number}};
export type SetEntry = {id:string; reps:string; load:string};
export type Movement = {id:string; name:string; sets:SetEntry[]; targetReps?:number};
export type Session = {id:string; name:string; movements:Movement[]; currentMovementId?:string};
export type Completed = Session & {completedAt:string};
export type Data = {routines:Routine[]; active:Session|null; history:Completed[]};
export const initialData:Data = {routines:[], active:null, history:[]};
export function newSet():SetEntry {return {id:crypto.randomUUID(),reps:'',load:''};}
export const routineName = (routine:Routine, id:string) => routine.customNames?.[id] ?? unit(id);
export function newSession(routine:Routine):Session {
  const target = routine.target;
  return {id:crypto.randomUUID(),name:routine.name,movements:routine.exercises.map(id=>({
    id,name:routineName(routine,id),sets:Array.from({length:target?.sets ?? 1},newSet),
    ...(target?{targetReps:target.reps}:{})
  }))};
}
export function loggedSet(s:SetEntry) {
  return /^[1-9]\d*$/.test(s.reps)&&Number(s.reps)<=999&&(s.load.trim()===''||(Number.isFinite(Number(s.load))&&Number(s.load)>=0&&Number(s.load)<=9999));
}
export function completedMovements(session:Session):Movement[] {
  return session.movements.map(m=>({...m,sets:m.sets.filter(loggedSet)})).filter(m=>m.sets.length);
}
export function readData():Data {
  try {
    const raw=JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if(raw && Array.isArray(raw.routines) && Array.isArray(raw.history)) return {routines:raw.routines,active:raw.active??null,history:raw.history};
  } catch {}
  return initialData;
}
export function lastMovement(history:Completed[],exerciseId:string) {
  for(const session of history){
    const movement=session.movements.find(m=>m.id===exerciseId);
    if(movement) return movement;
  }
  return undefined;
}
export function setLabel(set:SetEntry){return set.reps+' reps'+(set.load === '' ? '' : ' × '+Number(set.load)+' kg');}
