type LoadingShimmerProps = {
  className?: string;
  label?: string;
};

export function LoadingShimmer({ className = "h-12 w-full rounded", label }: LoadingShimmerProps) {
  return <div className={`shimmer ${className}`} role={label ? "status" : undefined} aria-label={label}>{label ? <span className="sr-only">{label}</span> : null}</div>;
}

export function LoadingOverlay({ label = "Updating" }: { label?: string }) {
  return (
    <div className="absolute inset-0 z-10 flex items-start justify-center rounded-[inherit] bg-white/65 p-6 backdrop-blur-[1px]">
      <LoadingShimmer className="h-2 w-28 rounded-full" label={label} />
    </div>
  );
}

export function LoadingRows({ count = 3 }: { count?: number }) {
  return <div className="space-y-3 py-4" aria-label="Loading" role="status">{Array.from({ length: count }, (_, index) => <LoadingShimmer key={index} />)}<span className="sr-only">Loading</span></div>;
}
