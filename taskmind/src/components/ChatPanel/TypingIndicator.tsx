export function TypingIndicator() {
  return (
    <div
      role="status"
      aria-label="AI가 응답을 작성 중"
      className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm bg-white px-3 py-2 ring-1 ring-slate-200"
    >
      <span className="sr-only">응답 중…</span>
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:300ms]" />
    </div>
  )
}
