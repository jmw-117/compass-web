/** @jsxImportSource ../i18n */
import bank from '../../docs/domain/question_bank.json';
import rules from '../../docs/domain/rules.json';

export default function MethodNote() {
  return <details className="answer-review"><summary>How your result is calculated</summary>
    <p>Each of the 14 answers describes a practice from 0 to 4. The two practices in each area count equally. Their weighted average is expressed out of 100.</p>
    <h4>Share of readiness score</h4>
    <ul className="score-weights">{bank.dimensions.map(d => <li key={d.id}><span>{d.description}</span><strong>{d.weight_pct}%</strong></li>)}</ul>
    <ul className="score-bands">{rules.scoring.band_names.map((name,i) => <li key={name}><strong>{rules.scoring.band_thresholds_eighths[i]! / 8}+</strong> {name}</li>)}</ul>
    <p>For example, scores of 2 and 4 in Strategy average 3 out of 4. That earns 11.25 of the 15 points available for Strategy.</p>
    <p>An uncertain answer could score anywhere from 0 to 4. Its weight widens your range. Check a recent record or example to narrow it.</p>
    <p>These weights and thresholds are provisional. Your answers describe organisational practices. Use-case guidance separately considers the risks of the work you propose. Neither is independent validation.</p>
  </details>;
}
