/** Missing dates never contribute zeros to a logged-day average. */
export function averageRecorded(values:readonly (number|null|undefined)[]):number|null{
 const numbers=values.filter((v):v is number=>typeof v==='number'&&Number.isFinite(v));
 return numbers.length?numbers.reduce((a,b)=>a+b,0)/numbers.length:null;
}
