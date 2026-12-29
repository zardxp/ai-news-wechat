import test from 'node:test';
import assert from 'node:assert/strict';
import { credit, isHomeBriefId, summarize, dayNumber, nightEdition, isNight } from '../src/lib/reading.mjs';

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
  credit(log,'c',m,m+45000);
  assert.equal(log[d].c,45000);
  credit(log,'20261229-home-briefs',m,m+20000);
  assert.equal(isHomeBriefId('20261229-home-briefs'),true);
  assert.equal(isHomeBriefId('20261229-some-article'),false);
  credit(log,'b',m-10*86400000,m-10*86400000+5000);
  const s = summarize(log,d);
  assert.equal(s.series.length,30);
  assert.equal(s.streak,2);
  assert.equal(s.series.slice(-7).reduce((a,b)=>a+b),75000);
  assert.equal(s.all,80000);
  assert.equal(s.titles,3);
  assert.equal(summarize({},d).all,0);
  assert.equal(summarize(log,d+2).streak,0);
});

import { combinedLog, mergeDevices } from '../src/lib/devices.mjs';
import { estimateMinutes, issueMinutes, publicationHour } from '../src/lib/estimate.mjs';

test('阅读时长仅作展示估算，不设上限限制', () => {
  const article = { title: '字'.repeat(250), sections: [] };
  assert.equal(estimateMinutes(article), 1);
  assert.equal(issueMinutes([article, { ...article, figure: {} }]), 3);
  assert.equal(publicationHour('2026-12-27T04:05:00+08:00'), '04');
  assert.equal(publicationHour('2026-12-27T22:05:00+08:00'), '22');
});

test('跨设备合并可重放，离线旧数据不会覆盖新记录', () => {
  const make = (id, ms) => ({version:1, devices:{[id.repeat(32)]:{20800:{'20261227-demo':ms}}}});
  const a = make('a',7000);
  const b = make('b',9000);
  const result = mergeDevices(a,b,a,make('a',1000),{version:1,devices:{['c'.repeat(32)]:{20800:{'20261229-home-briefs':15000}}}});
  assert.deepEqual(combinedLog(result), {20800:{'20261227-demo':16000,'20261229-home-briefs':15000}});
  assert.deepEqual(mergeDevices(result,result), result);
  assert.throws(() => mergeDevices(make('a',-2)));
});
