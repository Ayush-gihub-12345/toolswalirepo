/** The sheet every tool puts its answer on, under the fields. The look is .qt-out in app/qubittools.css. */
export default function Result({ title = "Result", actions, children, className = "", ...props }) {
  return (
    <section aria-label={typeof title === "string" ? title : "Result"} aria-live="polite" className={`qt-out ${className}`} {...props}>
      <header className="qt-out-head"><h2>{title}</h2>{actions}</header>
      <div className="qt-out-body">{children}</div>
    </section>
  );
}

/** What stands in the answer's place until there is one. */
export const Waiting = ({ children, ...props }) => <p className="qt-wait" {...props}>{children}</p>;
