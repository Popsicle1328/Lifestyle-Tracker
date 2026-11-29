import type {FoodDefinition,FoodSnapshot} from './models';
const supported=new Set(['egg','bread','chicken','cheese','paneer','soy','white-rice','brown-rice','chapati','banana','milk','muesli','chocolate-oats','oats','mb-yeast-protein','amul-blueberry-protein']);
export default function FoodThumb({food,large=false}:{food:Pick<FoodDefinition,'imageKey'|'name'>|Pick<FoodSnapshot,'imageKey'|'name'>;large?:boolean}){
 const imageKey=food.imageKey;
 return <span className={`food-thumb ${large?'food-thumb-large':''}`} aria-hidden="true">{imageKey&&supported.has(imageKey)
  ?<img src={`${import.meta.env.BASE_URL}food/${imageKey}.webp`} alt="" loading="lazy" decoding="async" width="64" height="64"/>
  :<span className="food-thumb-fallback">🍽️</span>}</span>;
}
