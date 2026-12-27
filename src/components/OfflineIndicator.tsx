import { useOnlineStatus } from "../hooks/useOnlineStatus";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-full border border-amber-300/60 bg-ink/90 px-4 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md"
    >
      <span className="size-2 rounded-full bg-amber-400" />
      <span>Você está offline — exibindo conteúdo salvo.</span>
    </div>
  );
}
