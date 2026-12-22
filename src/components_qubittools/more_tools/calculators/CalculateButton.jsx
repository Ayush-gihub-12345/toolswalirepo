/** The main button of a calculator. */
export default function CalculateButton({ onClick, calculating }) {
  return <button type="button" onClick={onClick} disabled={calculating} className="btn btn-primary btn-lg mt-6 w-full">{calculating ? "Working…" : "Calculate"}</button>;
}
