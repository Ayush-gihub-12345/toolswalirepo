import Result from "../../../Result.jsx";
import { sentence } from "../sentence";

const HIDE = new Set(["table", "breakdown", "series", "_schedule"]);

/** The answer of the loan calculators: the first number large, the others as tiles. */
export default function LoanAnswer({ result, children }) {
  const [top, ...rest] = Object.entries(result || {}).filter(([k]) => !HIDE.has(k));
  return (
    <Result>
      {top ? (
        <div className="qt-sheet">
          <div className="qt-lead"><p>{sentence(top[0])}</p><p className="text-4xl text-[var(--tool)]">{top[1]}</p></div>
          <dl className="qt-facts">{rest.map(([k, v]) => <div key={k} className="qt-fact"><dt>{sentence(k)}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      ) : <p className="text-muted">{children}</p>}
    </Result>
  );
}
