/**
 * Quantity entry for Daymark foods. Database records continue to store the
 * original number of reference servings, so historic logs and backups retain
 * their meaning even when the UI accepts total grams or millilitres.
 */
import type {FoodDefinition,FoodSnapshot} from './models';

type FoodReference = Pick<FoodDefinition, 'portionAmount' | 'portionUnit'> | Pick<FoodSnapshot, 'portionAmount' | 'portionUnit'>;

/** Includes the two legacy branded units already saved in existing browsers. */
export function measuredUnit(food:FoodReference):'g'|'mL'|null {
 const unit=food.portionUnit.trim().toLowerCase().replace(/\s+/g,' ');
 if(unit==='g'||unit==='gram'||unit==='grams'||unit==='g scoop')return 'g';
 if(unit==='ml'||unit==='millilitre'||unit==='milliliter'||unit==='millilitres'||unit==='milliliters'||unit==='ml bottle')return 'mL';
 return null;
}

/** Quantity visible to the user, converted from stored reference servings. */
export function quantityFromServings(food:FoodReference,servings:number):number {
 return measuredUnit(food)?servings*food.portionAmount:servings;
}

/** Reference servings stored in FoodLog.portions; never store raw grams as servings. */
export function servingsFromQuantity(food:FoodReference,quantity:number):number {
 if(!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(food.portionAmount)||food.portionAmount<=0)return NaN;
 return measuredUnit(food)?quantity/food.portionAmount:quantity;
}

export function suggestedInputQuantity(food:FoodReference):number {
 const unit=measuredUnit(food);
 if(unit==='g')return food.portionAmount===1?100:food.portionAmount;
 if(unit==='mL')return food.portionAmount<=100?250:food.portionAmount;
 return 1;
}

export function quantityInputLabel(food:FoodReference):string {
 const unit=measuredUnit(food);
 return unit?`Total quantity (${unit})`:'Portions / units';
}

export function formattedFoodQuantity(food:FoodReference,servings:number):string {
 const unit=measuredUnit(food);
 const quantity=quantityFromServings(food,servings);
 const fmt=Number(quantity.toFixed(2)).toLocaleString('en-IN',{maximumFractionDigits:2});
 return unit?`${fmt} ${unit}`:`${fmt} × ${food.portionAmount} ${food.portionUnit}`;
}
