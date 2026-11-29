

/** Original, scalable muscle pictograms used exclusively for the workout calendar. */
export const muscleSymbolNames:Record<string,string>={
 chest:'Chest',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',
 back:'Back',quads:'Quadriceps',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',
 core:'Core',cardio:'Cardio',other:'Other'
};

function Drawing({group}:{group:string}):JSX.Element{
 switch(group){
 case 'chest':return <><path d="M12 8 Q8 5 4 9 L4 17 Q8 20 12 16 Q16 20 20 17 L20 9 Q16 5 12 8Z"/><path d="M12 8 V16 M5 12 L10 14 M19 12 L14 14"/></>;
 case 'shoulders':return <><path d="M9 5 Q4 5 3 11 Q3 16 7 18 L11 13 M15 5 Q20 5 21 11 Q21 16 17 18 L13 13"/><path d="M10 7 Q12 9 14 7 M8 12 L10 14 M16 12 L14 14"/></>;
 case 'biceps':return <><path d="M5 18 Q8 19 10 15 L12 12 Q11 8 15 7 L18 5 Q20 6 20 9 L17 12 Q19 17 15 19 L11 21Z"/><path d="M12 12 Q15 11 17 14 M6 17 L9 18"/></>;
 case 'triceps':return <><path d="M5 6 L9 5 L12 9 L17 6 L20 9 L16 14 L17 19 L12 21 L7 18 L8 13Z"/><path d="M12 9 L12 19 M17 10 L14 13"/></>;
 case 'forearms':return <><path d="M5 5 L10 7 L12 11 L16 8 L20 10 L17 20 L12 22 L7 19Z"/><path d="M10 9 L11 18 M16 12 L14 19"/></>;
 case 'back':return <><path d="M12 4 L19 7 L22 13 L17 19 L12 22 L7 19 L2 13 L5 7Z"/><path d="M12 7 V21 M5 9 L10 14 M19 9 L14 14 M7 16 L10 18 M17 16 L14 18"/></>;
 case 'quads':return <><path d="M7 3 L11 5 L11 20 L7 22 L4 18 L5 8Z M13 5 L17 3 L19 8 L20 18 L17 22 L13 20Z"/><path d="M8 9 L9 18 M16 9 L15 18"/></>;
 case 'hamstrings':return <><path d="M5 4 Q9 3 11 7 L10 20 L7 22 L5 15Z M19 4 Q15 3 13 7 L14 20 L17 22 L19 15Z"/><path d="M8 8 L7 16 M16 8 L17 16"/></>;
 case 'glutes':return <><path d="M12 6 Q7 3 4 8 Q3 16 10 20 L12 17 Q14 20 17 20 Q21 17 20 10 Q19 4 12 6Z"/><path d="M12 8 V16 M6 12 Q9 13 10 17 M18 12 Q15 13 14 17"/></>;
 case 'calves':return <><path d="M6 4 Q11 6 11 12 L9 21 L6 21 L3 12Z M18 4 Q13 6 13 12 L15 21 L18 21 L21 12Z"/><path d="M6 9 L8 16 M18 9 L16 16"/></>;
 case 'core':return <><rect x="7" y="3" width="10" height="18" rx="4"/><path d="M12 4 V20 M7 9 H17 M7 15 H17"/></>;
 case 'cardio':return <><path d="M12 21 L4 13 Q1 8 5 5 Q9 2 12 7 Q15 2 19 5 Q23 8 20 13Z"/><path d="M4 13 H8 L10 10 L13 16 L15 13 H20"/></>;
 default:return <><path d="M4 9 H7 V15 H4Z M17 9 H20 V15 H17Z M7 12 H17 M2 7 V17 M22 7 V17"/></>;
 }
}
export default function MuscleSymbol({group,size=16}:{group:string;size?:number}){
 return <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><Drawing group={group}/></svg>;
}
