import assert from 'node:assert/strict';
import {deal,defaultConfig,initial,parseData,tallyBallots,validate} from '../src/mafia/model.ts';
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
const tied=tallyBallots([0,1,0,1,'skip']);
assert.deepEqual(tied.leaders,[0,1],'ties remain unresolved for host review');
assert.equal(tied.counts.get('skip'),1,'abstentions are counted privately');
assert.deepEqual(tallyBallots([2,2,'skip']).leaders,[2],'one unique elimination leader is detected');
const inProgress=deal(config,originals);inProgress.phase='day';inProgress.ballots=[0,'skip'];inProgress.voteIndex=2;
const resumed=parseData(JSON.stringify({...snapshot,active:inProgress}));
assert.equal(resumed.active?.voteIndex,2,'private ballot progress survives closing and reopening');
console.log('Mafia checks passed: setup, exact roles, 500 shuffles, backup validation, resumable private ballots, ties, and abstentions.');
