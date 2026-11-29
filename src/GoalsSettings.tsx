import {useEffect,useState} from 'react';
import {useLiveQuery} from 'dexie-react-hooks';
import {Save,Target,Droplets,Info} from 'lucide-react';
import {getNutritionPrefs,saveNutritionPrefs} from './db';
import {DEFAULT_NUTRITION_PREFS,type NutritionPrefs} from './models';
import {resolveTargets,type AutoTargetKey,targetModeKey} from './targetLogic';

type SimpleKey='bodyWeightKg'|'workoutDaysPerWeek'|'calorieBurnTarget';
const specifications:{key:AutoTargetKey;name:string;unit:string;formula:string}[]=[
 {key:'proteinTarget',name:'Protein',unit:'g',formula:'1.7 g / kg body weight'},
 {key:'calorieTarget',name:'Calories',unit:'kcal',formula:'30.8 kcal / kg body weight'},
 {key:'waterTargetMl',name:'Water',unit:'mL',formula:'40 mL / kg body weight'}
];
export default function GoalsSettings({notify}:{notify:(s:string)=>void}){
 const stored=useLiveQuery(()=>getNutritionPrefs(),[],DEFAULT_NUTRITION_PREFS)??DEFAULT_NUTRITION_PREFS;
 const [draft,setDraft]=useState<NutritionPrefs>(stored);
 useEffect(()=>setDraft(stored),[stored]);
 const setNumber=(key:SimpleKey|AutoTargetKey,value:string)=>setDraft(prev=>({...prev,[key]:value===''?null:Number(value)}));
 const targets=resolveTargets(draft);
 const changeMode=(key:AutoTargetKey,mode:'auto'|'custom')=>{
  setDraft(prev=>({...prev,[targetModeKey[key]]:mode,[key]:mode==='auto'?null:(prev[key]??(key==='proteinTarget'?targets.protein:key==='calorieTarget'?targets.calories:targets.waterMl))}));
 };
 const save=async()=>{
  const values=[draft.proteinTarget,draft.waterTargetMl,draft.bodyWeightKg,draft.workoutDaysPerWeek,draft.calorieBurnTarget,draft.calorieTarget];
  if(values.some(v=>v!==null&&v!==undefined&&(!Number.isFinite(v)||v<0)))return notify('Targets must be nonnegative numbers.');
  if(draft.bodyWeightKg==null||draft.bodyWeightKg<=0)return notify('Enter a positive body weight for the automatic targets.');
  for(const item of specifications)if(targets.modes[item.key]==='custom'&&!(draft[item.key]!=null&&draft[item.key]!>0))return notify('Custom goals must be greater than zero.');
  if(draft.workoutDaysPerWeek!=null&&draft.workoutDaysPerWeek>7)return notify('Workout target cannot exceed 7 days per week.');
  await saveNutritionPrefs(draft);notify('Daily targets saved. Historical records were not changed.');
 };
 const simple:{key:SimpleKey;name:string;unit:string;tip:string}[]=[
  {key:'bodyWeightKg',name:'Body weight',unit:'kg',tip:'Automatic targets update when you change this.'},
  {key:'workoutDaysPerWeek',name:'Workout target',unit:'days / week',tip:'Optional. Leave blank to hide the dashboard target card.'},
  {key:'calorieBurnTarget',name:'Exercise calorie goal',unit:'kcal',tip:'Optional; energy is an estimate.'}
 ];
 return <section className="panel goals-settings"><div className="section-head"><div><div className="eyebrow">DAILY GOALS</div><h3>Your targets</h3><p>Calculated from your body weight unless you select Custom.</p></div><Target size={22}/></div>
  <div className="goals-grid">
   {simple.slice(0,1).map(it=><label key={it.key} className="workout-input">{it.name}<div className="goal-number"><input type="number" min="0.1" step="0.1" value={draft[it.key]??''} onChange={e=>setNumber(it.key,e.target.value)}/><span>{it.unit}</span></div><small>{it.tip}</small></label>)}
   {specifications.map(it=>{const mode=targets.modes[it.key];const val=it.key==='proteinTarget'?targets.protein:it.key==='calorieTarget'?targets.calories:targets.waterMl;return <div className="workout-input auto-goal" key={it.key}>
    <label htmlFor={'goal-'+it.key}>{it.name}</label>
    <select className="goal-mode" aria-label={it.name+' goal mode'} value={mode} onChange={e=>changeMode(it.key,e.target.value as 'auto'|'custom')}><option value="auto">Automatic</option><option value="custom">Custom</option></select>
    {mode==='auto'?<div className="auto-goal-value"><strong>{val.toLocaleString()}</strong><span>{it.unit} / day</span></div>:<div className="goal-number"><input id={'goal-'+it.key} type="number" min="1" step="0.1" value={draft[it.key]??''} onChange={e=>setNumber(it.key,e.target.value)}/><span>{it.unit}</span></div>}
    <small>{mode==='auto'?it.formula:'Your chosen target overrides the calculation'}</small>
   </div>})}
   {simple.slice(1).map(it=><label key={it.key} className="workout-input">{it.name}<div className="goal-number"><input type="number" min="0" max={it.key==='workoutDaysPerWeek'?7:undefined} step="1" placeholder="Not set" value={draft[it.key]??''} onChange={e=>setNumber(it.key,e.target.value)}/><span>{it.unit}</span></div><small>{it.tip}</small></label>)}
  </div>
  <div className="session-buttons"><button className="action-primary" onClick={()=>void save()}><Save size={16}/> Save goals</button></div>
  <p className="micro-text"><Droplets size={15}/> Water and calorie ratios are editable starting estimates, not individual medical recommendations. Adjust for climate, exercise and your circumstances.</p>
  <p className="micro-text"><Info size={15}/> Saving body weight does not recalculate earlier workout records.</p>
 </section>;
}
