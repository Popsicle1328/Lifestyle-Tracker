import type {KeyboardEvent} from 'react';

type FigureProps={back:boolean;colour:(region:string)=>string;selected:string;onSelect:(region:string)=>void};

const silhouetteLine='#9fb0bf';
const labelOf:Record<string,string>={
 shoulders:'shoulders',chest:'chest',biceps:'biceps',forearms:'forearms',core:'core',quads:'quadriceps',calves:'calves',
 back:'back',triceps:'triceps',glutes:'glutes',hamstrings:'hamstrings'
};

export default function AnatomyMap({back,colour,selected,onSelect}:FigureProps){
 const muscle=(id:string)=>( {
  fill:colour(id),
  stroke:selected===id?'#166b72':'rgba(255,255,255,.98)',
  strokeWidth:selected===id?3:1.55,
  strokeLinejoin:'round' as const,
  strokeLinecap:'round' as const
 });
 const clickable=(id:string)=>({
  role:'button' as const,
  tabIndex:0,
  'aria-label':`View ${labelOf[id]??id} training history`,
  onClick:()=>onSelect(id),
  onKeyDown:(e:KeyboardEvent<SVGGElement>)=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onSelect(id);}}
 });
 const selectedId=`selected-${back?'back':'front'}`;
 const bodyId=`body-${back?'back':'front'}`;
 return <svg className="anatomy-figure" viewBox="0 0 260 500" role="img" aria-label={back?'Interactive posterior muscle diagram':'Interactive anterior muscle diagram'}>
  <defs>
   <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0%" stopColor="#f8fbff"/>
    <stop offset="100%" stopColor="#dfe8f0"/>
   </linearGradient>
   <radialGradient id={selectedId} cx="50%" cy="20%" r="80%">
    <stop offset="0%" stopColor="rgba(255,255,255,.82)"/>
    <stop offset="100%" stopColor="rgba(255,255,255,0)"/>
   </radialGradient>
   <filter id="softShadow" x="-20%" y="-10%" width="140%" height="140%">
    <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1a3850" floodOpacity=".14"/>
   </filter>
  </defs>

  <ellipse cx="130" cy="486" rx="58" ry="8" fill="#d8e2ec" opacity=".52"/>

  <g filter="url(#softShadow)">
   <g fill={`url(#${bodyId})`} stroke={silhouetteLine} strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
    <path d="M110 44c0-14 9-24 20-24s20 10 20 24v19c0 13-9 24-20 24s-20-11-20-24z"/>
    <path d="M101 84c-12 3-22 10-29 20-10 13-14 28-15 45l4 55c1 13 7 24 16 32l8 8v35l7 93c1 12 3 33 5 56 1 11 10 20 21 20 12 0 21-9 22-21l7-90h6l7 90c1 12 10 21 22 21 11 0 20-9 21-20 2-23 4-44 5-56l7-93v-35l8-8c9-8 15-19 16-32l4-55c-1-17-5-32-15-45-7-10-17-17-29-20l-17-4c-7 10-17 16-29 16s-22-6-29-16z"/>
    <path d="M72 143c-13 9-20 24-22 40l-2 40c-1 15 1 29 6 42 3 7 12 11 19 8 7-2 12-8 12-16l2-37 8-43c2-13-2-26-11-34z"/>
    <path d="M188 143c13 9 20 24 22 40l2 40c1 15-1 29-6 42-3 7-12 11-19 8-7-2-12-8-12-16l-2-37-8-43c-2-13 2-26 11-34z"/>
    <path d="M48 264c-7 7-10 18-9 28 0 6 5 11 11 11 4 0 8-2 10-6l3-7 4 7c2 4 6 6 10 6 6 0 11-5 11-11 1-10-2-21-9-28l-10-10z"/>
    <path d="M212 264c7 7 10 18 9 28 0 6-5 11-11 11-4 0-8-2-10-6l-3-7-4 7c-2 4-6 6-10 6-6 0-11-5-11-11-1-10 2-21 9-28l10-10z"/>
    <path d="M111 78c5 8 12 12 19 12s14-4 19-12" fill="none"/>
    <path d="M112 53c-4-3-8-1-9 3m46-3c4-3 8-1 9 3" fill="none"/>
   </g>

   {back?(
    <>
     <g {...clickable('back')}>
      <path {...muscle('back')} d="M99 102c9 8 20 13 31 13s22-5 31-13l16 8c9 5 15 13 18 23l-4 26-17 17-12 28c-8 19-19 28-32 28s-24-9-32-28l-12-28-17-17-4-26c3-10 9-18 18-23z"/>
      <path fill={`url(#${selectedId})`} d="M99 102c9 8 20 13 31 13s22-5 31-13l16 8c9 5 15 13 18 23l-4 26-17 17-12 28c-8 19-19 28-32 28s-24-9-32-28l-12-28-17-17-4-26c3-10 9-18 18-23z" opacity={selected==='back'?0.95:0}/>
      <path fill="none" stroke="#ffffffbc" strokeWidth="1.2" d="M130 112v118M90 128c18 12 29 21 40 35m40-35c-18 12-29 21-40 35m-28 34c9 8 18 12 28 16m28-16c-9 8-18 12-28 16"/>
     </g>
     <g {...clickable('shoulders')}>
      <path {...muscle('shoulders')} d="M85 102c-14 1-25 9-30 22-4 10-3 21 4 30 5 6 12 10 20 11l19-31-1-24z"/>
      <path {...muscle('shoulders')} d="M175 102c14 1 25 9 30 22 4 10 3 21-4 30-5 6-12 10-20 11l-19-31 1-24z"/>
     </g>
     <g {...clickable('triceps')}>
      <path {...muscle('triceps')} d="M61 168c-8 13-12 28-13 47l10 18 15-10 11-45-8-18z"/>
      <path {...muscle('triceps')} d="M199 168c8 13 12 28 13 47l-10 18-15-10-11-45 8-18z"/>
     </g>
     <g {...clickable('forearms')}>
      <path {...muscle('forearms')} d="M49 220c-5 16-6 31-4 48l11 5 14-24-1-24-11-8z"/>
      <path {...muscle('forearms')} d="M211 220c5 16 6 31 4 48l-11 5-14-24 1-24 11-8z"/>
     </g>
     <g {...clickable('glutes')}>
      <path {...muscle('glutes')} d="M92 252c12-7 26-7 38 0v48c-18 10-35 7-45-8-5-7-6-15-5-24 2-7 6-12 12-16z"/>
      <path {...muscle('glutes')} d="M168 252c-12-7-26-7-38 0v48c18 10 35 7 45-8 5-7 6-15 5-24-2-7-6-12-12-16z"/>
     </g>
     <g {...clickable('hamstrings')}>
      <path {...muscle('hamstrings')} d="M92 302c12 6 24 8 38 7l-8 93-15 19-13-19-10-84z"/>
      <path {...muscle('hamstrings')} d="M168 302c-12 6-24 8-38 7l8 93 15 19 13-19 10-84z"/>
     </g>
     <g {...clickable('calves')}>
      <path {...muscle('calves')} d="M95 405c9-4 18-3 24 4 7 8 8 19 6 30l-7 24c-2 7-8 11-15 11-7 0-12-5-13-12l-2-26c-1-12 1-23 7-31z"/>
      <path {...muscle('calves')} d="M165 405c-9-4-18-3-24 4-7 8-8 19-6 30l7 24c2 7 8 11 15 11 7 0 12-5 13-12l2-26c1-12-1-23-7-31z"/>
     </g>
    </>
   ):(
    <>
     <g {...clickable('shoulders')}>
      <path {...muscle('shoulders')} d="M84 102c-13 2-24 10-29 22-4 10-3 21 4 29 5 6 13 10 21 10h11l8-30-2-24z"/>
      <path {...muscle('shoulders')} d="M176 102c13 2 24 10 29 22 4 10 3 21-4 29-5 6-13 10-21 10h-11l-8-30 2-24z"/>
     </g>
     <g {...clickable('chest')}>
      <path {...muscle('chest')} d="M100 113c9 7 19 11 30 11v49c-13 9-32 7-45-5-8-8-11-18-9-29 4-11 12-20 24-26z"/>
      <path {...muscle('chest')} d="M160 113c-9 7-19 11-30 11v49c13 9 32 7 45-5 8-8 11-18 9-29-4-11-12-20-24-26z"/>
      <path fill="none" stroke="#ffffffba" strokeWidth="1.25" d="M89 141c15 7 27 10 37 13m45-13c-15 7-27 10-37 13"/>
     </g>
     <g {...clickable('biceps')}>
      <path {...muscle('biceps')} d="M69 165c-11 10-17 24-17 39 0 11 5 19 14 24l15-8 6-39-10-17z"/>
      <path {...muscle('biceps')} d="M191 165c11 10 17 24 17 39 0 11-5 19-14 24l-15-8-6-39 10-17z"/>
     </g>
     <g {...clickable('forearms')}>
      <path {...muscle('forearms')} d="M53 220c-7 14-10 31-8 49l12 5 15-25-2-24-12-8z"/>
      <path {...muscle('forearms')} d="M207 220c7 14 10 31 8 49l-12 5-15-25 2-24 12-8z"/>
     </g>
     <g {...clickable('core')}>
      <path {...muscle('core')} d="M108 172c7 3 14 5 22 5s15-2 22-5l9 91c-7 10-18 15-31 15s-24-5-31-15z"/>
      <path fill="none" stroke="#ffffffb8" strokeWidth="1.15" d="M118 188h24m-27 26h30m-33 26h36m-18-63v87"/>
     </g>
     <g {...clickable('quads')}>
      <path {...muscle('quads')} d="M88 274c14-7 28-8 42-2l-8 125-16 20-16-20-12-103c-1-10 3-16 10-20z"/>
      <path {...muscle('quads')} d="M172 274c-14-7-28-8-42-2l8 125 16 20 16-20 12-103c1-10-3-16-10-20z"/>
      <path fill="none" stroke="#ffffffb6" strokeWidth="1.05" d="M104 287l6 101m46-101l-6 101"/>
     </g>
     <g {...clickable('calves')}>
      <path {...muscle('calves')} d="M95 405c9-5 18-5 25 0 7 5 10 14 10 26 0 12-3 23-8 33-3 6-8 10-15 10s-13-4-15-11c-4-10-6-21-5-33 1-11 4-20 8-25z"/>
      <path {...muscle('calves')} d="M165 405c-9-5-18-5-25 0-7 5-10 14-10 26 0 12 3 23 8 33 3 6 8 10 15 10s13-4 15-11c4-10 6-21 5-33-1-11-4-20-8-25z"/>
     </g>
    </>
   )}
  </g>

  <g fontSize="11" fontWeight="800" fill="#687d94" textAnchor="middle">
   <text x="130" y="497">{back?'BACK VIEW':'FRONT VIEW'}</text>
  </g>
 </svg>;
}
