import { useEffect, useState } from "react";
import { describeFailure, listLetters, type Letter } from "./letters-api";

const TICK_MS = 1000;

export function useLetters() {
  const [letters, setLetters] = useState<Letter[] | null>(null);
  const [nowMs, setNowMs] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    listLetters()
      .then((fetched) => {
        setLetters(fetched);
        setNowMs(Date.now());
        setError(null);
      })
      .catch((failure) => setError(describeFailure(failure)));
  }, [reloadCount]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), TICK_MS);
    return () => clearInterval(timer);
  }, []);

  function reload() {
    setReloadCount((current) => current + 1);
  }

  return { letters, nowMs, error, reload };
}
