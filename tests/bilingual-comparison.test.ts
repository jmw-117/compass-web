import test from 'node:test';
import assert from 'node:assert/strict';
import bank from '../docs/domain/question_bank.json' with {type:'json'};
import tech from '../docs/domain/technical_extension.json' with {type:'json'};
import probes from '../docs/domain/probes.json' with {type:'json'};
import actions from '../docs/domain/action_catalog.json' with {type:'json'};
import da from '../src/i18n/da.json' with {type:'json'};
import {t,prepareDanish,setLanguage} from '../src/i18n/locale.ts';
import {areaIds,change,gap,groupRange,mergeSamples,method,readSnapshot} from '../src/assessment/comparison.ts';

test('every core, technical and safety question, option, action and completion criterion has authored Danish copy', async()=>{
  const sources=[...bank.questions.flatMap(q=>[q.prompt,...q.options.map(o=>o.label)]),
    ...[...tech.questions,...tech.quick_checks].flatMap(q=>[q.prompt,...q.choices.map(o=>o.label)]),
    ...probes.rules.flatMap(q=>[q.prompt,...q.choices??[]]),
    ...actions.actions.flatMap(a=>[a.title,a.validation])];
  assert.equal(t(sources[0]!),sources[0]);
  await prepareDanish();
  assert.equal(t(sources[0]!), sources[0]);
  setLanguage('da');
  for(const source of sources){assert.ok(Object.hasOwn(da,source),source);assert.notEqual(t(source),source,source);}
  assert.equal(t('The score is in the Established band.'),'Resultatet ligger på niveauet ”Veletableret”.');
  setLanguage('en');
  assert.equal(t(sources[0]!),sources[0]);
});

test('team comparisons keep uncertainty, role, cohort, version and duplicate boundaries',()=>{
  const template={format:'compass-comparison-v1',scope:'Operations',round:'Spring',role:'manager',method,date:'2026-12-03',reference:'SELF-123456',
    areas:Object.fromEntries(areaIds.map(id=>[id,{lower:50,upper:75}]))};
  const a=readSnapshot(template),b=readSnapshot({...template,reference:'SELF-678901',role:'employee'});
  assert.equal(mergeSamples([a],[a,b]).length,2);
  assert.throws(()=>mergeSamples([a],[{...b,scope:'Sales'}]));
  assert.throws(()=>readSnapshot({...template,method:'old'}));
  assert.throws(()=>readSnapshot({...template,areas:{}}));
  assert.deepEqual(groupRange([a,b],'STR'),{lower:50,upper:75});
  assert.deepEqual(gap({lower:30,upper:50},{lower:40,upper:70}),{lower:0,upper:40});
  assert.equal(change({lower:10,upper:30},{lower:0,upper:8}),'Narrower gap');
  assert.equal(change({lower:0,upper:30},{lower:10,upper:20}),'Uncertain change');
  assert.equal(change(undefined,{lower:0,upper:0}),'Insufficient evidence');
});
