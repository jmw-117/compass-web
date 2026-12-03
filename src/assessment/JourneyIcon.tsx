const paths: Record<string, string> = {
  Profile:'M3 21v-8h5v8m2 0V3h9v18M13 7h3m-3 4h3m-3 4h3',
  Safety:'m12 2 8 3v6c0 5-5 9-8 11-3-2-8-6-8-11V5Zm-4 9 3 3 5-6',
  Questions:'M4 4h16v13H9l-5 4Zm4 5h8m-8 4h5', Review:'M4 6h3m4 0h9M4 12h3m4 0h9M4 18h3m4 0h9',
  Results:'M4 3v17h17M8 16v-4m5 4V8m5 8V5', STR:'m18 4-4 10-10 5 5-11Z',
  PRO:'M3 5h6v6H3Zm12 8h6v6h-6ZM9 8h6v5', DAT:'M3 6c0-4 18-4 18 0s-18 4-18 0Zm0 0v12c0 4 18 4 18 0V6M3 12c0 4 18 4 18 0',
  TEC:'M3 4h18v13H3Zm9 13v4m-5 0h10', PEO:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 9c0-9 14-9 14 0m0-16a4 4 0 0 1 0 8m2 2c3 1 4 3 4 6', MET:'M3 19h18M5 14l5-5 4 2 6-7',
};
export default function JourneyIcon({name}: {name: string}) {
  return <svg className="journey-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name === 'GOV' ? 'Safety' : name]}/></svg>;
}
