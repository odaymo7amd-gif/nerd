import { originals, type Role, type Lang } from './library';
export type Config = { names:string[]; counts:Record<string,number> };
export type BallotTarget = number|'skip';
export type Session = {id:string;date:string;config:Config;roles:Role[];index:number;ended:boolean;round:number;phase:'night'|'day';alive:boolean[];summary:string;ballots:(number|'skip')[];voteIndex:number};
export type Data = {version:1;lang:Lang;sound:boolean;volume:number;animation:boolean;roles:Role[];templates:{id:string;name:string;config:Config}[];history:Session[];active:Session|null};
export const initial = ():Data => ({version:1,lang:'ar',sound:false,volume:.3,animation:true,roles:structuredClone(originals),templates:[],history:[],active:null});
export const defaultConfig = ():Config => ({names:['','','','','',''],counts:{mafia:1,citizen:3,doctor:1,detective:1}});
export function validate(c:Config,roles:Role[]) {
  return c.names.length>=4 && c.names.length<=30 && c.names.every(n=>n.trim().length>0 && n.length<=40) && new Set(c.names.map(n=>n.trim().toLocaleLowerCase())).size===c.names.length && Object.entries(c.counts).every(([id,n])=>Number.isInteger(n)&&n>=0&&n<=30&&(!n||roles.some(r=>r.id===id&&r.enabled))) && Object.values(c.counts).reduce((a,b)=>a+b,0)===c.names.length;
}
export function shuffle<T>(items:T[]):T[] {
  const result=[...items];
  for(let i=result.length-1;i>0;i--){ const size=i+1,limit=Math.floor(4294967296/size)*size;let value:number;do{value=crypto.getRandomValues(new Uint32Array(1))[0];}while(value>=limit);const j=value%size;[result[i],result[j]]=[result[j],result[i]]; }
  return result;
}
export function deal(config:Config,roles:Role[]):Session {
  if(!validate(config,roles))throw new Error('Invalid configuration');
  const cards=Object.entries(config.counts).flatMap(([id,n])=>Array.from({length:n},()=>structuredClone(roles.find(r=>r.id===id)!)));
  return {id:crypto.randomUUID(),date:new Date().toISOString(),config:structuredClone(config),roles:shuffle(cards),index:0,ended:false,round:1,phase:'night',alive:config.names.map(()=>true),summary:'',ballots:[],voteIndex:0};
}
export function tallyBallots(ballots:BallotTarget[]) {
  const counts=new Map<BallotTarget,number>();
  for(const ballot of ballots)counts.set(ballot,(counts.get(ballot)||0)+1);
  const high=Math.max(0,...counts.values());
  return {counts,high,leaders:high?[...counts].filter(([,count])=>count===high).map(([target])=>target):[]};
}
export const storageKey='mafia-cards-premium-v1';
export function parseData(raw:string):Data {
  const d=JSON.parse(raw) as Data;
  if(d.version!==1||!['ar','en'].includes(d.lang)||typeof d.sound!=='boolean'||typeof d.animation!=='boolean'||!Number.isFinite(d.volume)||d.volume<0||d.volume>1||!Array.isArray(d.roles)||!Array.isArray(d.templates)||!Array.isArray(d.history))throw new Error('Invalid data');
  const textFields=['name','description','ability','instructions','win','notes'] as const;
  if(d.roles.length>200||new Set(d.roles.map(r=>r.id)).size!==d.roles.length||d.roles.some(r=>typeof r.id!=='string'||!['mafia','town','neutral'].includes(r.team)||!/^#[0-9a-f]{6}$/i.test(r.color)||typeof r.enabled!=='boolean'||typeof r.art!=='string'||(r.art!==''&&!(/^data:image\/(png|jpeg|webp);base64,/.test(r.art)||/^\/mafia\/[a-z0-9-]+\.svg$/.test(r.art)))||textFields.some(k=>!r[k]||typeof r[k].ar!=='string'||typeof r[k].en!=='string')))throw new Error('Invalid roles');
  for(const t of d.templates)if(typeof t.id!=='string'||typeof t.name!=='string'||!t.config||!Array.isArray(t.config.names)||!t.config.names.every(n=>typeof n==='string')||!t.config.counts)throw new Error('Invalid template');
  for(const s of [...d.history,...(d.active?[d.active]:[])]){
    s.ballots??=[];s.voteIndex??=0;
    if(!s.config||!Array.isArray(s.config.names)||!Array.isArray(s.roles)||s.roles.length!==s.config.names.length||!Array.isArray(s.alive)||s.alive.length!==s.roles.length||!Number.isInteger(s.index)||s.index<0||s.index>s.roles.length||typeof s.ended!=='boolean'||!['day','night'].includes(s.phase)||!Array.isArray(s.ballots)||!Number.isInteger(s.voteIndex)||s.voteIndex!==s.ballots.length||s.ballots.length>s.alive.filter(Boolean).length||s.voteIndex>s.alive.filter(Boolean).length||s.ballots.some(v=>v!=='skip'&&(!Number.isInteger(v)||v<0||v>=s.roles.length))||!s.roles.every(r=>r.name?.ar&&r.name?.en&&r.ability?.ar&&r.ability?.en))throw new Error('Invalid session');
  }
  return d;
}
