export default function Skeleton({ className = "", ...props }) {
  return <div className={`skeleton rounded-xl ${className}`} {...props} />;
}
