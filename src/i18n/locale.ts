let messages: Record<string,string> | undefined;
let phrases: RegExp | undefined;
let folded = new Map<string,string>();
export type Locale = 'en' | 'da';
let active: Locale = 'en';
export function language() { return active === 'da' ? 'da-DK' : 'en-GB'; }
export function setLanguage(locale: Locale) { active = locale; }
export async function prepareDanish() {
  if (messages) return;
  const catalog = (await import('./da.json', {with:{type:'json'}})).default;
  if (messages) return;
  folded = new Map(Object.entries(catalog).map(([en,da])=>[en.toLowerCase(),da]));
  const keys = Object.keys(catalog).sort((a,b)=>b.length-a.length);
  const escape = (s:string) => Array.from(s, c => '\\^$.*+?()[]{}|'.includes(c) ? '\\'+c : c).join('');
  phrases = new RegExp('(?<![\\p{L}\\p{N}_-])(?:'+keys.map(escape).join('|')+')(?![\\p{L}\\p{N}_-])','giu');
  messages = catalog;
}
/** Translate authored presentation copy. Respondent notes and canonical values bypass this layer. */
export function t(source:string):string {
  if (active === 'en' || !messages || !source.trim()) return source;
  const key = source.trim().replace(/\s+/g,' ');
  const exact = messages[key] ?? folded.get(key.toLowerCase());
  if (exact) return source.replace(source.trim(),()=>exact);
  const band = /^The score is in the (.+) band\.$/.exec(key);
  if (band) return 'Resultatet ligger på niveauet ”'+t(band[1]!)+'”.';
  const sameBand = /^This range sits within the (.+) band\.$/.exec(key);
  if (sameBand) return 'Hele intervallet ligger på niveauet ”'+t(sameBand[1]!)+'”.';
  const bands = /^This range spans the (.+) to (.+) bands;/.exec(key);
  if (bands) return 'Intervallet går fra ”'+t(bands[1]!)+'” til ”'+t(bands[2]!)+'”. Der kan ikke fastsættes ét niveau.';
  const lights = /^This range also reaches (\w+) territory\./.exec(key);
  if (lights) return 'Intervallet når også det '+({green:'grønne',amber:'gule',red:'røde'}[lights[1]!] ?? '')+' område. Signalet følger den nedre grænse, indtil de usikre svar er afklaret.';
  const edit = /^Edit Q(\d+)$/.exec(key);
  if (edit) return 'Ret spørgsmål '+edit[1];
  return phrases ? source.replace(phrases,match=>messages?.[match] ?? folded.get(match.toLowerCase()) ?? match) : source;
}
