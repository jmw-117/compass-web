import bank from '../../docs/domain/question_bank.json' with {type:'json'};
import rules from '../../docs/domain/rules.json' with {type:'json'};
export const areaIds = bank.dimensions.map(area => area.id);
export type Role = 'manager' | 'employee';
type Interval = {lower:number; upper:number};
export type Snapshot = {
  format: 'compass-comparison-v1'; method: string; reference:string; date:string;
  scope:string; round:string; role:Role; areas: Record<string,Interval>;
};
export const method = bank.version + '/' + rules.version;
const validLabel = (s:unknown):s is string => typeof s === 'string' && !!s.trim() && s.length <= 60;
export function readSnapshot(value:unknown):Snapshot {
  if (!value || typeof value !== 'object') throw Error('Invalid comparison file.');
  const s = value as Partial<Snapshot>;
  if (s.format !== 'compass-comparison-v1' || s.method !== method) throw Error('Incompatible comparison file.');
  if (!validLabel(s.scope) || !validLabel(s.round) || !/^SELF-[A-Z0-9-]{6,48}$/.test(String(s.reference)) ||
      typeof s.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date) || !Number.isFinite(Date.parse(s.date)) ||
      !['manager','employee'].includes(String(s.role)) || !s.areas) throw Error('Invalid comparison file.');
  const areas: Record<string,Interval> = {};
  for (const id of areaIds) {
    const v = s.areas[id];
    if (!v || !Number.isFinite(v.lower) || !Number.isFinite(v.upper) || v.lower < 0 || v.upper > 100 || v.upper < v.lower) throw Error('Invalid area scores.');
    areas[id] = {lower:v.lower,upper:v.upper};
  }
  return {format:s.format,method,reference:s.reference!,date:s.date,scope:s.scope.trim(),round:s.round.trim(),role:s.role!,areas};
}
export function mergeSamples(existing:Snapshot[], incoming:Snapshot[]) {
  const result = new Map(existing.map(s=>[s.reference,s]));
  for (const s of incoming) {
    if (result.size && result.values().next().value?.scope !== s.scope) throw Error('Choose files with the same team code.');
    result.set(s.reference,s);
  }
  return Array.from(result.values());
}
export function groupRange(samples: Snapshot[], id:string):Interval | undefined {
  if (!samples.length) return;
  return {lower:samples.reduce((n,s)=>n+s.areas[id]!.lower,0)/samples.length,
    upper:samples.reduce((n,s)=>n+s.areas[id]!.upper,0)/samples.length};
}
// Absolute difference between two intervals. Overlapping ranges allow a zero gap.
export function gap(a?: Interval, b?: Interval):Interval | undefined {
  if (!a || !b) return;
  return {lower:Math.max(0,a.lower-b.upper,b.lower-a.upper),upper:Math.max(a.upper-b.lower,b.upper-a.lower)};
}
export function change(previous?:Interval,current?:Interval) {
  if (!previous || !current) return 'Insufficient evidence';
  if (current.upper < previous.lower) return 'Narrower gap';
  if (current.lower > previous.upper) return 'Wider gap';
  return current.upper === current.lower && previous.upper === previous.lower ? 'Same gap' : 'Uncertain change';
}
