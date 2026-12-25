import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
// Run the real offline validation without a DOM or a bundler (Node 22.14+).
const moduleUrl=name=>{
  const source=readFileSync(new URL('../src/sgb-v2/'+name+'.ts',import.meta.url),'utf8');
  const js=stripTypeScriptTypes(source).replace(/from '\.\.\/(\w+)'/g,(_,dep)=>"from '"+moduleUrl(dep)+"'");
  return 'data:text/javascript;base64,'+Buffer.from(js).toString('base64');
};
const {validateReproductionMutation:validate,validateLocalMutation:local}=await import(moduleUrl('offline/validation'));
const cow={id:'A',sex:'FEMALE',birthDate:'2019-01-01'};
const calf={id:'C',sex:'MALE',birthDate:'2024-06-01',motherId:'A'};
const active={id:'P',status:'CONFIRMED',cowId:'A',confirmedOn:'2025-01-01'};
function check(data,records={},kind='losses'){
 const entry={method:'POST',path:'/reproduction/'+kind,jsonBody:data};
 local(entry,null);
 validate(entry,{settings:{minimumCowMonths:12},candidates:[cow,calf],today:'2026-01-01',
   records:{births:[],losses:[],pregnancies:[],...records}});
}
const loss={entryMode:'DIRECT',cowId:'A',notes:'Desconocida',occurredOn:'2025-02-01'};
const birth={entryMode:'HISTORICAL',cowId:'A',occurredOn:calf.birthDate,existingCalfIds:['C'],calves:[],stillbornCount:0};
test('pérdida sin preñez',()=>check(loss));
test('protege una preñez abierta',()=>assert.throws(()=>check(loss,{pregnancies:[active]}),/Vincula/));
test('permite un antecedente anterior a la preñez',()=>check(birth,{pregnancies:[active]},'births'));
test('conserva el flujo con preñez',()=>check({pregnancyId:'P',notes:'Observada',occurredOn:loss.occurredOn},{pregnancies:[active]}));
test('rechaza duplicados',()=>assert.throws(()=>check(loss,{losses:[loss]}),/existe/));
test('rechaza fecha futura',()=>assert.throws(()=>check({...loss,occurredOn:'2028-01-01'}),/futura/));
test('rechaza cría repetida',()=>assert.throws(()=>check({...birth,existingCalfIds:['C','C']},{},'births'),/sola vez/));
test('rechaza vinculación con otra fecha',()=>assert.throws(()=>check({...birth,occurredOn:'2024-06-02'},{},'births'),/cría/));
