/** Holds the space while an answer is on its way. */
export default function CalculatorResultSkeleton() {
  return (
    <div className="grid gap-3" role="status">
      <span className="sr-only">Working…</span>
      <div className="skeleton h-14 rounded-xl" />
      <div className="skeleton h-10 rounded-xl" />
    </div>
  );
}
