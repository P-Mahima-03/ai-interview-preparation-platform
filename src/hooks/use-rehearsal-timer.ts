import { useEffect, useState } from "react";
import { rehearsalRemaining } from "@/lib/rehearsal-timing";
export function useRehearsalTimer(duration: number) {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(duration);
  useEffect(() => {
    setDeadline(null);
    setRemaining(duration);
  }, [duration]);
  useEffect(() => {
    if (deadline === null) return;
    const tick = () => {
      const next = rehearsalRemaining(deadline, Date.now());
      setRemaining(next);
      if (!next) setDeadline(null);
    };
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [deadline]);
  return {
    remaining,
    running: deadline !== null,
    start: () => {
      setRemaining(duration);
      setDeadline(Date.now() + duration * 1000);
    },
    reset: () => {
      setDeadline(null);
      setRemaining(duration);
    },
  };
}
