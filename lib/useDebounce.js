import { useEffect, useState } from "react";

/**
 * Menunda pembaruan nilai sampai pengguna berhenti mengetik selama `delay` ms.
 * Dipakai supaya kita tidak menembak API terjemahan di setiap ketukan huruf.
 */
export function useDebounce(value, delay = 500) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
