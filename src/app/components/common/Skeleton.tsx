export function Skeleton({ w, h, r = 8 }: { w?: number | string; h?: number | string; r?: number }) {
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: w ?? "100%",
        height: h ?? 14,
        borderRadius: r,
        background: "linear-gradient(90deg, var(--surface-2) 0%, #232A36 50%, var(--surface-2) 100%)",
        backgroundSize: "200% 100%",
        animation: "verdiktShimmer 1.4s linear infinite",
      }}
    >
      <style>{`@keyframes verdiktShimmer { 0% { background-position: 200% 0 } 100% { background-position: -200% 0 } }`}</style>
    </div>
  );
}
