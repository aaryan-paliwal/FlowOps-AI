export function Card({ children, className = "", interactive = true }) {
  return (
    <div className={`card-premium ${interactive ? "" : "card-static"} p-6 ${className}`}>
      {children}
    </div>
  );
}
