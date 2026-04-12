import { useEffect } from "react";
import { eventBus, type GameEvents } from "@game/events/EventSystem";

export function usePhaserEvent<K extends keyof GameEvents>(
  event: K,
  handler: (data: GameEvents[K]) => void,
): void {
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    eventBus.on(event, handler as any);
    return () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      eventBus.off(event, handler as any);
    };
  }, [event, handler]);
}
