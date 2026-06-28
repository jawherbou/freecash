import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, Offer } from '../api/client';
import styles from './OffersPage.module.css';

export function OffersPage() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSession, setActiveSession] = useState<{ offerId: string; trackingId: string } | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.getOffers('US').then(setOffers).finally(() => setLoading(false));
  }, []);

  const handleStart = async (offerId: string) => {
    if (!api.isAuthenticated()) {
      navigate('/login');
      return;
    }
    try {
      const session = await api.startOffer(offerId);
      setActiveSession({ offerId: session.offerId, trackingId: session.trackingId });
      setMessage(`Offer started! Tracking ID: ${session.trackingId.slice(0, 8)}...`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to start offer');
    }
  };

  const handleComplete = async () => {
    if (!activeSession) return;
    try {
      const result = await api.completeOffer(activeSession.offerId, activeSession.trackingId);
      setMessage(result.message);
      setActiveSession(null);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Failed to complete offer');
    }
  };

  if (loading) return <div className={styles.loading}>Loading offers...</div>;

  return (
    <div>
      <h1 className={styles.title}>Available Offers</h1>
      <p className={styles.subtitle}>Complete offers to earn real cash rewards</p>

      {message && <div className={styles.message}>{message}</div>}

      {activeSession && (
        <div className={styles.activeSession}>
          <p>Offer in progress...</p>
          <button onClick={handleComplete} className={styles.completeBtn}>
            Mark as Complete
          </button>
        </div>
      )}

      <div className={styles.grid}>
        {offers.map((offer) => (
          <div key={offer.id} className={styles.card}>
            <div className={styles.reward}>${offer.reward.toFixed(2)}</div>
            <h3>{offer.title}</h3>
            {offer.description && <p>{offer.description}</p>}
            <div className={styles.countries}>
              {offer.countryCodes.map((c) => (
                <span key={c} className={styles.badge}>{c}</span>
              ))}
            </div>
            <button
              onClick={() => handleStart(offer.id)}
              className={styles.startBtn}
              disabled={!!activeSession}
            >
              Start Offer
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
