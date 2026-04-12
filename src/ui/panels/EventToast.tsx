import { useState, useEffect, useCallback } from "react";
import { eventBus } from "@game/events/EventSystem";

interface Toast {
  id: string;
  title: string;
  description: string;
}

export function EventToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback(({ eventId, title, description }: { eventId: string; title: string; description: string }) => {
    const toast: Toast = { id: eventId, title, description };
    setToasts((prev) => [...prev, toast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== eventId));
    }, 4000);
  }, []);

  useEffect(() => {
    eventBus.on("MARKET_EVENT", addToast);
    return () => {
      eventBus.off("MARKET_EVENT", addToast);
    };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="absolute bottom-4 left-4 z-50 space-y-2 pointer-events-none max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="bg-game-panel/95 border border-game-accent rounded-lg p-3
                     backdrop-blur-sm animate-slide-up"
        >
          <h4 className="font-game text-xs text-game-accent mb-1">
            {toast.title}
          </h4>
          <p className="text-xs text-gray-300">{toast.description}</p>
        </div>
      ))}
    </div>
  );
}
