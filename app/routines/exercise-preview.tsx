/* eslint-disable @next/next/no-img-element */
import {useEffect,useState} from 'react';
import {exerciseById} from './workouts';
import styles from './routines.module.css';

import { exerciseAnimation } from '../exercise-media';
const stills:Record<string,{src:string;credit:string}>={
 'rl-lying-alternating-knee-raise':{src:'https://weighttraining.guide/wp-content/uploads/2016/10/lying-alternating-leg-raise-resized.png',credit:'© Weight Training Guide'},
 'rl-db-hip-thrust':{src:'https://exercise-dataset.com/images/flat/dumbbell-hip-thrust-peak.webp',credit:'Exercise data by RepDB (repdb.co)'},
 'seated-rope-face-pull':{src:'https://i.ytimg.com/vi/4o3L8rqZsCQ/maxresdefault.jpg',credit:'Video still: Jack Hanrahan Fitness'},
};

export function ExercisePreview({id,name}:{id:string;name:string}){
 const [play,setPlay]=useState(false);
 const [broken,setBroken]=useState(false);
 const exercise=exerciseById.get(id);
 const animation=exerciseAnimation(exercise);
 const gif=animation?.src??null;
 const still=stills[id];
 useEffect(()=>{
   const preference=window.matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>setPlay(!preference.matches);
   sync();
   preference.addEventListener('change',sync);
   return ()=>preference.removeEventListener('change',sync);
 },[]);
 const src=broken?null:still?.src??(play?gif:null);
 return <figure className={styles.preview}>
  <div className={styles.previewStage}>
   {src?<img className={still?styles.still:styles.gif} src={src} alt={name} onError={()=>setBroken(true)} />:<div className={styles.previewBlank}>
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true"><path d="M3 15v-6m3 8V7m12 10V7m3 8v-6M6 12h12"/></svg>
    <span>{gif&&!broken?'Animation hidden':'No matching visual available'}</span>
   </div>}
  </div>
  <figcaption>
   <span>{still?<>{still.credit.startsWith('Exercise data')?<a href="https://repdb.co/">Exercise data by RepDB (repdb.co)</a>:still.credit}</>:gif?(id==='rl-leg-curl'?'Seated variation · © Gym Visual':'Animation '+animation?.credit):exercise?.equipment??'Strength exercise'}</span>
   {gif&&!still&&!broken?<button type="button" className={styles.textButton} onClick={()=>setPlay(!play)}>{play?'Hide animation':'Play animation'}</button>:null}
  </figcaption>
 </figure>;
}
