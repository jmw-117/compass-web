/** @jsxImportSource ../i18n */
import type {dimensionRows} from '../domain/dimension-display';
export default function ReadinessChart({areas}:{areas:ReturnType<typeof dimensionRows>}) {
  const point=(index:number,percent:number,radius=74)=>{
    const radians=index*2*Math.PI/areas.length-Math.PI/2;
    return [165+Math.cos(radians)*radius*percent/100,108+Math.sin(radians)*radius*percent/100];
  };
  const polygon=(values:number[])=>values.map((n,i)=>point(i,n).join(',')).join(' ');
  const uncertain=areas.some(a=>a.lower!==a.upper);
  return <figure className="readiness-map"><svg viewBox="0 0 330 219" role="img" aria-label="Readiness across seven areas. Values are listed below.">
    {[25,50,75,100].map(n=><polygon key={n} points={polygon(areas.map(()=>n))} fill="none" stroke="#cbd4dd"/>)}
    {areas.map((a,i)=><path key={a.dimension} d={'M165 108 L'+point(i,100).join(' ')} stroke="#cbd4dd"/>)}
    {uncertain && <polygon points={polygon(areas.map(a=>a.upper))} fill="#cdd9e6" fillOpacity=".4" stroke="#586d83" strokeDasharray="4 3"/>}
    <polygon points={polygon(areas.map(a=>a.lower))} fill="#405d7a" fillOpacity=".25" stroke="#203d5b" strokeWidth="2"/>
    {areas.map((a,i)=>{ const [x,y]=point(i,100,90),[cx,cy]=point(i,a.lower);
      return <g key={a.dimension}><circle cx={cx} cy={cy} r="3" fill="#203d5b"/><text x={x} y={y} textAnchor={i===0?'middle':i<=3?'start':'end'} dominantBaseline="middle">{a.label}</text></g>;
    })}</svg><figcaption>{uncertain?'The dashed outline shows the highest possible scores while answers remain uncertain.':'The further a point sits from the centre, the stronger the reported practice.'}</figcaption></figure>;
}
