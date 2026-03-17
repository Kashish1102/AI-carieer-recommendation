export default function Card({ title, children, className = '' }) {
  return (
    <div className={`glass rounded-2xl p-5 ${className}`}>
      {title && <h3 className="mb-3 font-display text-lg">{title}</h3>}
      {children}
    </div>
  );
}
