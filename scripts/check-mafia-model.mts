import assert from 'node:assert/strict';
import {deal,defaultConfig,initial,parseData,validate} from '../src/mafia/model.ts';
import {originals} from '../src/mafia/library.ts';

const config=defaultConfig();
config.names=['A','B','C','D','E','F'];
assert.equal(validate(config,originals),true,'valid exact role and player counts');
assert.equal(deal(config,originals).roles.length,config.names.length,'one card per player');
assert.equal(new Set(deal(config,originals).roles.map(r=>r.id)).size,4,'duplicate role cards are allowed in a deck');
assert.equal(validate({...config,names:['A','A','C','D','E','F']},originals),false,'duplicate player names are rejected');
assert.equal(validate({...config,counts:{...config.counts,doctor:0}},originals),false,'missing cards are rejected');
assert.equal(validate({...config,counts:{...config.counts,doctor:2}},originals),false,'extra cards are rejected');
assert.equal(validate({...config,counts:{...config.counts,doctor:0,missing:1}},originals),false,'unknown roles are rejected');
const inactive=originals.map(r=>r.id==='doctor'?{...r,enabled:false}:r);
assert.equal(validate(config,inactive),false,'disabled roles cannot be selected');
const mafiaPositionCounts=Array(config.names.length).fill(0) as number[];
for(let trial=0;trial<500;trial++){
  const session=deal(config,originals);
  assert.equal(session.roles.length,config.names.length);
  assert.equal(session.roles.filter(r=>r.id==='mafia').length,1);
  mafiaPositionCounts[session.roles.findIndex(r=>r.id==='mafia')]++;
  assert.equal(new Set(session.roles.map(r=>r)).size,session.roles.length,'every dealt card is an independent object');
}
assert.ok(mafiaPositionCounts.every(n=>n>45&&n<125),`shuffle positions should be balanced over 500 rounds: ${mafiaPositionCounts}`);
const snapshot=initial();
assert.equal(snapshot.lang,'ar','Arabic is the default');
assert.equal(parseData(JSON.stringify(snapshot)).roles.length,originals.length,'backup round trip');
assert.throws(()=>parseData('{broken'),undefined,'invalid JSON is rejected');
const bad={...snapshot,lang:'fr'};
assert.throws(()=>parseData(JSON.stringify(bad)),undefined,'unsupported languages are rejected');
console.log('Mafia model checks passed: setup validation, exact role counts, independent cards, backup validation, and 500 shuffle rounds.');
