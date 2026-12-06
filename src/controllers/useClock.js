import { useEffect, useState } from 'react';

/** Relógio da interface: atualiza a cada segundo enquanto `active` for verdadeiro. */
export function useClock(active = true) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [active]);
  return now;
}
