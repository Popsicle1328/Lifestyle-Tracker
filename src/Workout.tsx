import {useEffect,useMemo,useState} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {format,subDays} from 'date-fns';
import {Bar,BarChart,CartesianGrid,Line,LineChart,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {Activity,ArrowRight,BookOpen,CalendarDays,ChartNoAxesCombined,Check,Dumbbell,Flame,HeartPulse,Info,Plus,Pencil,Save,Trash2,TrendingUp} from 'lucide-react';
import {db,getNutritionPrefs} from './db';
import AnatomyMap from './AnatomyMap';
import ExerciseHistoryComparison from './ExerciseHistoryComparison';
import {matchesExercise,muscleRegions,muscleTint,muscleInk,regionOf,sessionMuscles,recommendFocus,type Split} from './workoutFocus';
import type {CardioInterval,ExerciseDefinition,LoadUnit,WorkoutSession,WorkoutSet} from './models';
import {contextMessage,exerciseTrend,totalSessionKcal,treadmillKcal} from './workoutLogic';
import {exerciseVolumeHistory,muscleVolumeBreakdown,sessionsWithRecordedActivity,volumeUnitLabel} from './workoutMetrics';
import {buildSupersetRound,type EntrySpec} from './workoutEntry';
import {splitOf} from './workoutFocus';

type Pane='session'|'recommendations'|'history'|'progress'|'muscles'|'library'|'cardio';
const date=(d:Date)=>format(d,'yyyy-MM-dd');
const loadName:Record<LoadUnit,string>={kg_each:'kg / dumbbell',kg_total:'kg total',machine_level:'machine level',stack_kg:'stack kg',bodyweight:'bodyweight'};
const labelMuscle=(s:string)=>s.replaceAll('_',' ').replace(/\b\w/g,c=>c.toUpperCase());
type HistoryDraft={exerciseId:string;weight:string;reps:string;unit:LoadUnit;setKind:WorkoutSet['setKind'];dropWeight:string;dropReps:string;notes:string};
function defaultUnit(e:ExerciseDefinition|undefined):LoadUnit {
 if(!e)return 'kg_each';
 if(e.equipment.includes('machine')||e.equipment==='cable_machine')return 'machine_level';
 if(e.equipment.includes('dumbbell'))return 'kg_each';
 if(e.equipment==='bodyweight'||e.equipment==='pull_up_bar')return 'bodyweight';
 return 'kg_total';
}
export default function WorkoutTracker({notify}:{notify:(message:string)=>void}){
 const [pane,setPane]=useState<Pane>('session');
 const [workoutDay,setWorkoutDay]=useState(date(new Date()));
 const [logError,setLogError]=useState<{field:string;message:string}|null>(null);
 const [saving,setSaving]=useState(false);
 const [savedMessage,setSavedMessage]=useState<string|null>(null);
 const storedSessions=useLiveQuery(()=>db.workoutSessions.orderBy('date').reverse().toArray(),[],[]);
 const rawSessions=useMemo(()=> (storedSessions??[]).filter((s):s is WorkoutSession=>!!s&&typeof s.id==='string'&&typeof s.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s.date)&&typeof s.startedAt==='string'),[storedSessions]);
 // Older or partially restored records can be missing optional fields. Normalise only
 // the in-memory view; NEVER mutate or delete the user's stored history here.
 const storedSets=useLiveQuery(()=>db.workoutSets.toArray(),[],[]);
 const sets=useMemo(()=> (storedSets??[])
  .filter((s):s is WorkoutSet=>!!s&&typeof s.id==='string'&&typeof s.sessionId==='string'&&typeof s.exerciseId==='string')
  .map(s=>({...s,dropStages:Array.isArray(s.dropStages)?s.dropStages.filter(d=>d&&typeof d.weight==='number'&&typeof d.reps==='number'&&typeof d.unit==='string'):[],completedAt:typeof s.completedAt==='string'?s.completedAt:'',notes:typeof s.notes==='string'?s.notes:''})),[storedSets]);
 const storedCardio=useLiveQuery(()=>db.cardioIntervals.toArray(),[],[]);
 const cardio=useMemo(()=> (storedCardio??[]).filter((c):c is CardioInterval=>!!c&&typeof c.id==='string'&&typeof c.sessionId==='string'),[storedCardio]);
 const sessions=useMemo(()=>sessionsWithRecordedActivity(rawSessions,sets,cardio),[rawSessions,sets,cardio]);
 const storedExercises=useLiveQuery(()=>db.exercises.toArray(),[],[]);
 const exercises=useMemo(()=> (storedExercises??[])
  .filter((e):e is ExerciseDefinition=>!!e&&typeof e.id==='string')
  .map(e=>({...e,name:typeof e.name==='string'?e.name:e.id,category:typeof e.category==='string'?e.category:'strength',equipment:typeof e.equipment==='string'?e.equipment:'other',primaryMuscles:Array.isArray(e.primaryMuscles)?e.primaryMuscles.filter((m):m is string=>typeof m==='string'):[],secondaryMuscles:Array.isArray(e.secondaryMuscles)?e.secondaryMuscles.filter((m):m is string=>typeof m==='string'):[]})),[storedExercises]);

 const [selectedExercise,setSelectedExercise]=useState('flat_dumbbell_bench_press');
 const [logExercise,setLogExercise]=useState('flat_dumbbell_bench_press');
 const exercise=exercises.find(e=>e.id===logExercise);
 const [loadUnit,setLoadUnit]=useState<LoadUnit|''>('');const [weight,setWeight]=useState('5');const [reps,setReps]=useState('10');
 const [setKind,setSetKind]=useState<'working'|'warmup'|'dropset'>('working');
 const [dropWeight,setDropWeight]=useState('2.5');const [dropReps,setDropReps]=useState('5');
 const [effort,setEffort]=useState<'normal'|'near_failure'|'failure'>('normal');
 const [supersetWith,setSupersetWith]=useState('');const [editingSetId,setEditingSetId]=useState<string|null>(null);
 const supersetPartner=exercises.find(e=>e.id===supersetWith);
 const [supersetWeight,setSupersetWeight]=useState('5');const [supersetReps,setSupersetReps]=useState('10');const [supersetUnit,setSupersetUnit]=useState<LoadUnit|''>('');
 const [historyDraft,setHistoryDraft]=useState<HistoryDraft|null>(null);const [historyEditingId,setHistoryEditingId]=useState<string|null>(null);

 const [speed,setSpeed]=useState('4.2');const [incline,setIncline]=useState('8');const [minutes,setMinutes]=useState('15');
 const [cardioFilterDate,setCardioFilterDate]=useState(date(new Date()));const [editingCardioId,setEditingCardioId]=useState<string|null>(null);
 const [historyId,setHistoryId]=useState('');const [muscle,setMuscle]=useState('chest');
 const [search,setSearch]=useState('');const [showExerciseEditor,setShowExerciseEditor]=useState(false);const [newName,setNewName]=useState('');
 const [editExerciseId,setEditExerciseId]=useState<string|null>(null);const [newCategory,setNewCategory]=useState('strength');const [newEquipment,setNewEquipment]=useState('dumbbell');
 const [newSplit,setNewSplit]=useState('auto');const [primaryRegions,setPrimaryRegions]=useState<string[]>([]);const [secondaryRegions,setSecondaryRegions]=useState<string[]>([]);
  const [filterRegion,setFilterRegion]=useState('all');const [filterSplit,setFilterSplit]=useState<Split>('all');
  const goals=useLiveQuery(()=>getNutritionPrefs(),[],undefined);
 const recentSessions=sessions.filter(s=>s.status==='completed'&&s.date>=date(subDays(new Date(),29)));
 const uniqueDays=new Set(recentSessions.map(s=>s.date)).size;
 const recentSets=sets.filter(s=>recentSessions.some(t=>t.id===s.sessionId)&&s.setKind!=='warmup');
 const latest=sessionOrDefault();
 function sessionOrDefault(){return sessions.find(s=>s.status==='completed');}
 function editSet(s:WorkoutSet){setEditingSetId(s.id);setLogExercise(s.exerciseId);setLoadUnit(s.unit);setWeight(String(s.weight??0));setReps(String(s.reps));setSetKind(s.setKind);setEffort(s.effort??'normal');setDropWeight(String(s.dropStages[0]?.weight??0));setDropReps(String(s.dropStages[0]?.reps??5));setSupersetWith('');notify('Editing set #'+s.sequence+' — manual correction will hide its timestamp and rest interval');}
 const exerciseSets=sets.filter(s=>s.exerciseId===logExercise&&sessions.some(t=>t.id===s.sessionId&&t.date===workoutDay&&!t.isDemo)).sort((a,b)=>a.sequence-b.sequence||a.completedAt.localeCompare(b.completedAt));
 const chosen=historyId?sessions.find(s=>s.id===historyId):latest;
 const chosenSets=chosen?sets.filter(s=>s.sessionId===chosen.id):[];
 const byExerciseId=new Map(exercises.map(e=>[e.id,e]));
 const sessionById=new Map(sessions.map(s=>[s.id,s]));
 const cardioForFilterDate=cardio.filter(c=>sessionById.get(c.sessionId)?.date===cardioFilterDate).sort((a,b)=>b.startedAt.localeCompare(a.startedAt));
 const exerciseOptions=exercises.filter(e=>matchesExercise(e,filterRegion,filterSplit));
  const filteredExercises=exerciseOptions.filter(e=>e.name.toLowerCase().includes(search.toLowerCase())||e.category.toLowerCase().includes(search.toLowerCase()));
  useEffect(()=>{if(exerciseOptions.length){if(!exerciseOptions.some(e=>e.id===logExercise)){setLogExercise(exerciseOptions[0].id);setLoadUnit('');}if(!exerciseOptions.some(e=>e.id===selectedExercise))setSelectedExercise(exerciseOptions[0].id);}},[exercises,filterRegion,filterSplit]);
  useEffect(()=>{setCardioFilterDate(workoutDay);},[workoutDay]);
 const selectedTrend=exerciseTrend(sets,sessions,selectedExercise);
 const selectedUnit=selectedTrend.at(-1)?.unit;
 const trends=selectedTrend.filter(s=>s.unit===selectedUnit);
 const volumePoints=exerciseVolumeHistory(sets,sessions,selectedExercise);
 const volumeUnit=volumePoints.at(-1)?.unit;
 const volumeTrend=volumePoints.filter(s=>s.unit===volumeUnit);
 const allExerciseSets=sets.filter(s=>s.exerciseId===selectedExercise&&s.setKind==='working');
  const plateauCandidate=trends.length>=3&&volumeTrend.length>=3&&trends.slice(-3).every(t=>t.unit===trends.at(-1)?.unit&&t.weight===trends.at(-1)?.weight&&Math.abs(t.reps-(trends.at(-1)?.reps??0))<=1)&&volumeTrend.slice(-3).every(t=>Math.abs(t.volume-(volumeTrend.at(-1)?.volume??0))<=Math.max(1,(volumeTrend.at(-1)?.volume??0)*0.05));
 const currentSessionByExercise=sessions.filter(s=>s.status==='completed'&&sets.some(x=>x.sessionId===s.id&&x.exerciseId===selectedExercise));
 const recentExerciseSession=currentSessionByExercise[0];const priorExerciseSession=currentSessionByExercise[1];
 const context=recentExerciseSession?contextMessage(sets.filter(s=>s.sessionId===recentExerciseSession.id&&s.exerciseId===selectedExercise),sets.filter(s=>s.sessionId===priorExerciseSession?.id&&s.exerciseId===selectedExercise),sets.filter(s=>s.sessionId===recentExerciseSession.id),sets.filter(s=>s.sessionId===priorExerciseSession?.id)): 'Start recording sets to explore changes';
 const groups=useMemo(()=>muscleRegions.map(r=>{
  const primary=new Set<string>();const secondary=new Set<string>();
  const realSessions=sessions.filter(s=>s.status==='completed'&&s.date>=date(subDays(new Date(),29)));
  const selectedSessionIds=new Set(realSessions.map(s=>s.id));
  for(const set of sets){if(!selectedSessionIds.has(set.sessionId)||set.setKind==='warmup')continue;
   const e=byExerciseId.get(set.exerciseId);const sd=sessions.find(s=>s.id===set.sessionId)?.date;if(!e||!sd)continue;
   if(r.muscles.some(m=>e.primaryMuscles.includes(m)))primary.add(sd);
   else if(r.muscles.some(m=>e.secondaryMuscles.includes(m)))secondary.add(sd);
  }
  return {...r,primary:primary.size,secondary:[...secondary].filter(x=>!primary.has(x)).length};
 }),[sessions,sets,exercises]);
 const muscleSelected=groups.find(g=>g.id===muscle)??groups[0];
 const muscleColour=(id:string)=>{const n=groups.find(x=>x.id===id)?.primary??0;return n===0?'#dce6ef':n===1?'#a7d7fa':n===2?'#6ac9c0':n>=3?'#18af87':'#dce6ef'};
  const focus=useMemo(()=>recommendFocus(sessions,sets,exercises),[sessions,sets,exercises]);
  const rankedGroups=useMemo(()=>groups.map(g=>{const used=new Set<string>();for(const set of sets){if(set.setKind==='warmup')continue;const ses=sessions.find(s=>s.id===set.sessionId);const e=byExerciseId.get(set.exerciseId);if(ses?.status==='completed'&&e&&g.muscles.some(m=>e.primaryMuscles.includes(m)))used.add(ses.date)}const latest=[...used].sort().at(-1);return {...g,lastDay:latest||null,daysAgo:latest?Math.max(0,Math.round((Date.parse(date(new Date())+'T00:00:00')-Date.parse(latest+'T00:00:00'))/86400000)):null}}).sort((a,b)=>(b.daysAgo??999)-(a.daysAgo??999)),[groups,sets,sessions,exercises]);
  const muscleHistory=sessions.filter(s=>s.status==='completed'&&sets.some(t=>t.sessionId===s.id&&t.setKind!=='warmup'&&regionOf(byExerciseId.get(t.exerciseId)??{id:'',name:'',category:'',equipment:'',primaryMuscles:[],secondaryMuscles:[]}).includes(muscle))).slice(0,3);
  const muscleAvailable=exercises.filter(e=>regionOf(e).includes(muscle)).sort((a,b)=>a.name.localeCompare(b.name));
  const muscleVolumeRows=muscleVolumeBreakdown(sets,sessions,exercises,muscleSelected.muscles);
  const filterControls=<div className="workout-filter-bar"><div><label>Training split<select value={filterSplit} onChange={e=>setFilterSplit(e.target.value as Split)}><option value="all">All splits</option><option value="push">Push</option><option value="pull">Pull</option><option value="legs">Legs</option></select></label><label>Muscle group<select value={filterRegion} onChange={e=>setFilterRegion(e.target.value)}><option value="all">All muscles</option>{muscleRegions.map(r=><option key={r.id} value={r.id}>{r.label}</option>)}</select></label></div><small>{exerciseOptions.length} matching exercise{exerciseOptions.length===1?'':'s'}</small></div>;
 function fieldError(field:string,message:string){
  setLogError({field,message});setSavedMessage(null);
  requestAnimationFrame(()=>{const node=document.getElementById(`workout-${field}`);node?.focus();node?.scrollIntoView({behavior:'smooth',block:'center'});});
 }
 async function ensureDaySession(day:string):Promise<WorkoutSession>{
  const existing=await db.workoutSessions.where('date').equals(day).filter(s=>s.status==='completed'&&!s.isDemo).first();
  if(existing)return existing;
  const now=new Date().toISOString();
  const record:WorkoutSession={id:crypto.randomUUID(),date:day,startedAt:now,endedAt:now,status:'completed',pauses:[],bodyWeightKg:goals?.bodyWeightKg??null,notes:'Date-based workout log; no active timer.',createdAt:now,updatedAt:now,isDemo:false};
  await db.workoutSessions.add(record);return record;
 }
 async function logSet(){
  if(saving)return;
  if(!logExercise)return fieldError('exercise','Choose an exercise. Nothing was saved.');
  if(!loadUnit)return fieldError('unit','Choose a weight unit. Your set has NOT been saved.');
  if(loadUnit!=='bodyweight'&&(weight.trim()===''||!Number.isFinite(Number(weight))||Number(weight)<0))return fieldError('weight','Enter a valid load. Your set has NOT been saved.');
  if(reps.trim()===''||!Number.isInteger(Number(reps))||Number(reps)<1||Number(reps)>500)return fieldError('reps','Enter repetitions between 1 and 500. Your set has NOT been saved.');
  if(setKind==='dropset'&&(dropWeight.trim()===''||!Number.isFinite(Number(dropWeight))||Number(dropWeight)<0))return fieldError('dropWeight','Enter the reduced drop-set load. Your set has NOT been saved.');
  if(setKind==='dropset'&&(dropReps.trim()===''||!Number.isInteger(Number(dropReps))||Number(dropReps)<1))return fieldError('dropReps','Enter the drop-set repetitions. Your set has NOT been saved.');
  if(supersetWith&&!editingSetId){
   if(!supersetUnit)return fieldError('supersetUnit','Choose the second exercise unit. Neither set was saved.');
   if(supersetUnit!=='bodyweight'&&(supersetWeight.trim()===''||!Number.isFinite(Number(supersetWeight))||Number(supersetWeight)<0))return fieldError('supersetWeight','Enter the second exercise load. Neither set was saved.');
   if(supersetReps.trim()===''||!Number.isInteger(Number(supersetReps))||Number(supersetReps)<1||Number(supersetReps)>500)return fieldError('supersetReps','Enter the second exercise reps. Neither set was saved.');
  }
  setLogError(null);setSavedMessage(null);setSaving(true);
  try{
   const now=new Date().toISOString();
   const existing=editingSetId?await db.workoutSets.get(editingSetId):undefined;
   const daySession=existing?await db.workoutSessions.get(existing.sessionId):await ensureDaySession(workoutDay);
   if(!daySession)throw new Error('Workout date could not be found.');
   const nextSequence=async (exerciseId:string)=>Math.max(0,...(await db.workoutSets.where('sessionId').equals(daySession.id).toArray()).filter(s=>s.exerciseId===exerciseId).map(s=>s.sequence))+1;
   const entry:EntrySpec={exerciseId:logExercise,sequence:existing?.sequence??await nextSequence(logExercise),weight:loadUnit==='bodyweight'?null:Number(weight),reps:Number(reps),unit:loadUnit,setKind,effort,dropStages:setKind==='dropset'?[{weight:Number(dropWeight),reps:Number(dropReps),unit:loadUnit,at:now}]:[]};
   if(existing){await db.workoutSets.put({...existing,...entry,timestampSource:'manual'});setEditingSetId(null);setSavedMessage('Set corrected successfully.');notify('Set corrected. Your workout date and volume are updated.');return;}
   if(supersetWith){
    const partner:EntrySpec={exerciseId:supersetWith,sequence:await nextSequence(supersetWith),weight:supersetUnit==='bodyweight'?null:Number(supersetWeight),reps:Number(supersetReps),unit:supersetUnit as LoadUnit,setKind:'working',effort:'normal',dropStages:[]};
    const pair=buildSupersetRound(daySession.id,entry,partner,now,()=>crypto.randomUUID()).map(s=>({...s,timestampSource:'manual' as const}));
    await db.transaction('rw',db.workoutSets,async()=>db.workoutSets.bulkAdd(pair));
    setSavedMessage('Both superset exercises saved for '+workoutDay+'.');notify('Both exercises saved for '+workoutDay+'.');return;
   }
   const record:WorkoutSet={id:crypto.randomUUID(),sessionId:daySession.id,exerciseId:logExercise,sequence:entry.sequence,weight:entry.weight,reps:entry.reps,unit:entry.unit,completedAt:now,startedAt:null,setKind:entry.setKind,dropStages:entry.dropStages,supersetGroupId:null,effort,notes:'',isDemo:false,timestampSource:'manual'};
   await db.workoutSets.add(record);setSavedMessage('Set saved for '+workoutDay+'.');notify('Set saved for '+workoutDay+'.');
  }catch(error){notify(error instanceof Error?error.message:'Could not save the set');}
  finally{setSaving(false);}
 }
 async function openHistoryEditor(record?:WorkoutSet){
  if(record){setHistoryEditingId(record.id);setHistoryDraft({exerciseId:record.exerciseId,weight:String(record.weight??0),reps:String(record.reps),unit:record.unit,setKind:record.setKind,dropWeight:String(record.dropStages[0]?.weight??0),dropReps:String(record.dropStages[0]?.reps??5),notes:record.notes});}
  else {const id=exercises[0]?.id??'';setHistoryEditingId(null);setHistoryDraft({exerciseId:id,weight:'5',reps:'10',unit:defaultUnit(exercises.find(e=>e.id===id)),setKind:'working',dropWeight:'2.5',dropReps:'5',notes:''});}
 }
 async function saveHistorySet(){
  if(!chosen||!historyDraft)return;
  const d=historyDraft;const reps=Number(d.reps),weight=d.unit==='bodyweight'?null:Number(d.weight);
  if(!d.exerciseId||!Number.isInteger(reps)||reps<1||reps>500||d.unit!=='bodyweight'&&(!Number.isFinite(weight)||weight===null||weight<0))return notify('Check exercise, load and reps');
  const existing=historyEditingId?await db.workoutSets.get(historyEditingId):undefined;
  const now=new Date().toISOString();const dropWeight=Number(d.dropWeight),dropReps=Number(d.dropReps);
  if(d.setKind==='dropset'&&(!Number.isFinite(dropWeight)||dropWeight<0||!Number.isInteger(dropReps)||dropReps<1))return notify('Check the drop-set fields');
  const sequence=existing?.sequence??Math.max(0,...sets.filter(s=>s.sessionId===chosen.id&&s.exerciseId===d.exerciseId).map(s=>s.sequence))+1;
  const record:WorkoutSet={id:existing?.id??crypto.randomUUID(),sessionId:chosen.id,exerciseId:d.exerciseId,sequence,weight,reps,unit:d.unit,completedAt:existing?.completedAt??chosen.endedAt??chosen.startedAt,startedAt:null,setKind:d.setKind,dropStages:d.setKind==='dropset'?[{weight:dropWeight,reps:dropReps,unit:d.unit,at:now}]:[],supersetGroupId:existing?.supersetGroupId??null,effort:existing?.effort??null,notes:d.notes,isDemo:existing?.isDemo??false,timestampSource:'manual'};
  await db.workoutSets.put(record);setHistoryDraft(null);setHistoryEditingId(null);notify(existing?'Historical set corrected; no timestamp or rest shown.':'Missing set added to history as a manual entry.');
 }
 function beginExerciseEdit(e?:ExerciseDefinition){
  if(e)setShowExerciseEditor(true);
  setEditExerciseId(e?.id??null);setNewName(e?.name??'');setNewCategory(e?.category??'strength');setNewEquipment(e?.equipment??'dumbbell');setNewSplit(e?.splitOverride??'auto');
  setPrimaryRegions(e?regionOf(e):[]);
  setSecondaryRegions(e?muscleRegions.filter(r=>r.muscles.some(m=>e.secondaryMuscles.includes(m))).map(r=>r.id):[]);
 }
 const toggleRegion=(id:string,role:'primary'|'secondary')=>{
  if(role==='primary'){setPrimaryRegions(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);setSecondaryRegions(v=>v.filter(x=>x!==id));}
  else {setSecondaryRegions(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id]);setPrimaryRegions(v=>v.filter(x=>x!==id));}
 };
 async function addTreadmill(){
  const dur=Number(minutes),sp=Number(speed),inc=Number(incline);
  if(!Number.isFinite(dur)||dur<=0||dur>360||!Number.isFinite(sp)||sp<=0||sp>15||!Number.isFinite(inc)||inc<0||inc>40)return notify('Check treadmill duration, speed and incline');
  const daySession=await ensureDaySession(workoutDay);const loggedAt=new Date().toISOString();
  const cardioRecord={sessionId:daySession.id,kind:'incline_treadmill' as const,startedAt:loggedAt,endedAt:loggedAt,durationMinutes:dur,speedKmh:sp,inclinePercent:inc,bodyWeightKg:daySession.bodyWeightKg,isDemo:false};
  if(editingCardioId){
   const current=cardio.find(c=>c.id===editingCardioId);
   if(current)await db.cardioIntervals.put({...current,...cardioRecord,id:editingCardioId});
   notify('Cardio updated for '+workoutDay);
   setEditingCardioId(null);
  }else{
   await db.cardioIntervals.add({id:crypto.randomUUID(),...cardioRecord});
   notify('Treadmill activity saved for '+workoutDay);
  }
  setCardioFilterDate(workoutDay);
  setSpeed('4.2');setIncline('8');setMinutes('15');
 }
 function startCardioEdit(entry:CardioInterval){
  const sessionDate=sessionById.get(entry.sessionId)?.date ?? workoutDay;
  setEditingCardioId(entry.id);
  setWorkoutDay(sessionDate);
  setCardioFilterDate(sessionDate);
  setSpeed(String(entry.speedKmh));
  setIncline(String(entry.inclinePercent));
  setMinutes(String(entry.durationMinutes));
  setPane('cardio');
  notify('Editing cardio entry for '+sessionDate);
 }
 function cancelCardioEdit(){setEditingCardioId(null);setSpeed('4.2');setIncline('8');setMinutes('15');}
 async function deleteSession(s:WorkoutSession){if(!confirm(`Delete workout ${s.date} and all its sets?`))return;await db.transaction('rw',db.workoutSessions,db.workoutSets,db.cardioIntervals,async()=>{await db.workoutSets.where('sessionId').equals(s.id).delete();await db.cardioIntervals.where('sessionId').equals(s.id).delete();await db.workoutSessions.delete(s.id)});notify('Workout deleted');setHistoryId('')}
 async function addExercise(){
 if(newName.trim().length<3||!newCategory.trim())return notify('Enter an exercise name and category');
 if(primaryRegions.length===0)return notify('Choose at least one primary muscle group');
 const duplicate=exercises.find(e=>e.name.toLowerCase()===newName.trim().toLowerCase()&&e.id!==editExerciseId);
 if(duplicate)return notify('An exercise with this name already exists');
 const prior=editExerciseId?exercises.find(e=>e.id===editExerciseId):undefined;
 const representative=(id:string)=>muscleRegions.find(r=>r.id===id)?.muscles[0];
 const now:ExerciseDefinition={...prior,id:prior?.id??'custom-'+crypto.randomUUID(),name:newName.trim(),category:newCategory.trim(),equipment:newEquipment.trim()||'user defined',primaryMuscles:primaryRegions.map(representative).filter((v):v is NonNullable<typeof v>=>!!v),secondaryMuscles:secondaryRegions.map(representative).filter((v):v is NonNullable<typeof v>=>!!v),reviewStatus:prior?.reviewStatus??'user_defined',isCustom:prior?.isCustom??true,splitOverride:newSplit==='auto'?undefined:newSplit as ExerciseDefinition['splitOverride']};
 await db.exercises.put(now);beginExerciseEdit();setShowExerciseEditor(false);setFilterRegion('all');setFilterSplit('all');notify(prior?'Exercise and muscle mapping updated':'Exercise added with muscle categories and split');
}
 return <div className="workout-page">
  <section className="page-heading section-hero workout-hero daymark-module-hero" aria-label="Workout tracker introduction">
   <div className="section-hero-copy daymark-module-hero-copy">
    <span className="daymark-module-kicker">MOVE WITH PURPOSE</span>
    <h1>Workout<br/><em>tracker.</em></h1>
    <p>Log your sets, cardio and training progress. Build consistency over time.</p>
    <div className="daymark-module-actions">
     <button type="button" className="daymark-module-button primary" onClick={()=>setPane('session')}><Dumbbell size={16}/> Log a set</button>
     <button type="button" className="daymark-module-button secondary" onClick={()=>setPane('history')}><CalendarDays size={16}/> View history</button>
    </div>
   </div>
   <div className="daymark-module-art" aria-hidden="true"><span className="daymark-module-orbit outer"/><span className="daymark-module-orbit inner"/><Dumbbell className="daymark-module-glyph" size={84} strokeWidth={1.55}/><span className="daymark-module-spark">✦</span></div>
  </section>
  <div className="workout-top-stats"><div className="workout-mini-stat"><CalendarDays size={20}/><strong>{uniqueDays}</strong><span>Training days · last 30</span></div><div className="workout-mini-stat"><Dumbbell size={20}/><strong>{recentSets.length}</strong><span>Recorded sets · last 30</span></div><div className="workout-mini-stat"><Dumbbell size={20}/><strong>{recentSessions.length}</strong><span>Completed sessions</span></div><div className="workout-mini-stat"><Flame size={20}/><strong>{latest?`${totalSessionKcal(latest,cardio.filter(c=>c.sessionId===latest.id),sets,exercises)??'—'}`:'—'}</strong><span>Latest session kcal · estimated</span></div></div>
  <div className="workout-tabs">{([['session','Log sets',<Plus size={15}/>],['recommendations','Recommendations',<TrendingUp size={15}/>],['history','History',<CalendarDays size={15}/>],['progress','Progress',<TrendingUp size={15}/>],['muscles','Muscle map',<Activity size={15}/>],['library','Exercises',<BookOpen size={15}/>],['cardio','Cardio',<HeartPulse size={15}/>]] as [Pane,string,React.ReactNode][]).map(([id,label,icon])=><button key={id} onClick={()=>setPane(id)} className={pane===id?'selected':''}>{icon}{label}</button>)}</div>
   {['progress','library'].includes(pane)&&filterControls}
   {pane==='recommendations'&&<section className="panel focus-panel"><div className="section-head"><div><div className="eyebrow">PERSONALISED TRAINING IDEAS</div><h3>{focus.title}</h3><p>{focus.reason}</p></div><span className="rest-chip">Optional recommendation</span></div>
    <div className="focus-layout"><div><strong className="focus-subtitle">Suggested exercises</strong><div className="focus-exercises">{[...focus.exercises,...focus.coreExercises].map(e=><button key={e.id} onClick={()=>{setFilterRegion('all');setFilterSplit('all');setLogExercise(e.id);setEditingSetId(null);setPane('session');}}><Dumbbell size={15}/><span>{e.name}</span><ArrowRight size={14}/></button>)}<div className="focus-extra"><HeartPulse size={16}/>{focus.optionalCardio}</div></div></div>
    <div><strong className="focus-subtitle">Muscles ranked by time since trained</strong><div className="focus-muscle-rank">{rankedGroups.map(g=><button onClick={()=>{setMuscle(g.id);setPane('muscles')}} key={g.id}><span className="focus-circle" style={{background:muscleTint[g.id],color:muscleInk[g.id]}}>{g.label.slice(0,1)}</span><span>{g.label}</span><b>{g.daysAgo===null?'No record':`${g.daysAgo}d ago`}</b></button>)}</div></div></div>
    <p className="micro-text">This is a rotation and recency heuristic, not a medical recovery assessment. Long breaks restart one familiar split instead of prescribing every muscle group.</p></section>}
  {pane==='session'&&<div className="workout-log-only">
   <div className="workout-log-date"><label className="workout-input">Training date<input type="date" value={workoutDay} onChange={e=>setWorkoutDay(e.target.value)}/></label><p>Sets and cardio automatically count as a workout day. No timer, start, pause or stop required.</p></div>
   {filterControls}
  <section className="panel workout-log-panel">
   <div className="section-head"><div><div className="eyebrow">QUICK LOG</div><h3>{editingSetId?'Correct logged set':'Add a set'}</h3><p>Each exercise has its own load and reps, including in a superset.</p></div><Dumbbell size={21}/></div>
   <label className="workout-input">Exercise<select id="workout-exercise" value={logExercise} onChange={e=>{setLogExercise(e.target.value);setEditingSetId(null);setLoadUnit('');setSupersetWith('');setLogError(null)}}>{exerciseOptions.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
   {exercise&&<p className="micro-text">Primary: {exercise.primaryMuscles.map(labelMuscle).join(', ')}</p>}
   <div className="workout-three"><label className={'workout-input '+(logError?.field==='weight'?'workout-invalid':'')}>Load<input id="workout-weight" aria-invalid={logError?.field==='weight'} type="number" disabled={loadUnit==='bodyweight'} min="0" step="0.5" value={weight} onChange={e=>setWeight(e.target.value)}/></label><label className={'workout-input '+(logError?.field==='unit'?'workout-invalid':'')}>Unit<select id="workout-unit" aria-invalid={logError?.field==='unit'} value={loadUnit} onChange={e=>setLoadUnit(e.target.value as LoadUnit)}><option value="">Choose unit</option>{Object.entries(loadName).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className={'workout-input '+(logError?.field==='reps'?'workout-invalid':'')}>Reps<input id="workout-reps" aria-invalid={logError?.field==='reps'} type="number" min="1" value={reps} onChange={e=>setReps(e.target.value)}/></label></div>
   <div className="workout-three"><label className="workout-input">Set type<select value={setKind} onChange={e=>setSetKind(e.target.value as typeof setKind)}><option value="working">Working set</option><option value="warmup">Warm-up</option><option value="dropset">Drop set</option></select></label><label className="workout-input">Effort<select value={effort} onChange={e=>setEffort(e.target.value as typeof effort)}><option value="normal">Normal</option><option value="near_failure">Near failure</option><option value="failure">To failure</option></select></label>
    {!editingSetId&&<label className="workout-input">Superset with<select value={supersetWith} onChange={e=>{const id=e.target.value;setSupersetWith(id);setSupersetUnit(id?defaultUnit(exercises.find(x=>x.id===id)):'')}}><option value="">No superset</option>{exercises.filter(e=>e.id!==logExercise&&e.category!=='cardio').map(e=><option value={e.id} key={e.id}>{e.name}</option>)}</select></label>}
   </div>
   {setKind==='dropset'&&<div className="drop-stage"><strong>Drop stage</strong><div className="workout-three"><label className={'workout-input '+(logError?.field==='dropWeight'?'workout-invalid':'')}>Reduced load<input id="workout-dropWeight" aria-invalid={logError?.field==='dropWeight'} type="number" min="0" step="0.5" value={dropWeight} onChange={e=>setDropWeight(e.target.value)}/></label><label className={'workout-input '+(logError?.field==='dropReps'?'workout-invalid':'')}>Additional reps<input id="workout-dropReps" aria-invalid={logError?.field==='dropReps'} type="number" min="1" value={dropReps} onChange={e=>setDropReps(e.target.value)}/></label></div></div>}
   {supersetPartner&&!editingSetId&&<div className="superset-partner-card"><div className="superset-partner-heading"><div><span className="eyebrow">SECOND EXERCISE</span><h4>{supersetPartner.name}</h4></div><span className="rest-chip">Same superset round</span></div><div className="workout-three"><label className={'workout-input '+(logError?.field==='supersetWeight'?'workout-invalid':'')}>Second load<input id="workout-supersetWeight" aria-invalid={logError?.field==='supersetWeight'} type="number" min="0" step="0.5" disabled={supersetUnit==='bodyweight'} value={supersetWeight} onChange={e=>setSupersetWeight(e.target.value)}/></label><label className={'workout-input '+(logError?.field==='supersetUnit'?'workout-invalid':'')}>Second unit<select id="workout-supersetUnit" aria-invalid={logError?.field==='supersetUnit'} value={supersetUnit} onChange={e=>setSupersetUnit(e.target.value as LoadUnit)}><option value="">Choose unit</option>{Object.entries(loadName).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label><label className={'workout-input '+(logError?.field==='supersetReps'?'workout-invalid':'')}>Second reps<input id="workout-supersetReps" aria-invalid={logError?.field==='supersetReps'} type="number" min="1" value={supersetReps} onChange={e=>setSupersetReps(e.target.value)}/></label></div><p className="micro-text">Saving records both exercises atomically, with their own weights and repetitions. No set times are required.</p></div>}
   {savedMessage&&!logError&&<div className="workout-save-success" role="status"><Check size={17}/>{savedMessage}</div>}
   {logError&&<div className="workout-validation-error" role="alert"><Info size={19}/><strong>Not saved:</strong> {logError.message}</div>}
   <button className="action-primary full" disabled={saving} onClick={()=>void logSet()}><Check size={16}/> {saving?'Saving…':editingSetId?'Save corrected set':supersetPartner?'Save both superset exercises':'Save set'}</button>
   {editingSetId&&<button className="action-outline" onClick={()=>setEditingSetId(null)}>Cancel correction</button>}
   <p className="micro-text">Only weight, reps, training date and exercise context are tracked; no time or rest interval is required.</p>
   {exerciseSets.length>0&&<div className="set-list">{exerciseSets.map(s=><div key={s.id} className="set-row"><b>#{s.sequence}</b><span>{s.unit==='bodyweight'?'BW':`${s.weight} ${loadName[s.unit]}`} × {s.reps}{s.dropStages.map(x=>` → ${x.weight} × ${x.reps}`).join('')}</span><small>{s.setKind==='warmup'?'Warm-up':s.supersetGroupId?'Superset':'Working'}</small><button aria-label="Edit set" title="Edit set" onClick={()=>editSet(s)}><Pencil size={14}/></button><button aria-label="Delete set" title="Delete set" onClick={()=>{if(window.confirm('Delete this set?'))void db.workoutSets.delete(s.id)}}><Trash2 size={14}/></button></div>)}</div>}

  </section></div>}
  {pane==='session'&&<ExerciseHistoryComparison selected={exercise} exercises={exercises} sessions={sessions} sets={sets} onSelectExercise={id=>{setFilterRegion('all');setFilterSplit('all');setLogExercise(id);setEditingSetId(null);setSupersetWith('');setLoadUnit('');}}/>}
  {pane==='cardio'&&<section className="panel"><div className="section-head"><div><div className="eyebrow">INCLINE TREADMILL</div><h3>Log incline walking</h3><p>No workout timer required. Calories use your body weight, speed, gradient and entered duration.</p></div><HeartPulse size={22}/></div>
   <label className="workout-input">Training date<input type="date" value={workoutDay} onChange={e=>setWorkoutDay(e.target.value)}/></label>
   <div className="workout-three"><label className="workout-input">Speed (km/h)<input type="number" value={speed} min="0.1" step="0.1" onChange={e=>setSpeed(e.target.value)}/></label><label className="workout-input">Incline (%)<input type="number" value={incline} min="0" step="0.5" onChange={e=>setIncline(e.target.value)}/></label><label className="workout-input">Duration (min)<input type="number" value={minutes} min="1" onChange={e=>setMinutes(e.target.value)}/></label></div>
   <div className="cardio-estimate"><Flame size={22}/><div><strong>{treadmillKcal(goals?.bodyWeightKg??null,Number(speed),Number(incline),Number(minutes))??'—'} kcal</strong><small>Approximate gross treadmill energy, not a wearable measurement.</small></div></div>
   <div className="session-buttons"><button className="action-primary" onClick={()=>void addTreadmill()}><Plus size={16}/>{editingCardioId?'Save cardio changes':`Save cardio for ${workoutDay}`}</button>{editingCardioId&&<button className="action-outline" onClick={cancelCardioEdit}>Cancel edit</button>}</div>
   <div className="cardio-log-head"><label className="workout-input" style={{marginTop:0}}>Show cardio for date<input type="date" value={cardioFilterDate} onChange={e=>setCardioFilterDate(e.target.value)}/></label><span className="rest-chip">{cardioForFilterDate.length} entr{cardioForFilterDate.length===1?'y':'ies'}</span></div>
   <div className="set-list">{cardioForFilterDate.length?cardioForFilterDate.map(c=><div key={c.id} className="set-row"><HeartPulse size={15}/><span>{sessionById.get(c.sessionId)?.date??'—'} · {c.durationMinutes} min · {c.speedKmh} km/h · {c.inclinePercent}%</span><span className="rest-chip">~{treadmillKcal(c.bodyWeightKg??goals?.bodyWeightKg??null,c.speedKmh,c.inclinePercent,c.durationMinutes)??'—'} kcal</span><button aria-label="Edit cardio" title="Edit cardio" onClick={()=>startCardioEdit(c)}><Pencil size={14}/></button><button aria-label="Delete cardio" onClick={()=>{if(confirm('Delete this cardio record?'))void db.cardioIntervals.delete(c.id)}}><Trash2 size={14}/></button></div>):<p className="empty-small">No cardio logged for this date.</p>}</div>
  </section>}
  {pane==='history'&&<div className="workout-columns">
   <section className="panel"><div className="section-head"><div><div className="eyebrow">YOUR TIMELINE</div><h3>Workout history</h3><p>Choose a session to review or add missing sets later.</p></div></div><div className="history-list">{sessions.length?sessions.map(s=><button className={'history-card '+(chosen?.id===s.id?'picked':'')} key={s.id} onClick={()=>{setHistoryId(s.id);setHistoryDraft(null);setHistoryEditingId(null)}}><span><b>{format(new Date(s.date+'T12:00:00'),'MMM d, yyyy')}</b><small>{s.isDemo?'DEMO | ':''}{s.status} | {sets.filter(x=>x.sessionId===s.id).length} sets</small><span className="workout-muscle-chips">{sessionMuscles(s.id,sets,byExerciseId).map(region=><i key={region} style={{background:muscleTint[region],color:muscleInk[region]}}>{muscleRegions.find(r=>r.id===region)?.label??region}</i>)}</span></span><strong>{sets.filter(x=>x.sessionId===s.id&&x.setKind!=='warmup').length} sets</strong><ArrowRight size={15}/></button>):<p className="empty-small">No workouts yet.</p>}</div></section>
   <section className="panel"><div className="section-head"><div><div className="eyebrow">SESSION DETAILS</div><h3>{chosen?format(new Date(chosen.date+'T12:00:00'),'EEEE, MMM d'):'Select a workout'}</h3><p>{chosen?.isDemo?'Example data.':'Record dates and sets only; no measured time or rest interval.'}</p></div>{chosen&&<button className="tiny-action delete" onClick={()=>void deleteSession(chosen)} title="Delete session"><Trash2 size={17}/></button>}</div>
    {chosen&&<><div className="session-muscle-banner">{sessionMuscles(chosen.id,sets,byExerciseId).map(region=><span key={region} style={{background:muscleTint[region],color:muscleInk[region]}}>{muscleRegions.find(r=>r.id===region)?.label??region}</span>)}</div><div className="session-detail-summary"><span>Working sets <b>{chosenSets.filter(s=>s.setKind!=='warmup').length}</b></span><span>Estimated kcal <b>~{totalSessionKcal(chosen,cardio.filter(x=>x.sessionId===chosen.id),chosenSets,exercises)??'—'}</b></span></div>
     <div className="history-tools"><label className="workout-input">Assigned session date<input key={chosen.id} type="date" defaultValue={chosen.date} onChange={e=>{if(e.target.value)void db.workoutSessions.update(chosen.id,{date:e.target.value,updatedAt:new Date().toISOString()})}}/></label><button className="action-outline" onClick={()=>void openHistoryEditor()}><Plus size={15}/> Add forgotten exercise set</button></div>
     {historyDraft&&<div className="history-edit-card"><div className="section-head"><div><span className="eyebrow">MANUAL HISTORY ENTRY</span><h4>{historyEditingId?'Correct a recorded set':'Add missing set'}</h4></div><button className="tiny-action" onClick={()=>setHistoryDraft(null)}>Cancel</button></div><label className="workout-input">Exercise<select value={historyDraft.exerciseId} onChange={e=>setHistoryDraft(v=>v?{...v,exerciseId:e.target.value,unit:defaultUnit(exercises.find(x=>x.id===e.target.value))}:v)}>{exercises.filter(e=>e.category!=='cardio').map(e=><option value={e.id} key={e.id}>{e.name}</option>)}</select></label><div className="workout-three"><label className="workout-input">Load<input type="number" min="0" step="0.5" disabled={historyDraft.unit==='bodyweight'} value={historyDraft.weight} onChange={e=>setHistoryDraft(v=>v?{...v,weight:e.target.value}:v)}/></label><label className="workout-input">Unit<select value={historyDraft.unit} onChange={e=>setHistoryDraft(v=>v?{...v,unit:e.target.value as LoadUnit}:v)}>{Object.entries(loadName).map(([k,label])=><option value={k} key={k}>{label}</option>)}</select></label><label className="workout-input">Reps<input type="number" min="1" value={historyDraft.reps} onChange={e=>setHistoryDraft(v=>v?{...v,reps:e.target.value}:v)}/></label></div><label className="workout-input">Set type<select value={historyDraft.setKind} onChange={e=>setHistoryDraft(v=>v?{...v,setKind:e.target.value as WorkoutSet['setKind']}:v)}><option value="working">Working</option><option value="warmup">Warm-up</option><option value="dropset">Drop set</option></select></label>{historyDraft.setKind==='dropset'&&<div className="workout-three"><label className="workout-input">Drop load<input type="number" min="0" value={historyDraft.dropWeight} onChange={e=>setHistoryDraft(v=>v?{...v,dropWeight:e.target.value}:v)}/></label><label className="workout-input">Drop reps<input type="number" min="1" value={historyDraft.dropReps} onChange={e=>setHistoryDraft(v=>v?{...v,dropReps:e.target.value}:v)}/></label></div>}<label className="workout-input">Note<input value={historyDraft.notes} onChange={e=>setHistoryDraft(v=>v?{...v,notes:e.target.value}:v)}/></label><button className="action-primary" onClick={()=>void saveHistorySet()}><Save size={16}/> Save manual entry</button><p className="micro-text">Manual entries keep their session date and sequence, but have no verified set timestamp or rest duration.</p></div>}
     <div className="workout-volume-breakdown"><strong>Logged training volume by exercise and unit</strong>{[...new Set(chosenSets.filter(s=>s.setKind!=='warmup').map(s=>s.exerciseId))].flatMap(id=>exerciseVolumeHistory(chosenSets,[chosen],id).map(row=><div key={`${id}-${row.unit}`}><span>{byExerciseId.get(id)?.name??id}</span><b>{row.unit==='bodyweight'?`${row.reps} reps`:`${row.volume.toFixed(1)} ${volumeUnitLabel(row.unit)}`}</b><small>{row.sets} sets · {row.reps} reps</small></div>))}</div>
     <div className="set-list">{[...chosenSets].sort((a,b)=>a.completedAt.localeCompare(b.completedAt)||a.sequence-b.sequence).map(s=>{const r=regionOf(byExerciseId.get(s.exerciseId)??{id:'',name:'',category:'',equipment:'',primaryMuscles:[],secondaryMuscles:[]})[0];return <div className="set-row tinted-exercise" key={s.id} style={{borderLeft:`4px solid ${muscleInk[r]??'#9993bb'}`}}><div className="history-set-title"><b>{byExerciseId.get(s.exerciseId)?.name??s.exerciseId}</b><small>{s.setKind==='warmup'?'Warm-up':s.supersetGroupId?'Superset':'Logged set'}</small></div><span>{s.unit==='bodyweight'?'BW':`${s.weight} ${loadName[s.unit]}`} × {s.reps}{s.dropStages.map(d=>` → ${d.weight} × ${d.reps}`).join('')}</span>{s.supersetGroupId&&<span className="rest-chip">Superset</span>}<button className="tiny-action" onClick={()=>void openHistoryEditor(s)} aria-label={`Edit ${byExerciseId.get(s.exerciseId)?.name??'set'}`}><Pencil size={14}/> Edit</button><button className="tiny-action delete" aria-label="Delete set" onClick={()=>{if(window.confirm('Delete this set from history?'))void db.workoutSets.delete(s.id)}}><Trash2 size={14}/></button></div>})}</div>
    </>}
   </section>
  </div>}
  {pane==='progress'&&<div className="workout-columns"><section className="panel"><div className="section-head"><div><div className="eyebrow">EXERCISE PERFORMANCE</div><h3>Progress over time</h3><p>Peak set weight is shown alongside the separate total-volume curve below.</p></div><ChartNoAxesCombined size={22} color="#8178d3"/></div><label className="workout-input" style={{marginTop:17}}>Exercise<select value={selectedExercise} onChange={e=>setSelectedExercise(e.target.value)}>{exerciseOptions.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label><div className="workout-chart">{trends.length?<ResponsiveContainer width="100%" height="100%"><LineChart data={trends} margin={{top:15,right:15,bottom:5,left:-16}}><CartesianGrid stroke="#e9edf4" vertical={false}/><XAxis dataKey="date" tickFormatter={s=>format(new Date(s+'T12:00:00'),'MMM d')} tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip formatter={(v)=>[v,selectedUnit?loadName[selectedUnit]:'Load']}/><Line type="monotone" dataKey="weight" stroke="var(--workout-chart,#8472d6)" strokeWidth={3} dot={{r:5,fill:'var(--workout-chart,#8472d6)'}} /></LineChart></ResponsiveContainer>:<p className="empty-small">Log working sets to see a trend.</p>}</div><p className="micro-text">Comparison uses the same load unit; machine levels on different equipment must not be treated as equivalent. Weight and reps should be considered together.</p></section><section className="panel"><div className="section-head"><div><div className="eyebrow">CONTEXT BEFORE CONCLUSIONS</div><h3>Performance notes</h3><p>Interpretation is intentionally conservative.</p></div></div><div className="analysis-note"><Info size={19}/><span>{context}</span></div>{plateauCandidate&&<div className="analysis-note muted"><Info size={17}/> Possible plateau: your last three peak sets and total session volumes are both broadly stable. This is a neutral observation, not a demand to increase weight.</div>}<div className="analysis-stat-list"><div><span>Working sets logged</span><strong>{allExerciseSets.length}</strong></div><div><span>Distinct training days</span><strong>{new Set(allExerciseSets.map(s=>sessions.find(x=>x.id===s.sessionId)?.date)).size}</strong></div><div><span>Latest load</span><strong>{trends.at(-1)?`${trends.at(-1)!.weight} ${loadName[trends.at(-1)!.unit]}`:'—'}</strong></div><div><span>Best reps at latest load</span><strong>{trends.at(-1)?.reps??'—'}</strong></div></div><div className="analysis-note muted"><Info size={17}/> Exact next-weight recommendations remain disabled until you define rep ranges, available increments and fatigue rules. A single lower-rep session is not evidence of strength loss.</div></section><section className="panel workout-volume-panel"><div className="section-head"><div><div className="eyebrow">WORK COMPLETED</div><h3>Total exercise volume</h3><p>Sum of load × repetitions across all working sets in each completed session, including drop stages. Warm-ups excluded.</p></div><ChartNoAxesCombined size={22}/></div><div className="workout-chart">{volumeTrend.length?<ResponsiveContainer width="100%" height="100%"><LineChart data={volumeTrend} margin={{top:14,right:18,bottom:6,left:0}}><CartesianGrid stroke="var(--graph-grid,#dce1ed)" strokeDasharray="3 3"/><XAxis dataKey="date" tickFormatter={s=>format(new Date(s+'T12:00:00'),'MMM d')} tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip formatter={(n)=>[n,volumeUnit?volumeUnitLabel(volumeUnit):'Volume']}/><Line type="monotone" dataKey="volume" name="Volume" stroke="var(--workout-chart,#8472d6)" strokeWidth={3} dot={{r:4}}/></LineChart></ResponsiveContainer>:<p className="empty-small">Log two sessions with comparable load units to see a volume trend.</p>}</div><div className="analysis-stat-list"><div><span>Latest volume</span><strong>{volumeTrend.at(-1)?.volume.toFixed(1)??'—'} {volumeUnit==='bodyweight'?'reps':'load·reps'}</strong></div><div><span>Latest total reps</span><strong>{volumeTrend.at(-1)?.reps??'—'}</strong></div><div><span>Latest working sets</span><strong>{volumeTrend.at(-1)?.sets??'—'}</strong></div><div><span>Highest recorded volume</span><strong>{volumeTrend.length?Math.max(...volumeTrend.map(r=>r.volume)).toFixed(1):'—'}</strong></div></div><p className="micro-text">{volumeUnit?volumeUnitLabel(volumeUnit):'Choose an exercise with history'}. Different dumbbell, stack, total-weight or machine-level units are never combined into a single misleading volume curve.</p></section></div>}
  {pane==='muscles'&&<div className="workout-columns muscle-view"><section className="panel"><div className="section-head"><div><div className="eyebrow">LAST 30 DAYS</div><h3>Muscle training frequency</h3><p>Choose a muscle on the front/back diagram to see recent sessions and available exercises.</p></div></div><div className="figures"><AnatomyMap colour={muscleColour} selected={muscle} onSelect={setMuscle} back={false}/><AnatomyMap colour={muscleColour} selected={muscle} onSelect={setMuscle} back={true}/></div><div className="muscle-legend"><span><i style={{background:'#dce6ef'}}/>0</span><span><i style={{background:'#a7d7fa'}}/>1</span><span><i style={{background:'#6ac9c0'}}/>2</span><span><i style={{background:'#18af87'}}/>3+ days</span></div><p className="micro-text">Anatomical illustration is schematic. Muscle-specific activation is not directly measured.</p></section><section className="panel"><div className="section-head"><div><div className="eyebrow">MUSCLE SUMMARY</div><h3>{muscleSelected.label}</h3><p>Tap a muscle or choose from the list.</p></div></div><div className="muscle-detail"><strong>{muscleSelected.primary}</strong><span>primary training days</span><strong>{muscleSelected.secondary}</strong><span>additional secondary-only days</span></div><div className="muscle-volume-breakdown"><h4>Recorded training volume — primary muscles</h4>{muscleVolumeRows.length?muscleVolumeRows.map(row=><div key={`${row.exerciseId}-${row.unit}`}><span>{row.exerciseName}</span><strong>{row.unit==='bodyweight'?`${row.reps} reps`:`${row.volume.toFixed(1)} ${volumeUnitLabel(row.unit)}`}</strong><small>{row.sets} sets · {row.reps} reps</small></div>):<p className="micro-text">No logged working sets for this muscle yet.</p>}<p className="micro-text">This is a load×reps workload proxy, not isolated muscle force. Machine levels and different weight conventions are separate.</p></div><div className="muscle-list">{groups.map(g=><button className={g.id===muscle?'picked':''} onClick={()=>setMuscle(g.id)} key={g.id}><i style={{background:muscleColour(g.id)}}/><span>{g.label}</span><b>{g.primary} days</b></button>)}</div><div className="muscle-training-history"><h4>Exercises in your last 3 matching sessions</h4>{muscleHistory.length?muscleHistory.map(session=>{const relevant=sets.filter(t=>t.sessionId===session.id&&t.setKind!=='warmup'&&regionOf(byExerciseId.get(t.exerciseId)??{id:'',name:'',category:'',equipment:'',primaryMuscles:[],secondaryMuscles:[]}).includes(muscle)).sort((a,b)=>a.completedAt.localeCompare(b.completedAt));const unique=[...new Set(relevant.map(t=>t.exerciseId))];return <div className="muscle-history-day" key={session.id}><strong>{format(new Date(session.date+'T12:00:00'),'MMM d, yyyy')} {session.isDemo?'(DEMO)':''}</strong>{unique.map(id=>{const rows=relevant.filter(x=>x.exerciseId===id);return <div className="muscle-history-exercise" key={id}><span>{byExerciseId.get(id)?.name??id}</span><small>{rows.map(r=>`${r.weight??'BW'}${r.unit==='machine_level'?' L':r.unit==='bodyweight'?'':' kg'} x ${r.reps}`).join(' | ')}</small></div>})}</div>}):<p className="micro-text">No completed matching sessions yet.</p>}<h4>Exercises available for this muscle</h4><div className="muscle-available">{muscleAvailable.length?muscleAvailable.map(e=><button onClick={()=>{setFilterRegion('all');setFilterSplit('all');setLogExercise(e.id);setPane('session');}} key={e.id}><Plus size={13}/>{e.name}</button>):<p className="micro-text">No catalog exercises are mapped here yet. Add an exercise or review muscle assignments.</p>}</div></div><p className="micro-text">Muscle-head frequency is an estimated emphasis, not a direct measurement of head-specific strength. We will refine mappings after your exercise reviews.</p></section></div>}
  {pane==='library'&&<section className="panel"><div className="section-head"><div><div className="eyebrow">YOUR EXERCISE DATABASE</div><h3>Exercise library</h3><p>Add exercises, assign muscle groups and a Push/Pull/Legs category, or correct existing mappings.</p></div><BookOpen size={22}/></div>
   <div className="library-add-launch"><button type="button" className="action-primary" aria-expanded={showExerciseEditor} aria-controls="custom-exercise-editor" onClick={()=>{if(showExerciseEditor){setShowExerciseEditor(false);beginExerciseEdit();}else{beginExerciseEdit();setShowExerciseEditor(true);}}}><Plus size={16}/>{showExerciseEditor?'Close exercise form':'Add exercise'}</button><span>Build your own exercise or edit an existing one.</span></div>
   {showExerciseEditor&&<div id="custom-exercise-editor" className="library-editor-container">
   <div className="library-add"><div className="section-head"><div><div className="eyebrow">CUSTOM WORKOUTS</div><h3>{editExerciseId?'Edit exercise':'Add your own exercise'}</h3></div>{editExerciseId&&<button className="action-outline" onClick={()=>beginExerciseEdit()}><Plus size={15}/> New exercise</button>}</div>
    <div className="nutrition-entry-grid"><label className="workout-input">Exercise name<input placeholder="e.g. Cable rear-delt fly" value={newName} onChange={e=>setNewName(e.target.value)}/></label><label className="workout-input">Your category<input placeholder="e.g. shoulders, abs, compound" value={newCategory} onChange={e=>setNewCategory(e.target.value)}/></label></div>
    <div className="nutrition-entry-grid"><label className="workout-input">Equipment<select value={newEquipment} onChange={e=>setNewEquipment(e.target.value)}>{['dumbbell','barbell','machine','cable_machine','bodyweight','pull_up_bar','kettlebell','other'].map(x=><option value={x} key={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label className="workout-input">Training split<select value={newSplit} onChange={e=>setNewSplit(e.target.value)}><option value="auto">Auto from muscles</option><option value="push">Push</option><option value="pull">Pull</option><option value="legs">Legs</option><option value="core">Core</option><option value="other">Other</option></select></label></div>
    <strong className="mapping-label">Primary muscles (select one or more)</strong><div className="muscle-chip-picker">{muscleRegions.map(r=><button type="button" key={r.id} className={primaryRegions.includes(r.id)?'chosen':''} onClick={()=>toggleRegion(r.id,'primary')} aria-pressed={primaryRegions.includes(r.id)}>{r.label}</button>)}</div>
    <strong className="mapping-label">Secondary muscles (optional)</strong><div className="muscle-chip-picker secondary">{muscleRegions.map(r=><button type="button" key={r.id} className={secondaryRegions.includes(r.id)?'chosen':''} onClick={()=>toggleRegion(r.id,'secondary')} aria-pressed={secondaryRegions.includes(r.id)}>{r.label}</button>)}</div>
    <div className="session-buttons"><button className="action-primary" onClick={()=>void addExercise()}><Save size={16}/>{editExerciseId?'Save exercise changes':'Add exercise'}</button><button className="action-outline" onClick={()=>beginExerciseEdit()}>Clear</button></div><p className="micro-text">Exercise IDs remain stable when edited, so existing workout history still links to the same exercise. Muscle-head activation is approximate.</p>
   </div>
   </div>}
   <label className="workout-input" style={{marginTop:16}}>Search<input placeholder="Search by name or category" value={search} onChange={e=>setSearch(e.target.value)}/></label><div className="library-grid">{filteredExercises.map(e=><div className="library-item" key={e.id}><span className="library-category">{e.category} · {splitOf(e)}</span><strong>{e.name}</strong><small>Primary: {e.primaryMuscles.map(labelMuscle).join(', ')||'Not mapped'}</small><small>Secondary: {e.secondaryMuscles.map(labelMuscle).join(', ')||'—'}</small><button className="tiny-action" onClick={()=>{beginExerciseEdit(e);requestAnimationFrame(()=>document.getElementById('custom-exercise-editor')?.scrollIntoView({behavior:'smooth',block:'start'}));}}><Pencil size={14}/> Edit mapping</button></div>)}</div>

  </section>}
 </div>;
}
