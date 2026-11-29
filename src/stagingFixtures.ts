import {format,subDays} from 'date-fns';
import type {SleepRecord,WorkoutSession,WorkoutSet,CardioInterval,FoodDefinition,FoodLog,WaterLog,LoadUnit} from './models';

/** Deterministic synthetic history: deliberately includes missed dates, outliers, supersets and dropsets. */
export function buildStagingFixtures(now:Date,foods:FoodDefinition[]){
 const sleep:SleepRecord[]=[];const workoutSessions:WorkoutSession[]=[];const workoutSets:WorkoutSet[]=[];
 const cardioIntervals:CardioInterval[]=[];const foodLogs:FoodLog[]=[];const waterLogs:WaterLog[]=[];
 const date=(d:Date)=>format(d,'yyyy-MM-dd');
 const clock=(d:Date,h:number,m:number)=>{const v=new Date(d);v.setHours(h,m,0,0);return v.toISOString()};
 const routine:[string,number,number,LoadUnit][][]=[
  [['flat_dumbbell_bench_press',20,11,'kg_each'],['dumbbell_overhead_press',12.5,10,'kg_each'],['dumbbell_lateral_raise',5,13,'kg_each'],['cable_triceps_pushdown',3,12,'machine_level']],
  [['wide_grip_lat_pulldown',4,11,'machine_level'],['seated_cable_row',4,12,'machine_level'],['biceps_curl',7.5,12,'kg_each'],['hammer_curl',7.5,11,'kg_each']],
  [['leg_press',90,13,'kg_total'],['seated_leg_curl',4,11,'machine_level'],['lying_leg_curl',3,10,'machine_level'],['bilateral_weighted_calf_raise',20,16,'kg_total']],
  [['dumbbell_overhead_press',12.5,10,'kg_each'],['dumbbell_lateral_raise',5,15,'kg_each'],['single_arm_preacher_curl',7.5,11,'kg_each'],['dumbbell_overhead_triceps_extension',10,12,'kg_total']],
 ];
 for(let offset=96;offset>=1;offset--){
  const day=subDays(now,offset),d=date(day);
  if(![6,15,34,49,73,84].includes(offset)){
   const late=offset%9===0;const bedtime=new Date(day);bedtime.setHours(late?0:22,late?30:25+(offset*7)%85,0,0);if(late)bedtime.setDate(bedtime.getDate()+1);
   const duration=[440,472,480,505,528,550,575,600][offset%8]+(offset%17===0?-115:0)+(offset%23===0?95:0);
   const wake=new Date(bedtime.getTime()+duration*60000);
   sleep.push({id:`stage-sleep-${d}`,sleepDate:d,bedtime:bedtime.toISOString(),wakeup:wake.toISOString(),createdAt:clock(day,12,0),updatedAt:clock(day,12,1),sourceBed:'manual',sourceWake:'manual',note:'SYNTHETIC TEST RECORD — not a personal sleep log',isDemo:true});
  }
  if(offset%2===0 && offset%13!==0){
   const sessionIndex=Math.floor(offset/2),group=routine[sessionIndex%routine.length];
   const sessionId=`stage-workout-${d}`,start=clock(day,17,30),end=clock(day,18,40);
   workoutSessions.push({id:sessionId,date:d,startedAt:start,endedAt:end,status:'completed',pauses:[],bodyWeightKg:60,notes:'SYNTHETIC TEST SESSION',createdAt:start,updatedAt:end,isDemo:true});
   group.forEach(([exerciseId,baseWeight,baseReps,unit],exerciseIndex)=>{
    for(let n=0;n<3;n++){
     const adjusted=unit==='machine_level'?Math.floor(sessionIndex/8)%3:sessionIndex%5===0?2.5:0;
     const weight=baseWeight+adjusted;const reps=Math.max(3,baseReps-n+(sessionIndex%4-1));
     const complete=new Date(day);complete.setHours(17,38+exerciseIndex*11+n*3,0,0);
     const drop=exerciseIndex===3 && n===2 && sessionIndex%4===0;
     const superset=exerciseIndex>=2 && sessionIndex%5===0?`stage-super-${sessionId}`:null;
     workoutSets.push({id:`stage-set-${d}-${exerciseIndex}-${n}`,sessionId,exerciseId,sequence:n+1,weight,reps,unit,
      completedAt:complete.toISOString(),startedAt:null,setKind:drop?'dropset':'working',dropStages:drop?[{weight:Math.max(1,weight-2.5),reps:5,unit,at:complete.toISOString()}]:[],
      supersetGroupId:superset,effort:n===2?'near_failure':'normal',notes:'SYNTHETIC TEST SET',isDemo:true,timestampSource:'manual'});
    }
   });
   if(offset%4===0){cardioIntervals.push({id:`stage-cardio-${d}`,sessionId,kind:'incline_treadmill',startedAt:clock(day,18,40),endedAt:clock(day,19,0),durationMinutes:20,speedKmh:3.8+offset%3*.3,inclinePercent:6+offset%4,bodyWeightKg:60,isDemo:true});}
  }
  if(offset%11!==0 && foods.length){
   // Multiple real-looking portions per logged day, with gaps to test missing-day averages.
   const choices=[0,2,4,5,7,10,12,15];
   for(let j=0;j<5;j++){
    const f=foods[choices[(offset+j*3)%choices.length]%foods.length];const portions=[0.5,1,1.5,2][(offset+j)%4];
    foodLogs.push({id:`stage-food-${d}-${j}`,date:d,foodId:f.id,portions,
     foodSnapshot:{name:f.name,portionAmount:f.portionAmount,portionUnit:f.portionUnit,calories:f.calories,protein:f.protein,carbs:f.carbs,fat:f.fat,categories:f.categories,imageKey:f.imageKey},
     at:clock(day,8+j*3,10),note:'SYNTHETIC TEST FOOD'});
   }
  }
  if(offset%10!==0){
   for(let k=0;k<4;k++)waterLogs.push({id:`stage-water-${d}-${k}`,date:d,amountMl:[200,350,500,650][(offset+k)%4],at:clock(day,8+k*4,15)});
  }
 }
 return {sleep,workoutSessions,workoutSets,cardioIntervals,foodLogs,waterLogs};
}
