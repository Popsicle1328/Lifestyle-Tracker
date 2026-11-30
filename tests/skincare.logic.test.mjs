import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activeNightKey, calendarMonth, completedStreak, countCompletedForMonth,
  dateKey, isCompleted, lastSevenCount, parseNight, shiftNight, validRecord
} from '../src/skincare/logic.js';

const rows = {
  '2026-11-28':{night:'2026-11-28',status:'done'},
  '2026-11-29':{night:'2026-11-29',status:'done'}
};

test('completion only; every absent date is unmarked',()=>{
  assert.equal(isCompleted('2026-11-28',rows),true);
  assert.equal(isCompleted('2026-11-27',rows),false);
  assert.equal(isCompleted('2026-12-20',rows),false);
  assert.equal(isCompleted('2026-11-27',{'2026-11-27':{night:'2026-11-27',status:'missed'}}),false);
});

test('dates are strict and shifts handle month boundaries',()=>{
  assert.equal(dateKey(parseNight('2026-11-30')),'2026-11-30');
  assert.equal(shiftNight('2026-11-30',1),'2026-12-01');
  assert.equal(shiftNight('2026-03-01',-1),'2026-02-28');
  assert.equal(shiftNight('2028-03-01',-1),'2028-02-29');
  assert.throws(()=>parseNight('2026-02-30'));
  assert.throws(()=>parseNight('2026-2-3'));
});

test('before 4 AM counts for the preceding evening',()=>{
  assert.equal(activeNightKey(new Date(2026,10,30,3,59)),'2026-11-29');
  assert.equal(activeNightKey(new Date(2026,10,30,4,0)),'2026-11-30');
});

test('month is Monday-first with gray padding days',()=>{
  const grid = calendarMonth(2026,10);
  assert.equal(grid.length%7,0);
  assert.equal(grid[0].night,'2026-10-26');
  assert.equal(grid.find(d=>d.night==='2026-11-01')?.inMonth,true);
  assert.equal(grid.find(d=>d.night==='2026-10-31')?.inMonth,false);
  assert.equal(grid.filter(d=>d.inMonth).length,30);
});

test('only marked completions count toward monthly and weekly stats',()=>{
  assert.equal(countCompletedForMonth(2026,10,rows),2);
  assert.equal(countCompletedForMonth(2026,11,rows),0);
  assert.equal(lastSevenCount(rows,'2026-11-30'),2);
});

test('streak counts yesterday until tonight is marked, not arbitrary gray days',()=>{
  assert.equal(completedStreak(rows,'2026-11-30'),2);
  assert.equal(completedStreak({...rows,'2026-11-30':{night:'2026-11-30',status:'done'}},'2026-11-30'),3);
  assert.equal(completedStreak(rows,'2026-12-02'),0);
});

test('backup only accepts valid completed date records',()=>{
  assert.equal(validRecord({night:'2026-11-30',status:'done'}),true);
  assert.equal(validRecord({night:'2026-11-30',status:'missed'}),false);
  assert.equal(validRecord({night:'2026-02-30',status:'done'}),false);
  assert.equal(validRecord({night:'../../secret',status:'done'}),false);
});
