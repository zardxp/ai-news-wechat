import test from 'node:test';
import assert from 'node:assert/strict';
import { credit, summarize, dayNumber, nightEdition, isNight } from '../src/lib/reading.mjs';

test('北京时间夜报和夜间显示区间', () => {
  const t = Date.parse('2026-12-26T22:00:00+08:00');
  assert(!isNight(t-1));
  assert(isNight(t));
  assert(isNight(t+7200000));
  assert(!isNight(t+8*3600000));
  assert(nightEdition('2026-12-26T14:05:00Z'));
  assert(!nightEdition('2026-12-26T18:05:00+08:00'));
});

test('跨午夜拆分、去重、长时间挂起、连续天数与滚动汇总', () => {
  const m = Date.parse('2026-12-27T00:00:00+08:00');
  const d = dayNumber(m);
  const log = {};
  credit(log,'a',m-3000,m+2000);
  credit(log,'a',m+2000,m+7000);
  credit(log,'b',m,m+90000);
  assert.deepEqual(log,{[d-1]:{a:3000},[d]:{a:7000}});
  credit(log,'b',m-10*86400000,m-10*86400000+5000);
  const s = summarize(log,d);
  assert.equal(s.series.length,30);
  assert.equal(s.streak,2);
  assert.equal(s.series.slice(-7).reduce((a,b)=>a+b),10000);
  assert.equal(s.all,15000);
  assert.equal(s.titles,2);
  assert.equal(summarize({},d).all,0);
  assert.equal(summarize(log,d+2).streak,0);
});
