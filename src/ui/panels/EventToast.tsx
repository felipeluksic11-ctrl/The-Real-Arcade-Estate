import { useState, useEffect, useCallback } from "react";
import { eventBus } from "@game/events/EventSystem";

interface Toast {
  id: string;
  title: string;
  description: string;
  color?: string;
}

function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) return `$${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `$${(amount / 1_000).toFixed(0)}K`;
  return `$${amount.toFixed(0)}`;
}

export function EventToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Toast, duration: number = 4000) => {
    setToasts((prev) => [...prev, toast]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toast.id));
    }, duration);
  }, []);

  useEffect(() => {
    const onMarketEvent = ({ eventId, title, description }: { eventId: string; title: string; description: string }) => {
      addToast({ id: eventId, title, description, color: "border-game-accent" });
    };

    const onTurnSummary = ({ rentalIncome, portfolioDelta, constructionCompleted }: {
      rentalIncome: number;
      portfolioDelta: number;
      constructionCompleted: string[];
      eventTitle: string | null;
    }) => {
      const parts: string[] = [];

      if (rentalIncome > 0) {
        parts.push(`Renta cobrada: +${formatCurrency(rentalIncome)}`);
      }

      if (portfolioDelta !== 0) {
        const sign = portfolioDelta > 0 ? "+" : "";
        parts.push(`Portafolio: ${sign}${formatCurrency(portfolioDelta)}`);
      }

      for (const name of constructionCompleted) {
        addToast({
          id: `complete-${name}-${Date.now()}`,
          title: "CONSTRUCCION TERMINADA",
          description: `${name} esta listo!`,
          color: "border-game-success",
        }, 5000);
      }

      if (parts.length > 0) {
        addToast({
          id: `summary-${Date.now()}`,
          title: "RESUMEN DEL MES",
          description: parts.join(" | "),
          color: rentalIncome > 0 ? "border-game-gold" : "border-game-border",
        }, 5000);
      }
    };

    eventBus.on("MARKET_EVENT", onMarketEvent);
    eventBus.on("TURN_SUMMARY", onTurnSummary);
    return () => {
      eventBus.off("MARKET_EVENT", onMarketEvent);
      eventBus.off("TURN_SUMMARY", onTurnSummary);
    };
  }, [addToast]);

  if (toasts.length === 0) return null;

  return (
    <div className="absolute bottom-4 left-4 z-50 space-y-2 pointer-events-none max-w-sm">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`bg-game-panel/95 border ${toast.color ?? "border-game-accent"} rounded-lg p-3
                     backdrop-blur-sm animate-slide-up`}
        >
          <h4 className="font-display text-xs text-game-accent mb-1">
            {toast.title}
          </h4>
          <p className="text-xs text-gray-300">{toast.description}</p>
        </div>
      ))}
    </div>
  );
}
