import { useEffect, useState } from 'react';
import { useLocale } from '../context/useLocale';

const TIME_ZONE = 'America/Sao_Paulo';

/** Live wall-clock time in São Paulo, ticking every second. */
export default function LocalClock({ className = '' }: { className?: string }) {
  const { locale } = useLocale();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const time = new Intl.DateTimeFormat(locale, {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);

  return (
    <time
      dateTime={now.toISOString()}
      className={`tabular-nums ${className}`}
      // Ticking seconds would be noisy for screen readers
      aria-live="off"
    >
      {time}
    </time>
  );
}
