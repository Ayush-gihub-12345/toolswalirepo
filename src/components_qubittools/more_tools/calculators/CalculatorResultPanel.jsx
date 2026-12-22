/** Where a calculator shows its answer. */
export default function CalculatorResultPanel({ children }) {
  return (
    <section className="card min-w-0 p-5" aria-live="polite">
      <h2 className="mb-4 text-lg font-bold">Answer</h2>
      {children}
    </section>
  );
}
