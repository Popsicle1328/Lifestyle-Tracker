import type {NutritionPrefs} from './models';

export type AutoTargetKey='proteinTarget'|'calorieTarget'|'waterTargetMl';
export type TargetModeKey='proteinTargetMode'|'calorieTargetMode'|'waterTargetMode';
export const TARGET_RATIOS={proteinGPerKg:1.7,caloriesPerKg:30.8,waterMlPerKg:40} as const;
export type ResolvedTargets={bodyWeightKg:number;protein:number;calories:number;waterMl:number;modes:Record<AutoTargetKey,'auto'|'custom'>};
export const targetModeKey:Record<AutoTargetKey,TargetModeKey>={proteinTarget:'proteinTargetMode',calorieTarget:'calorieTargetMode',waterTargetMl:'waterTargetMode'};
export function resolveTargets(prefs:NutritionPrefs):ResolvedTargets{
 const weight=Number.isFinite(prefs.bodyWeightKg)&&Number(prefs.bodyWeightKg)>0?Number(prefs.bodyWeightKg):60;
 const automatic:Record<AutoTargetKey,number>={
  proteinTarget:Math.round(weight*TARGET_RATIOS.proteinGPerKg*10)/10,
  calorieTarget:Math.round(weight*TARGET_RATIOS.caloriesPerKg),
  waterTargetMl:Math.round(weight*TARGET_RATIOS.waterMlPerKg)
 };
 const modes={} as Record<AutoTargetKey,'auto'|'custom'>;
 const value={} as Record<AutoTargetKey,number>;
 for(const key of Object.keys(automatic) as AutoTargetKey[]){
  const configuredMode=prefs[targetModeKey[key]];
  const manual=prefs[key];
  // Backward compatibility: a non-null legacy goal with no mode remains an override.
  const mode=configuredMode??(manual===null||manual===undefined?'auto':'custom');
  modes[key]=mode;
  value[key]=mode==='custom'&&manual!==null&&manual!==undefined&&manual>0?manual:automatic[key];
 }
 return {bodyWeightKg:weight,protein:value.proteinTarget,calories:value.calorieTarget,waterMl:value.waterTargetMl,modes};
}
export const percentOf=(value:number,target:number)=>target>0?Math.max(0,100*value/target):0;
export function sleepBar(minutes:number|null){
 if(minutes===null||!Number.isFinite(minutes))return {percent:0,tone:'empty' as const};
 const hours=minutes/60;
 const tone=hours<7||hours>10?'red':hours<8?'yellow':'green';
 return {percent:Math.max(0,Math.min(100,(hours/12)*100)),tone};
}
