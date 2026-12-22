/** The heading over the fields, with a button that fills in sample numbers. */
export default function CalculatorInputHeader({ onSample }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-bold">Your details</h2>
      <button type="button" onClick={onSample} className="btn btn-soft btn-sm">Load example</button>
    </div>
  );
}
