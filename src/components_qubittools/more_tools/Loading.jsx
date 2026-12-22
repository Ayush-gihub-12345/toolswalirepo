// While a tool's code loads: the rough shape of a tool instead of a line of text.
export default function Loading() {
  return (
    <div role="status" className="grid gap-3" aria-live="polite">
      <span className="sr-only">Loading the tool...</span>
      <div className="skeleton h-44 rounded-2xl" />
      <div className="skeleton h-11 w-40 rounded-full" />
    </div>
  );
}
