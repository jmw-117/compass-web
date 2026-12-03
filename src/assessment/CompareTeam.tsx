/** @jsxImportSource ../i18n */
import {useState, type ChangeEvent} from 'react';
import {areaIds, change, gap, groupRange, mergeSamples, method, readSnapshot, type Role, type Snapshot} from './comparison';
import {dimensionRows, getDimensionLabel} from '../domain/dimension-display';
import type {ReadinessResult} from '../domain/evaluate';
import {language} from '../i18n/locale';
import {nairobiDate} from '../report/report-date';

function rangeText(range?:{lower:number;upper:number}) {
  if (!range) return '—';
  const lower = Math.floor(range.lower), upper = Math.ceil(range.upper);
  return lower === upper ? String(lower) : lower+'–'+upper;
}

export default function CompareTeam({assessmentId,result}:{assessmentId:string;result:ReadinessResult}) {
  const [scope,setScope]=useState(''), [round,setRound]=useState(''), [role,setRole]=useState<Role>('employee');
  const [samples,setSamples]=useState<Snapshot[]>([]), [notice,setNotice]=useState('');
  const [selected,setSelected]=useState(''), [previous,setPrevious]=useState('');
  const rounds=[...new Set(samples.map(s=>s.round))];
  const active=rounds.includes(selected)?selected:rounds[rounds.length-1];
  const current=samples.filter(s=>s.round === active);
  const prior=samples.filter(s=>s.round === previous && previous!==active);
  const managers=current.filter(s=>s.role==='manager'), employees=current.filter(s=>s.role==='employee');
  function download() {
    const sample = readSnapshot({format:'compass-comparison-v1',method,reference:assessmentId,date:nairobiDate(),scope,round,role,
      areas:Object.fromEntries(dimensionRows(result.dimensions).map(s=>[s.dimension,{lower:s.lower,upper:s.upper}]))});
    const url=URL.createObjectURL(new Blob([JSON.stringify(sample)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url; link.download='Compass-'+(language()==='da-DK'?'sammenligning':'comparison')+'-'+sample.date+'-'+sample.reference.slice(-6)+'.json';
    document.body.append(link); link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
    setNotice('Comparison file prepared.');
  }
  async function importFiles(e:ChangeEvent<HTMLInputElement>) {
    const files=Array.from(e.target.files??[]); e.target.value='';
    try {
      if (!files.length) return;
      if (files.length>100 || files.some(f=>f.size>12000)) throw Error('Choose up to 100 small Compass comparison files.');
      const next=await Promise.all(files.map(async f=>readSnapshot(JSON.parse(await f.text()))));
      const merged=mergeSamples(samples,next);setSamples(merged);setNotice('Comparison updated.');
    } catch(error) {setNotice(error instanceof SyntaxError?'Invalid comparison file.':error instanceof Error?error.message:'Invalid comparison file.');}
  }
  return <details className="team-comparison answer-review"><summary>Compare assessments</summary>
    <p>See where managers and employees experience the same work differently. Repeat the assessment in a later round to follow change.</p>
    <h4>Prepare your comparison file</h4>
    <p>Agree a team code and round label, such as Operations and Spring 2027. Use the same labels across participants. Leave names out.</p>
    <div className="comparison-fields"><label>Team code<input maxLength={60} value={scope} onChange={e=>setScope(e.target.value)}/></label>
      <label>Round label<input maxLength={60} value={round} onChange={e=>setRound(e.target.value)}/></label>
      <label>Your perspective<select value={role} onChange={e=>setRole(e.target.value as Role)}><option value="employee">Employee</option><option value="manager">Manager or owner</option></select></label></div>
    <p>The file contains your role, team and round labels, assessment reference, date and seven score ranges. Share it only with your chosen facilitator. Small groups can be identifiable.</p>
    <button className="button-secondary" disabled={!scope.trim() || !round.trim()} onClick={download}>Save snapshot</button>
    <h4>Compare a team</h4>
    <p>Open the team's comparison files together. Each assessment counts once. Files stay in this browser tab.</p>
    <label>Import snapshots<input type="file" accept=".json,application/json" multiple onChange={importFiles}/></label>
    <p role="status">{notice}</p>
    {samples.length>0 && <><h4 translate="no">{samples[0]?.scope}</h4><div className="comparison-fields">
      <label>Current round<select value={active} onChange={e=>setSelected(e.target.value)}>{rounds.map(r=><option key={r} value={r} translate="no">{r}</option>)}</select></label>
      <label>Earlier round<select value={previous===active?'':previous} onChange={e=>setPrevious(e.target.value)}><option value="">Skip</option>{rounds.filter(r=>r!==active).map(r=><option key={r} value={r} translate="no">{r}</option>)}</select></label></div>
      <p>Managers: {managers.length} · Employees: {employees.length}</p>
      {prior.length>0 && <p>Earlier round: {prior.filter(s=>s.role==='manager').length} managers · {prior.filter(s=>s.role==='employee').length} employees</p>}
      <p>Numbers are group averages out of 100. The gap is the absolute difference in percentage points. Ranges preserve uncertainty. Different respondents can affect comparisons over time.</p>
      <div className="comparison-table" tabIndex={0}><table><thead><tr><th>Area</th><th>Managers</th><th>Employees</th><th>Gap</th>{prior.length>0 && <th>Change</th>}</tr></thead><tbody>{areaIds.map(id=>{
        const m=groupRange(managers,id),e=groupRange(employees,id),g=gap(m,e);
        const old=gap(groupRange(prior.filter(s=>s.role==='manager'),id),groupRange(prior.filter(s=>s.role==='employee'),id));
        return <tr key={id}><th>{getDimensionLabel(id)}</th><td>{rangeText(m)}</td><td>{rangeText(e)}</td><td>{rangeText(g)}</td>{prior.length>0 && <td>{change(old,g)}</td>}</tr>;
      })}</tbody></table></div><button className="button-secondary" onClick={()=>{setSamples([]);setPrevious('');setSelected('');setNotice('Comparison cleared.');}}>Clear comparison</button></>}
  </details>;
}
