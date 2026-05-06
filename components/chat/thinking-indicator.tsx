export const ThinkingIndicator = () => (
  <div className="flex w-full justify-start" role="status" aria-live="polite">
    <div className="border-border bg-surface text-muted inline-flex max-w-[85%] items-center gap-2 rounded-lg border px-4 py-3 text-sm">
      <span>Analyzing evidence</span>
      <span className="dot-loader" aria-hidden="true">
        <span>.</span>
        <span>.</span>
        <span>.</span>
      </span>
    </div>
  </div>
);
