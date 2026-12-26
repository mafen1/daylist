import { useEffect, useState } from 'react';

export function useLocalDate() {
  const [date, setDate] = useState(() => new Date());

  useEffect(() => {
    const update = () => setDate(new Date());
    const timer = window.setInterval(update, 30_000);
    window.addEventListener('focus', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, []);

  return date;
}
