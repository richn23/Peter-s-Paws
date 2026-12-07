// Friendly messages while something loads, or if it fails.

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <p role="status" className="px-4 py-10 text-center text-[15px] italic text-moss">
      {label}
    </p>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mx-4 mt-6 flex flex-col items-center gap-3 rounded-[18px] border border-line bg-white px-6 py-8 text-center">
      <p className="text-[15px] text-ink">Sorry, something went wrong.</p>
      <p className="text-[13px] text-moss">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="h-11 rounded-full bg-leaf px-5 font-semibold text-jasmine">
          Try again
        </button>
      )}
    </div>
  );
}
