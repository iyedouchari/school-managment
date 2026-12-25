import { useEffect, useState } from 'react';
import { API_UNAVAILABLE_EVENT } from '@/api/client';

export function ApiUnavailableToast() {
  const [visible, setVisible] = useState(false);
  const [eventNumber, setEventNumber] = useState(0);

  useEffect(() => {
    const handleUnavailable = () => {
      setVisible(true);
      setEventNumber((number) => number + 1);
    };

    window.addEventListener(API_UNAVAILABLE_EVENT, handleUnavailable);
    return () => window.removeEventListener(API_UNAVAILABLE_EVENT, handleUnavailable);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 5000);
    return () => window.clearTimeout(timer);
  }, [eventNumber, visible]);

  if (!visible) return null;

  return (
    <div
      role="alert"
      className="fixed right-4 top-4 z-[100] flex max-w-sm items-start gap-3 rounded-lg border border-light-error bg-light-error-container px-4 py-3 text-light-on-error-container shadow-xl dark:border-dark-error dark:bg-dark-error-container dark:text-dark-on-error-container"
    >
      <span className="material-symbols-outlined mt-0.5 text-xl" aria-hidden="true">
        cloud_off
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-label text-label-md">Connexion indisponible</p>
        <p className="mt-1 font-body text-body-sm">
          Le serveur ou la base de données ne répond pas. Vérifiez la connexion puis réessayez.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Fermer le message"
        className="rounded p-1 hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current dark:hover:bg-white/10"
      >
        <span className="material-symbols-outlined text-lg" aria-hidden="true">
          close
        </span>
      </button>
    </div>
  );
}
