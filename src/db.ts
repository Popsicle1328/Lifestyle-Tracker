import Dexie,{type EntityTable} from 'dexie';
import {z} from 'zod';
import {DEFAULT_PREFS,type Preferences,type SleepRecord,type ExerciseDefinition,type WorkoutSession,type WorkoutSet,type CardioInterval,type AppMeta,type FoodDefinition,type FoodLog,type WaterLog,type NutritionPrefs,DEFAULT_NUTRITION_PREFS} from './models';
import {checkInterval} from './logic';
import {createDemoData,initialExercises} from './demo';
import {makeStarterFoods,NEW_BRANDED_FOOD_IDS} from './foodCatalog';
import {IS_STAGING,assertStagingIsolation,DB_NAME} from './stagingConfig';
import {buildStagingFixtures} from './stagingFixtures';
class DaymarkDB extends Dexie {
 sleep!:EntityTable<SleepRecord,'id'>;preferences!:EntityTable<Preferences,'id'>;
 exercises!:EntityTable<ExerciseDefinition,'id'>;workoutSessions!:EntityTable<WorkoutSession,'id'>;
 workoutSets!:EntityTable<WorkoutSet,'id'>;cardioIntervals!:EntityTable<CardioInterval,'id'>;appMeta!:EntityTable<AppMeta,'id'>;
 foods!:EntityTable<FoodDefinition,'id'>;foodLogs!:EntityTable<FoodLog,'id'>;waterLogs!:EntityTable<WaterLog,'id'>;nutritionPrefs!:EntityTable<NutritionPrefs,'id'>;
 constructor(){assertStagingIsolation();super(DB_NAME);
  this.version(1).stores({sleep:'id,&sleepDate,bedtime,wakeup,updatedAt',preferences:'id'});
  this.version(2).stores({sleep:'id,&sleepDate,bedtime,wakeup,updatedAt',preferences:'id',exercises:'id,name,category',workoutSessions:'id,date,startedAt,status',workoutSets:'id,sessionId,exerciseId,completedAt',cardioIntervals:'id,sessionId',appMeta:'id'});
  this.version(3).stores({sleep:'id,&sleepDate,bedtime,wakeup,updatedAt',preferences:'id',exercises:'id,name,category',workoutSessions:'id,date,startedAt,status',workoutSets:'id,sessionId,exerciseId,completedAt',cardioIntervals:'id,sessionId',appMeta:'id',foods:'id,name',foodLogs:'id,date,foodId,at',waterLogs:'id,date,at',nutritionPrefs:'id'});
 }
}
export const db=new DaymarkDB();
export async function getPrefs(){return (await db.preferences.get('main'))??DEFAULT_PREFS;}
export async function savePrefs(value:Preferences){await db.preferences.put(value);}
export async function getNutritionPrefs(){return (await db.nutritionPrefs.get('main'))??DEFAULT_NUTRITION_PREFS;}
export async function saveNutritionPrefs(p:NutritionPrefs){await db.nutritionPrefs.put(p);}
export async function upsertSleep(rec:SleepRecord){
 if(rec.wakeup)checkInterval(rec.bedtime,rec.wakeup);
 const sameDate=await db.sleep.where('sleepDate').equals(rec.sleepDate).first();
 if(sameDate&&sameDate.id!==rec.id)throw Error('This sleep date already has a record. Edit the existing night or choose another sleep date.');
 await db.sleep.put(rec);
}
export async function initializeCatalogAndDemo(){
 assertStagingIsolation();
 await db.transaction('rw',[db.exercises,db.sleep,db.workoutSessions,db.workoutSets,db.cardioIntervals,db.appMeta,db.foods,db.foodLogs,db.waterLogs],async()=>{
  if(!await db.appMeta.get('starterFoods202611')){
   const existingNames=new Set((await db.foods.toArray()).map(f=>f.name.trim().toLocaleLowerCase()));
   const now=new Date().toISOString();
   for(const preset of makeStarterFoods(now)){
    if(!await db.foods.get(preset.id)&&!existingNames.has(preset.name.trim().toLocaleLowerCase())){
     await db.foods.add(preset);existingNames.add(preset.name.trim().toLocaleLowerCase());
    }
   }
   await db.appMeta.put({id:'starterFoods202611',value:now});
  }
  // A separate idempotent migration is required because starterFoods202611 is
  // already set in existing user databases. Never overwrite user-edited foods.
  if(!await db.appMeta.get('starterFoods20261129Branded2')){
   const existingNames=new Set((await db.foods.toArray()).map(f=>f.name.trim().toLocaleLowerCase()));
   const now=new Date().toISOString();
   for(const preset of makeStarterFoods(now).filter(f=>NEW_BRANDED_FOOD_IDS.some(id=>id===f.id))){
    if(!await db.foods.get(preset.id)&&!existingNames.has(preset.name.trim().toLocaleLowerCase())){
     await db.foods.add(preset);existingNames.add(preset.name.trim().toLocaleLowerCase());
    }
   }
   await db.appMeta.put({id:'starterFoods20261129Branded2',value:now});
  }
  for(const exercise of initialExercises)if(!await db.exercises.get(exercise.id))await db.exercises.add(exercise);
  if(!IS_STAGING)return; // Production never auto-inserts synthetic history.
  if(await db.appMeta.get('stagingFixtures-v1'))return;
  // Only on the isolated test origin. Do not seed into a database that already has personal records.
  const existingCount=(await db.sleep.count())+(await db.workoutSessions.count())+(await db.foodLogs.count())+(await db.waterLogs.count());
  if(existingCount){await db.appMeta.put({id:'stagingFixtures-v1',value:'skipped-existing-data'});return;}
  const data=buildStagingFixtures(new Date(),await db.foods.toArray());
  await db.sleep.bulkAdd(data.sleep);
  await db.workoutSessions.bulkAdd(data.workoutSessions);
  await db.workoutSets.bulkAdd(data.workoutSets);
  await db.cardioIntervals.bulkAdd(data.cardioIntervals);
  await db.foodLogs.bulkAdd(data.foodLogs);
  await db.waterLogs.bulkAdd(data.waterLogs);
  await db.appMeta.put({id:'stagingFixtures-v1',value:new Date().toISOString()});
 });
}
export async function removeDemo(){
 if(!IS_STAGING)throw Error('Production demo removal is disabled until a verified external backup is available.');
 await db.transaction('rw',[db.sleep,db.workoutSessions,db.workoutSets,db.cardioIntervals,db.foodLogs,db.waterLogs,db.appMeta],async()=>{
  await db.sleep.filter(x=>x.id.startsWith('stage-')).delete();
  await db.workoutSets.filter(x=>x.id.startsWith('stage-')).delete();
  await db.cardioIntervals.filter(x=>x.id.startsWith('stage-')).delete();
  await db.workoutSessions.filter(x=>x.id.startsWith('stage-')).delete();
  await db.foodLogs.filter(x=>x.id.startsWith('stage-')).delete();
  await db.waterLogs.filter(x=>x.id.startsWith('stage-')).delete();
  await db.appMeta.put({id:'stagingFixtures-v1',value:'removed'});
 });
}
export async function addDemoOnceMore(){
 if(!IS_STAGING)throw Error('Demo records cannot be added to production.');
 const n=(await db.sleep.count())+(await db.workoutSessions.count())+(await db.foodLogs.count());
 if(n>0)throw Error('For safety, sample reloading is allowed only when the staging history is empty.');
 await db.appMeta.delete('stagingFixtures-v1');
 await initializeCatalogAndDemo();
}
const sleepSchema=z.object({id:z.string().min(1),sleepDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),bedtime:z.string().datetime({offset:true}),wakeup:z.string().datetime({offset:true}).nullable(),createdAt:z.string().datetime({offset:true}),updatedAt:z.string().datetime({offset:true}),sourceBed:z.enum(['now','manual']),sourceWake:z.enum(['now','manual']).nullable(),note:z.string().optional(),isDemo:z.boolean().optional()});
const prefSchema=z.object({id:z.literal('main'),latencyMinutes:z.number().int().min(0).max(240),idealMinMinutes:z.number().int(),idealMaxMinutes:z.number().int(),yellowLowMinutes:z.number().int(),redLowMinutes:z.number().int(),yellowHighMinutes:z.number().int(),redHighMinutes:z.number().int(),fluctuationMinutes:z.number().int().min(1),dayCutoffHour:z.number().int().min(0).max(23)});
const exerciseSchema=z.object({id:z.string(),name:z.string(),category:z.string(),equipment:z.string(),loadMode:z.string().optional(),primaryMuscles:z.array(z.string()),secondaryMuscles:z.array(z.string()),reviewStatus:z.string().optional(),notes:z.string().optional(),aliases:z.array(z.string()).optional(),isCustom:z.boolean().optional(),splitOverride:z.enum(['push','pull','legs','core','other']).optional()});
const unit=z.enum(['kg_each','kg_total','machine_level','stack_kg','bodyweight']);
const sessionSchema=z.object({id:z.string(),date:z.string(),startedAt:z.string(),endedAt:z.string().nullable(),status:z.enum(['active','paused','completed']),pauses:z.array(z.object({startedAt:z.string(),endedAt:z.string().nullable()})),bodyWeightKg:z.number().nullable(),notes:z.string(),createdAt:z.string(),updatedAt:z.string(),isDemo:z.boolean().optional()});
const setSchema=z.object({id:z.string(),sessionId:z.string(),exerciseId:z.string(),sequence:z.number().int(),weight:z.number().nullable(),reps:z.number().int(),unit,completedAt:z.string(),startedAt:z.string().nullable(),setKind:z.enum(['working','warmup','dropset']),dropStages:z.array(z.object({weight:z.number(),reps:z.number(),unit,at:z.string()})),supersetGroupId:z.string().nullable(),effort:z.enum(['normal','near_failure','failure']).nullable(),notes:z.string(),isDemo:z.boolean().optional(),timestampSource:z.enum(['automatic','grouped','manual']).optional()});
const cardioSchema=z.object({id:z.string(),sessionId:z.string(),kind:z.literal('incline_treadmill'),startedAt:z.string(),endedAt:z.string(),durationMinutes:z.number(),speedKmh:z.number(),inclinePercent:z.number(),bodyWeightKg:z.number().nullable(),isDemo:z.boolean().optional()});
const nutrient=z.number().finite().min(0).max(1000000);
const foodSnapshotSchema=z.object({name:z.string().min(1),portionAmount:z.number().positive(),portionUnit:z.string().min(1),calories:nutrient,protein:nutrient,carbs:nutrient,fat:nutrient,categories:z.array(z.string()).optional(),imageKey:z.string().optional()});
const foodSchema=foodSnapshotSchema.extend({id:z.string().min(1),createdAt:z.string(),updatedAt:z.string(),isArchived:z.boolean().optional(),brand:z.string().optional(),sourceKind:z.enum(['generic','brand','third_party','custom']).optional(),sourceLabel:z.string().optional(),sourceUrl:z.string().url().optional(),portionNote:z.string().optional()});
const foodLogSchema=z.object({id:z.string(),date:z.string(),foodId:z.string(),portions:z.number().positive(),foodSnapshot:foodSnapshotSchema,at:z.string(),note:z.string()});
const waterLogSchema=z.object({id:z.string(),date:z.string(),amountMl:z.number().positive(),at:z.string()});
const nutritionPrefSchema=z.object({id:z.literal('main'),calorieTarget:nutrient.nullable(),proteinTarget:nutrient.nullable(),carbsTarget:nutrient.nullable(),fatTarget:nutrient.nullable(),waterTargetMl:nutrient.nullable(),bodyWeightKg:nutrient.nullable().optional(),proteinTargetMode:z.enum(['auto','custom']).optional(),calorieTargetMode:z.enum(['auto','custom']).optional(),waterTargetMode:z.enum(['auto','custom']).optional(),workoutDaysPerWeek:z.number().min(0).max(7).nullable().optional(),calorieBurnTarget:nutrient.nullable().optional()});
const backupV1=z.object({app:z.literal('daymark'),schemaVersion:z.literal(1),exportedAt:z.string(),preferences:prefSchema,sleep:z.array(sleepSchema)});
const backupV2=z.object({app:z.literal('daymark'),schemaVersion:z.literal(2),exportedAt:z.string(),preferences:prefSchema,sleep:z.array(sleepSchema),exercises:z.array(exerciseSchema),workoutSessions:z.array(sessionSchema),workoutSets:z.array(setSchema),cardioIntervals:z.array(cardioSchema)});
const backupV3=backupV2.omit({schemaVersion:true}).extend({schemaVersion:z.literal(3),foods:z.array(foodSchema),foodLogs:z.array(foodLogSchema),waterLogs:z.array(waterLogSchema),nutritionPrefs:nutritionPrefSchema});
/** Transactionally consistent backup of all data tables. */
export async function makeBackup(){
 return db.transaction('r',[db.sleep,db.preferences,db.exercises,db.workoutSessions,db.workoutSets,db.cardioIntervals,db.foods,db.foodLogs,db.waterLogs,db.nutritionPrefs],async()=>({
  environment:IS_STAGING?'staging' as const:'production' as const,app:'daymark' as const,schemaVersion:3 as const,exportedAt:new Date().toISOString(),
  preferences:await getPrefs(),sleep:await db.sleep.toArray(),exercises:await db.exercises.toArray(),
  workoutSessions:await db.workoutSessions.toArray(),workoutSets:await db.workoutSets.toArray(),cardioIntervals:await db.cardioIntervals.toArray(),
  foods:await db.foods.toArray(),foodLogs:await db.foodLogs.toArray(),waterLogs:await db.waterLogs.toArray(),nutritionPrefs:await getNutritionPrefs()
 }));
}
/** Safe merge-only restore. Existing IDs are never overwritten, and nothing is cleared. */
export async function restoreBackup(input:unknown){
 if(!input||typeof input!=='object')throw Error('Invalid backup.');
 const incomingEnv=(input as {environment?:string}).environment;
 if(IS_STAGING&&incomingEnv!=='staging')throw Error('Only a Daymark TEST backup can be imported in staging.');
 if(!IS_STAGING&&incomingEnv==='staging')throw Error('TEST backup cannot be imported into production.');
 const parsed=z.union([backupV3,backupV2,backupV1]).parse(input);
 if(new Set(parsed.sleep.map(r=>r.sleepDate)).size!==parsed.sleep.length)throw Error('Backup has duplicate sleep dates.');
 for(const r of parsed.sleep)if(r.wakeup)checkInterval(r.bedtime,r.wakeup);
 const sessions=parsed.schemaVersion===1?[]:parsed.workoutSessions;
 const sets=parsed.schemaVersion===1?[]:parsed.workoutSets;
 const cardio=parsed.schemaVersion===1?[]:parsed.cardioIntervals;
 const exercises=parsed.schemaVersion===1?initialExercises:parsed.exercises;
 const foods=parsed.schemaVersion===3?parsed.foods:[];
 const foodLogs=parsed.schemaVersion===3?parsed.foodLogs:[];
 const waterLogs=parsed.schemaVersion===3?parsed.waterLogs:[];
 const unique=(ids:string[])=>ids.length===new Set(ids).size;
 if(![parsed.sleep.map(r=>r.id),sessions.map(s=>s.id),sets.map(s=>s.id),exercises.map(e=>e.id),foodLogs.map(f=>f.id),waterLogs.map(w=>w.id)].every(unique))throw Error('Duplicate backup IDs.');
 const existingSessions=new Set((await db.workoutSessions.toArray()).map(x=>x.id));
 const existingExercises=new Set((await db.exercises.toArray()).map(x=>x.id));
 const existingFoods=new Set((await db.foods.toArray()).map(x=>x.id));
 const sessionIds=new Set([...existingSessions,...sessions.map(s=>s.id)]);
 const exerciseIds=new Set([...existingExercises,...exercises.map(e=>e.id)]);
 const foodIds=new Set([...existingFoods,...foods.map(f=>f.id)]);
 if(sets.some(s=>!sessionIds.has(s.sessionId)||!exerciseIds.has(s.exerciseId))||cardio.some(c=>!sessionIds.has(c.sessionId))||foodLogs.some(f=>!foodIds.has(f.foodId)))throw Error('Backup has orphan records.');
 let addedSleep=0;let addedSessions=0;
 await db.transaction('rw',[db.sleep,db.preferences,db.exercises,db.workoutSessions,db.workoutSets,db.cardioIntervals,db.foods,db.foodLogs,db.waterLogs,db.nutritionPrefs],async()=>{
  // The merge guard does not remove or modify any existing record.
  const merge=async(table:any,rows:{id:string}[])=>{
   const ids=new Set((await table.toArray() as {id:string}[]).map(x=>x.id));
   let added=0;
   for(const row of rows)if(!ids.has(row.id)){
    await table.add(row);ids.add(row.id);added++;
   }
   return added;
  };
  await merge(db.exercises,exercises);
  await merge(db.foods,foods);
  const existingDates=new Set((await db.sleep.toArray()).map(x=>x.sleepDate));
  const sleepRows=parsed.sleep.filter(x=>!existingDates.has(x.sleepDate));
  addedSleep=await merge(db.sleep,sleepRows);
  addedSessions=await merge(db.workoutSessions,sessions);
  await merge(db.workoutSets,sets);
  await merge(db.cardioIntervals,cardio);
  await merge(db.foodLogs,foodLogs);
  await merge(db.waterLogs,waterLogs);
  if(!await db.preferences.get('main'))await db.preferences.put(parsed.preferences);
  if(parsed.schemaVersion===3&&!await db.nutritionPrefs.get('main'))await db.nutritionPrefs.put(parsed.nutritionPrefs);
 });
 return {sleep:addedSleep,sessions:addedSessions};
}
export function downloadFile(name:string,blob:Blob){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const quote=(s:unknown)=>`"${String(s??'').replaceAll('"','""')}"`;
export async function exportCsv(){const list=await db.sleep.orderBy('sleepDate').toArray();const pref=await getPrefs();const cols=['sleepDate','bedtime','wakeup','bedMinutes','estimatedMinutes','sourceBed','sourceWake','isDemo','note'];const rows=list.map(r=>{const bed=r.wakeup?Math.round((Date.parse(r.wakeup)-Date.parse(r.bedtime))/60000):'';return [r.sleepDate,r.bedtime,r.wakeup??'',bed,typeof bed==='number'?Math.max(0,bed-pref.latencyMinutes):'',r.sourceBed,r.sourceWake??'',r.isDemo?'YES':'NO',r.note??''].map(quote).join(',');});downloadFile('daymark-sleep.csv',new Blob([[cols.join(','),...rows].join('\r\n')],{type:'text/csv;charset=utf-8'}));}
export async function exportWorkoutCsv(){
 const [sets,sessions,exercises,cardio]=await Promise.all([db.workoutSets.toArray(),db.workoutSessions.toArray(),db.exercises.toArray(),db.cardioIntervals.toArray()]);
 const byS=new Map(sessions.map(s=>[s.id,s]));const byE=new Map(exercises.map(e=>[e.id,e]));
 const cols=['sessionDate','sessionId','exercise','set','weight','unit','reps','kind','dropStages','supersetGroup','effort','completedAt','timingSource','isDemo'];
 const rows=sets.map(s=>[byS.get(s.sessionId)?.date,s.sessionId,byE.get(s.exerciseId)?.name,s.sequence,s.weight??'',s.unit,s.reps,s.setKind,JSON.stringify(s.dropStages),s.supersetGroupId??'',s.effort??'',s.timestampSource==='manual'?'':s.completedAt,s.timestampSource??'automatic',s.isDemo?'YES':'NO'].map(quote).join(','));
 downloadFile('daymark-workout-sets.csv',new Blob([[cols.join(','),...rows].join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const cardioCols=['sessionDate','sessionId','durationMinutes','speedKmh','inclinePercent','bodyWeightKg','isDemo'];
 const cardioRows=cardio.map(c=>[byS.get(c.sessionId)?.date,c.sessionId,c.durationMinutes,c.speedKmh,c.inclinePercent,c.bodyWeightKg??'',c.isDemo?'YES':'NO'].map(quote).join(','));
 downloadFile('daymark-cardio.csv',new Blob([[cardioCols.join(','),...cardioRows].join('\r\n')],{type:'text/csv;charset=utf-8'}));
}

export async function exportNutritionCsv(){
 const foods=await db.foodLogs.orderBy('date').toArray();const water=await db.waterLogs.orderBy('date').toArray();
 const header=['date','time','foodId','food','categories','portions','portionAmount','portionUnit','kcal','proteinG','carbsG','fatG','note'];
 const rows=foods.map(f=>[f.date,f.at,f.foodId,f.foodSnapshot.name,(f.foodSnapshot.categories??[]).join('; '),f.portions,f.foodSnapshot.portionAmount,f.foodSnapshot.portionUnit,f.foodSnapshot.calories*f.portions,f.foodSnapshot.protein*f.portions,f.foodSnapshot.carbs*f.portions,f.foodSnapshot.fat*f.portions,f.note].map(quote).join(','));
 downloadFile('daymark-nutrition.csv',new Blob([[header.join(','),...rows].join('\r\n')],{type:'text/csv;charset=utf-8'}));
 downloadFile('daymark-water.csv',new Blob([['date,time,amountMl',...water.map(w=>[w.date,w.at,w.amountMl].map(quote).join(','))].join('\r\n')],{type:'text/csv;charset=utf-8'}));
}
