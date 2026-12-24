'use client';
/* eslint-disable @next/next/no-img-element */
import {useEffect,useMemo,useRef,useState} from 'react';
import type {PointerEvent} from 'react';
import starter from '../data/exercises.json';
import guides from '../data/form-guides.json';
import { MuscleMap } from './muscle-map';
import { exerciseAnimation } from './exercise-media';
import { stretchDetails, stretchGuides, stretchMoves } from './stretches/stretch-data';

const upstream='https://github.com/hasaneyldrm/exercises-dataset', raw='https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main/';
type Move={id:string;name:string;target:string;equipment:string;aliases?:string[];alsoIn?:string[];secondaryMuscles?:unknown;secondary_muscles?:unknown;gif_url?:string;reference?:string;seatedReference?:string;links?:string[][];instructions?:{en?:string}};
type Guide={title:string;url?:string;cues:string[];avoid:string;qualifier?:string;alternate?:string[]};
const formGuides:Record<string,Guide>={...guides,...stretchGuides};
const lyingCurl='videos/0586-17lJ1kr.gif';
function youtubeEmbed(url:string){const match=url.match(/^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/);return match?'https://www.youtube-nocookie.com/embed/'+match[1]+'?rel=0':null}
type Notes=Record<string,Partial<Record<'kg'|'sets'|'reps',string>>>;
type Saved=Record<string,Move>;
type Mode='collection'|'explore';
const moves:Move[]=starter;
const curatedStretches:Move[]=stretchDetails.flatMap(({id})=>{
 const move=moves.find(m=>m.id===id)??stretchMoves.find(m=>m.id===id);
 return move?[move]:[];
});
const stretchById=new Map<string,(typeof stretchDetails)[number]>(stretchDetails.map(item=>[item.id,item]));
const stretchGroups=['All','Lower body','Upper body'];
const starterIds=new Set(moves.map(m=>m.id));
const legacyIds=new Map<string,string>(moves.flatMap(m=>m.id.startsWith('personal-')&&m.gif_url?[[m.gif_url.split('/')[1].split('-')[0],m.id]]:[]));
const groups=['All','Legs','Back','Chest','Shoulders','Biceps','Triceps','Traps','Cardio','Core','Other'];
const slug=(v:string)=>v.replace(/[^a-zA-Z0-9_-]/g,'');
const group=(target:string)=>({quads:'Legs',quadriceps:'Legs',abductors:'Legs',adductors:'Legs',calves:'Legs',glutes:'Legs',hamstrings:'Legs','upper back':'Back',lats:'Back',back:'Back',pectorals:'Chest',delts:'Shoulders',biceps:'Biceps',triceps:'Triceps',traps:'Traps','cardiovascular system':'Cardio',abs:'Core',core:'Core'} as Record<string,string>)[target]??'Other';
const icon=(label:string)=>({Legs:'⟋',Back:'◎',Chest:'◇',Shoulders:'△',Biceps:'↗',Triceps:'↘',Traps:'△',Cardio:'〽',Core:'⊕'} as Record<string,string>)[label]??'＋';
const isMove=(e:unknown):e is Move=>!!e&&typeof e==='object'&&['id','name','target','equipment'].every(k=>typeof (e as Record<string,unknown>)[k]==='string');
function readStore<T>(key:string,fallback:T):T{try{const x=JSON.parse(localStorage.getItem(key)??'null');return x&&typeof x==='object'&&!Array.isArray(x)?x:fallback}catch{return fallback}}
function put(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
type Pose='start'|'peak';
type Illustration={caption:string;frames:Partial<Record<Pose,string>>;alt:string;credit?:string};
const photoMedia:Partial<Record<string,Illustration>>={
 'rl-lying-alternating-knee-raise':{caption:'Alternating raised-knee positions. Hands can rest under the glutes for support.',alt:'Lying alternating knee raise, showing the left and right knee tucks',credit:'© Weight Training Guide',frames:{peak:'https://weighttraining.guide/wp-content/uploads/2016/10/lying-alternating-leg-raise-resized.png'}},
 'seated-rope-face-pull':{caption:'Still from the seated cable face-pull demo.',alt:'Seated on a flat bench, pulling a cable rope toward the face',credit:'Video still: Jack Hanrahan Fitness',frames:{peak:'https://i.ytimg.com/vi/4o3L8rqZsCQ/maxresdefault.jpg'}},
 'rl-db-hip-thrust':{caption:'Bench setup with a dumbbell across the hips.',alt:'Dumbbell hip thrust on a bench',frames:{start:'https://exercise-dataset.com/images/flat/dumbbell-hip-thrust-start.webp',peak:'https://exercise-dataset.com/images/flat/dumbbell-hip-thrust-peak.webp'}},
};
const safeLink=(url:string)=>{try{return new URL(url).protocol==='https:'?url:'#'}catch{return '#'}};

export default function Library({stretchOnly=false}:{stretchOnly?:boolean}={}){
 const [saved,setSaved]=useState<Saved>({}),[notes,setNotes]=useState<Notes>({}),[dataset,setDataset]=useState<Move[]>([]),[loaded,setLoaded]=useState<'idle'|'loading'|'ready'|'error'>('idle');
 const [mode,setMode]=useState<Mode>('collection'),[filter,setFilter]=useState('All'),[query,setQuery]=useState(''),[limit,setLimit]=useState(18),[selected,setSelected]=useState<Move|null>(null),[zoom,setZoom]=useState(false);
 useEffect(()=>{if(stretchOnly)return;const ss=readStore<Saved>('repSaved',{});setSaved(Object.fromEntries(Object.entries(ss).filter(([,e])=>isMove(e))));setNotes(readStore<Notes>('repNotes',{}))},[stretchOnly]);
 async function loadCatalog(){if(loaded==='loading'||loaded==='ready')return;setLoaded('loading');try{const res=await fetch(raw+'data/exercises.json');if(!res.ok)throw new Error();const json:unknown=await res.json();if(!Array.isArray(json))throw new Error();setDataset(json.filter(isMove));setLoaded('ready')}catch{setLoaded('error')}}
 const collection=useMemo(()=>[...moves,...Object.values(saved).filter(e=>!starterIds.has(e.id)&&!legacyIds.has(e.id))],[saved]);
 const filtered=useMemo(()=>{
  const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const source=stretchOnly?curatedStretches:mode==='collection'?collection:dataset;
  return source.filter(move=>{
   const stretch=stretchById.get(move.id);
   const area=stretchOnly?stretch?.region:group(move.target);
   const extraGroups=Array.isArray(move.alsoIn)?move.alsoIn:[];
   if(filter!=='All'&&filter!==area&&(stretchOnly||!extraGroups.includes(filter)))return false;
   const terms=[move.name,move.target,move.equipment,area,stretch?.area,...(Array.isArray(move.aliases)?move.aliases:[]),...extraGroups].join(' ').toLowerCase();
   return words.every(word=>terms.includes(word));
  });
 },[stretchOnly,mode,collection,dataset,filter,query]);
 const hasSaved=(m:Move)=>starterIds.has(m.id)||legacyIds.has(m.id)||Object.prototype.hasOwnProperty.call(saved,m.id);
 function switchMode(next:Mode){setMode(next);setFilter('All');setLimit(18);if(next==='explore')void loadCatalog()}
 function favorite(m:Move){if(starterIds.has(m.id)||legacyIds.has(m.id))return;const n={...saved};if(hasSaved(m))delete n[m.id];else n[m.id]=m;setSaved(n);put('repSaved',n)}
 function note(id:string,key:keyof Notes[string],value:string){const n={...notes,[id]:{...notes[id],[key]:value}};setNotes(n);put('repNotes',n)}
 return <main id="main" className="shell">
  {stretchOnly?<section className="stretchHero" aria-labelledby="stretch-title">
   <p className="eyebrow"><i/> MOBILITY / BODY AREA</p>
   <h1 id="stretch-title">Find your stretch.</h1>
   <p>Pick a body area to see where you should feel the stretch and how to do it.</p>
   <p className="stretchSafety">Aim for gentle tension, not pain. Breathe normally and don’t bounce or force the position. <a href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20047931" target="_blank" rel="noreferrer">Stretching safety</a></p>
  </section>:<section className="hero" aria-labelledby="hero-title"><div className="heroBody"><p className="eyebrow"><i/> THE VISUAL TRAINING LIBRARY</p><h1 id="hero-title">Know your <em>moves.</em></h1><p className="heroCopy">Find the exercise your trainer showed you. See how it moves, then keep it in your collection.</p><a className="primary" href="#exercises">Browse exercises <span aria-hidden="true">↓</span></a></div><HeroArt count={collection.length}/></section>}
  <section className="workbench" id="exercises" aria-label={stretchOnly?"Stretch library":"Exercise library"}>
   <div className="sectionTitle"><div><p className="eyebrow"><i/> {stretchOnly?"MOBILITY / LIBRARY":"TRAINING / LIBRARY"}</p><h2>{stretchOnly?"Stretches by body area":mode==='collection'?'My collection':'Explore exercises'}</h2></div>{!stretchOnly?<div className="switch" role="group" aria-label="Library view"><button className={mode==='collection'?'on':''} aria-pressed={mode==='collection'} onClick={()=>switchMode('collection')}>My collection</button><button className={mode==='explore'?'on':''} aria-pressed={mode==='explore'} onClick={()=>switchMode('explore')}>Explore</button></div>:null}</div>
   <label className="search"><span aria-hidden="true">⌕</span><input type="search" aria-label={stretchOnly?"Search stretches":"Search exercises"} placeholder={stretchOnly?"Search a stretch or body area":"Search exercises or equipment"} value={query} onChange={e=>{setQuery(e.target.value);setLimit(18)}}/></label>
   <div className="chips" role="group" aria-label={stretchOnly?"Body area":"Muscle group"}>{(stretchOnly?stretchGroups:groups).map(g=><button className={g===filter?'active':''} aria-pressed={g===filter} key={g} onClick={()=>{setFilter(g);setLimit(18)}}>{g}</button>)}</div>
   <div className="results" aria-live="polite">{mode==='explore'&&loaded==='loading'?'Loading exercise catalog…':mode==='explore'&&loaded==='error'?'The exercise catalog couldn’t load.':filtered.length+' '+(stretchOnly?(filtered.length===1?'stretch':'stretches'):(filtered.length===1?'exercise':'exercises'))}</div>
   {mode==='explore'&&loaded==='error'?<button className="subButton" onClick={()=>void loadCatalog()}>Retry catalog</button>:null}
   {filtered.length===0&&(mode==='collection'||loaded==='ready')?<p className="empty">{stretchOnly?"No stretches match. Try another area or search term.":"No movements match. Try a different muscle group or search term."}</p>:null}
   <div className="cards">{filtered.slice(0,limit).map((m,i)=><Card key={m.id} move={m} number={i+1} bookmarked={hasSaved(m)} notes={notes[m.id]??notes[legacyIds.get(m.id)??'']} onOpen={()=>{setZoom(false);setSelected(m)}} onZoom={()=>{setZoom(true);setSelected(m)}}/>)}</div>
   {filtered.length>limit?<button className="loadMore" onClick={()=>setLimit(limit+18)}>Show more exercises <span aria-hidden="true">↓</span></button>:null}
  </section>
  <p className="credits">Exercise data: <a href={upstream}>exercises-dataset</a>. Existing animation artwork © <a href="https://gymvisual.com/">Gym Visual</a>. <a href="https://repdb.co/" rel="noreferrer">Exercise data by RepDB (repdb.co)</a>.</p>
  {selected?<Viewer key={selected.id} move={selected} referenceOnly={stretchOnly} startZoom={zoom} notes={notes[selected.id]??notes[legacyIds.get(selected.id)??'']} bookmarked={hasSaved(selected)} required={starterIds.has(selected.id)||legacyIds.has(selected.id)} onNote={(k,v)=>note(selected.id,k,v)} onFavorite={()=>favorite(selected)} onClose={()=>setSelected(null)}/>:null}
 </main>
}
function HeroArt({count}:{count:number}){return <div className="heroArt" aria-hidden="true"><svg viewBox="0 0 530 360" fill="none"><defs><pattern id="grid" width="34" height="34" patternUnits="userSpaceOnUse"><path d="M 34 0 L 0 0 0 34" stroke="#d27d57" opacity=".26"/></pattern><linearGradient id="plate" x1="0" x2="1" y1="0" y2="1" gradientUnits="objectBoundingBox"><stop stopColor="#f8ba79"/><stop offset="1" stopColor="#8d422f"/></linearGradient></defs><path d="M0 0h530v360H0z" fill="url(#grid)"/><path d="M85 276 418 67m-80-26v285M29 172h478" stroke="#ea9769" opacity=".25" strokeDasharray="5 7"/><g transform="translate(331 172) rotate(-19)"><circle r="126" stroke="#faad7b" opacity=".38"/><circle r="113" fill="#241410" stroke="#fa975f" strokeWidth="3"/><circle r="103" stroke="url(#plate)" strokeWidth="2"/><circle r="76" stroke="#bd6446" strokeWidth="2"/><circle r="64" stroke="#bd6446" strokeDasharray="2 9" strokeWidth="2"/><path d="M-91-34A98 98 0 0 1 3-98M35 91a98 98 0 0 0 61-71" stroke="#f0a878" strokeWidth="5" strokeLinecap="round"/><path d="M-90 22h180M0-87v174" stroke="#7b4c3a" opacity=".8"/><circle r="27" fill="#eaa272"/><circle r="14" fill="#2d1914" stroke="#6e3829" strokeWidth="3"/><path d="M-43-63h86M-43 63h86" stroke="#a75239" strokeWidth="3" strokeLinecap="round"/></g><path d="M462 38h19v19M92 291H73v-19" stroke="#f6ab7f" strokeWidth="2"/></svg><div className="heroCounter"><strong>{count}</strong><span>EXERCISES<br/>IN COLLECTION</span></div></div>}
const symbols:Record<string,string>={
 'rl-leg-extension':'M18 60h43m-32 0v-21h24l5 12h16l11-16m-8 8 12 8m-26 9 8 13H25m15-33-10-14',
 'rl-leg-curl':'M17 62h67M27 62v12m45-12v12M24 49h42l12-15m-4 9 13 9M29 49l-8-11',
 'rl-db-hip-thrust':'M14 65h31m-26 0v10m23-10v10m48 0H65l-9-21-19 5m17-8v-7m-9 3h18m-15-5v9m12-9v9',
 'rl-tibialis-raise':'M25 69h54M44 22v32l20 9 10-8m-3 9 13-12m-8 0h8v8',
 'rl-butterfly-stretch':'M54 25v20M54 45l-21 5-14 12 25 5 10-12 10 12 25-5-14-12-21-5m-14-8 14 8 14-8',
 'rl-elliptical':'M28 60a14 14 0 1 0 28 0 14 14 0 1 0-28 0m14 13h37m-43-4 29-18 15-28m-8 0h9m-37 37 14-34m-2 8 14 27h15'
};
function CardArt({id,label}:{id:string;label:string}){return symbols[id]?<svg className="cardArt" viewBox="0 0 108 96" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="54" cy="48" r="42" opacity=".22" strokeWidth="1"/><path d={symbols[id]}/></svg>:<span className="cardGlyph" aria-hidden="true">{icon(label)}</span>}
function Card({move,number,bookmarked,notes,onOpen,onZoom}:{move:Move;number:number;bookmarked:boolean;notes?:Notes[string];onOpen:()=>void;onZoom:()=>void}){
 const animation=exerciseAnimation(move);const photo=photoMedia[move.id];const g=group(move.target);const guide=formGuides[move.id];
 const [play,setPlay]=useState(false),[broken,setBroken]=useState(false);
 useEffect(()=>{setPlay(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)},[]);
 const show=animation&&!broken;
 const thumb=photo?.frames.peak;
 const showPhoto=thumb&&!broken;
 const variant=move.reference&&(move.id==='seated-rope-face-pull'||move.id==='rl-tibialis-raise'||move.id==='rl-leg-curl'||move.id==='rl-upright-row'||move.id==='rl-military-press'||move.id==='2137'||move.id==='0767');
 return <article className={'card '+slug(g.toLowerCase())}>
  <div className="cardVisual"><span className="serial" aria-hidden="true">/{String(number).padStart(2,'0')}</span><span className="sectionBadge">{g}</span>
   {show?<><button type="button" className="previewWrap" aria-label={'Open animation viewer: '+move.name} onClick={onZoom}><img src={animation.src} alt="" width={180} height={180} loading="lazy" decoding="async" className={play?'motion show':'motion'} onError={()=>setBroken(true)}/><span className="motionPlaceholder" aria-hidden="true">{icon(g)}</span></button><button className="mediaButton" aria-label={'Enlarge animation: '+move.name} onClick={onZoom}>⤢ <span>Zoom</span></button><button className="playMotion" aria-pressed={play} onClick={()=>setPlay(!play)}>{play?'Hide animation':'Play animation'}</button>{play?<span className="inlineCredit">{animation.credit}</span>:null}</>:showPhoto?<><button type="button" className="previewWrap" aria-label={'Open image viewer: '+move.name} onClick={onZoom}><img src={thumb} alt="" width={512} height={512} loading="lazy" decoding="async" className="poseThumb" onError={()=>setBroken(true)}/></button><button className="mediaButton" aria-label={'Enlarge image: '+move.name} onClick={onZoom}>⤢ <span>Zoom</span></button><span className="referenceTag">{photo?.credit?.startsWith('Video still:')?"VIDEO STILL":"ILLUSTRATED FORM"}</span></>:<><CardArt id={move.id} label={g}/>{guide?.url?<button className="mediaButton" onClick={onOpen} aria-label={'Open reference video: '+move.name}>▶ <span>Demo</span></button>:null}<span className="referenceTag">{guide?.url?'VIDEO REFERENCE':guide?'FORM NOTES':move.links?.length?'REFERENCE LINK':'MOVEMENT CARD'}</span></>}
  </div>
  <div className="cardInfo"><div className="cardMeta">{move.equipment}<span>{notes&&Object.values(notes).some(Boolean)?'Notes saved':bookmarked?'In collection':''}</span></div><h3>{move.name}</h3>{stretchById.has(move.id)?<p className="stretchTarget"><span>Where you’ll feel it</span>{stretchById.get(move.id)?.area}</p>:null}{variant?<p className="cardCaution">{move.reference}</p>:null}<button className="openCard" onClick={onOpen} aria-label={'Open '+move.name}>{guide?.url?'Form & video':guide?'Form notes':'View exercise'} <span aria-hidden="true">↗</span></button></div>
 </article>
}
function Viewer({move,referenceOnly,startZoom,notes,bookmarked,required,onClose,onFavorite,onNote}:{move:Move;referenceOnly:boolean;startZoom:boolean;notes?:Notes[string];bookmarked:boolean;required:boolean;onClose:()=>void;onFavorite:()=>void;onNote:(key:keyof Notes[string],value:string)=>void}){
 const dialog=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDivElement>(null),image=useRef<HTMLImageElement>(null),points=useRef(new Map<number,[number,number]>());
 const [level,setLevel]=useState(1),[offset,setOffset]=useState<[number,number]>([0,0]),[expanded,setExpanded]=useState(startZoom),[failed,setFailed]=useState(false);
 const [curlVariant,setCurlVariant]=useState<'seated'|'lying'>('seated');
 const [showVideo,setShowVideo]=useState(false);
 const [pose,setPose]=useState<Pose>('peak');
 const guide=formGuides[move.id];
 const activeDemo=move.id==='rl-leg-curl'&&curlVariant==='lying'?guide?.alternate:guide?.url?[guide.title,guide.url]:null;
 const videoSrc=activeDemo?.[1]?youtubeEmbed(activeDemo[1]):null;
 const animation=exerciseAnimation(move.id==='rl-leg-curl'&&curlVariant==='lying'?{...move,gif_url:lyingCurl}:move);
 const photo=photoMedia[move.id];
 const mediaSrc=animation?.src??photo?.frames[pose]??null;
 function selectPose(next:Pose){setFailed(false);setLevel(1);setOffset([0,0]);setPose(next);}
 function selectCurl(clip:'seated'|'lying'){setFailed(false);setLevel(1);setOffset([0,0]);setShowVideo(false);setCurlVariant(clip);}
 useEffect(()=>{dialog.current?.showModal()},[]);
 const cap=(val:number,min:number,max:number)=>Math.min(max,Math.max(min,val));
 function shift(x:number,y:number,next=level){const w=image.current?.offsetWidth??0,h=image.current?.offsetHeight??0;const rx=Math.max(0,(w*next-(stage.current?.clientWidth??w))/2),ry=Math.max(0,(h*next-(stage.current?.clientHeight??h))/2);setOffset([cap(x,-rx,rx),cap(y,-ry,ry)])}
 function change(next:number){next=cap(next,1,4);setLevel(next);shift(offset[0],offset[1],next)}
 function pointerMove(e:PointerEvent<HTMLDivElement>){const prev=points.current.get(e.pointerId);if(!prev)return;const next:[number,number]=[e.clientX,e.clientY];const others=Array.from(points.current.entries()).filter(([id])=>id!==e.pointerId);points.current.set(e.pointerId,next);if(others.length===1){const [,p]=others[0];const before=Math.max(1,Math.hypot(p[0]-prev[0],p[1]-prev[1]));change(level*Math.hypot(p[0]-next[0],p[1]-next[1])/before)}else if(level>1){shift(offset[0]+next[0]-prev[0],offset[1]+next[1]-prev[1])}}
 const links=guide?[]:move.links??[];
 return <dialog ref={dialog} className={expanded?'viewer expanded':'viewer'} onClose={onClose} aria-labelledby="move-title"><div className="viewerHeader"><div><p className="eyebrow"><i/>{group(move.target)} / {move.equipment}</p><h2 id="move-title">{move.name}</h2>{referenceOnly?<p className="stretchTarget"><span>Where you’ll feel it</span>{stretchById.get(move.id)?.area}</p>:null}</div><button className="close" onClick={()=>dialog.current?.close()} aria-label="Close exercise">×</button></div>
 {mediaSrc?<div>{photo?<>{photo.frames.start?<div className="clipPick" role="group" aria-label="Illustrated positions"><button aria-pressed={pose==='start'} onClick={()=>selectPose('start')}>Start</button><button aria-pressed={pose==='peak'} onClick={()=>selectPose('peak')}>Finish</button></div>:null}<p className="poseCaption">{photo.caption}</p></>:null}{move.id==='rl-leg-curl'?<div className="clipPick" role="group" aria-label="Leg curl variation"><button aria-pressed={curlVariant==='seated'} onClick={()=>selectCurl('seated')}>Seated</button><button aria-pressed={curlVariant==='lying'} onClick={()=>selectCurl('lying')}>Lying</button></div>:null}<div className="stage" ref={stage} onDoubleClick={()=>change(level>1?1:2)} onPointerDown={e=>{if(points.current.size>=2||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,[e.clientX,e.clientY])}} onPointerMove={pointerMove} onPointerUp={e=>{points.current.delete(e.pointerId)}} onPointerCancel={e=>{points.current.delete(e.pointerId)}} onLostPointerCapture={e=>{points.current.delete(e.pointerId)}}>
 {!failed?<img src={mediaSrc} alt={photo?((photo.frames.start?(pose==='start'?'Start position: ':'Finish position: '):'')+photo.alt):'Animation for '+move.name} ref={image} draggable={false} onError={()=>setFailed(true)} style={{transform:'translate('+offset[0]+'px,'+offset[1]+'px) scale('+level+')'}}/>:<p>Visual couldn’t load. Try reopening the exercise.</p>}</div>
 <div className="zoomControls" aria-label="Visual zoom"><button onClick={()=>change(level-.25)} disabled={level<=1} aria-label="Zoom out">−</button><button onClick={()=>{setOffset([0,0]);setLevel(1)}} aria-label="Reset zoom">{Math.round(level*100)}%</button><button onClick={()=>change(level+.25)} disabled={level>=4} aria-label="Zoom in">+</button><button onClick={()=>setExpanded(!expanded)}>{expanded?'Exit fullscreen':'Fullscreen'}</button><span>{photo?(photo.credit??'Exercise data by RepDB'):(animation?.credit??'')}</span></div></div>:null}
 <div className="viewerBody">{guide?<section className="formPanel" aria-labelledby="form-heading"><h3 id="form-heading">{activeDemo?.[1]?'Form & video':'Form notes'}</h3>{guide.qualifier?<p className="formQualifier">{guide.qualifier}</p>:null}{activeDemo?.[1]?<div className="videoLinks"><a href={safeLink(activeDemo[1])} target="_blank" rel="noreferrer">{activeDemo[0]} ↗</a>{videoSrc?<button className="subButton" aria-expanded={showVideo} onClick={()=>setShowVideo(!showVideo)}>{showVideo?'Hide video player':'▶ Play demo here'}</button>:null}</div>:null}{showVideo&&videoSrc?<iframe className="formVideo" src={videoSrc} title={activeDemo?.[0]??'Exercise demo'} allow="encrypted-media; picture-in-picture; web-share" allowFullScreen/>:null}<ul className="formCues">{guide.cues.map(cue=><li key={cue}>{cue}</li>)}</ul><p className="formAvoid"><strong>Watch for:</strong> {guide.avoid}</p></section>:null}{move.reference&&move.id!=='rl-leg-curl'?<p>{move.reference}</p>:null}{!guide&&move.instructions?.en&&typeof move.instructions.en==='string'?<p>{move.instructions.en}</p>:null}{links.length?<div className="refLinks">{links.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='string').map(([label,url])=><a key={url} href={safeLink(url)} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>:null}
 <MuscleMap move={move} />
 {!referenceOnly?<button className="subButton" disabled={required} onClick={onFavorite}>{required?'In your collection':bookmarked?'Remove from collection':'Save to collection'}</button>:null}
 {!referenceOnly&&group(move.target)!=='Cardio'?<fieldset className="notes"><legend>Personal notes <span> / only on this device</span></legend>{(['kg','sets','reps'] as const).map(k=><label key={k}>{k}<input type="number" min="0" step={k==='kg'?'0.5':'1'} inputMode={k==='kg'?'decimal':'numeric'} value={notes?.[k]??''} onChange={e=>onNote(k,e.target.value)}/></label>)}</fieldset>:null}
 </div></dialog>
}
