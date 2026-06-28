import { useEffect, useState } from 'react';
import { api, LeaderboardEntry } from '../api/client';
import styles from './LeaderboardPage.module.css';

export function LeaderboardPage() {
  const [period, setPeriod] = useState<'daily' | 'monthly'>('daily');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.getLeaderboard(period).then(setEntries).finally(() => setLoading(false));
  }, [period]);

  return (
    <div>
      <h1 className={styles.title}>Leaderboard</h1>

      <div className={styles.tabs}>
        <button
          className={period === 'daily' ? styles.active : ''}
          onClick={() => setPeriod('daily')}
        >
          Daily
        </button>
        <button
          className={period === 'monthly' ? styles.active : ''}
          onClick={() => setPeriod('monthly')}
        >
          Monthly
        </button>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading...</div>
      ) : entries.length === 0 ? (
        <div className={styles.empty}>No entries yet. Be the first to earn!</div>
      ) : (
        <div className={styles.table}>
          <div className={styles.header}>
            <span>Rank</span>
            <span>User</span>
            <span>Earned</span>
          </div>
          {entries.map((entry) => (
            <div key={entry.rank} className={styles.row}>
              <span className={styles.rank}>
                {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : `#${entry.rank}`}
              </span>
              <span>{entry.username}</span>
              <span className={styles.earned}>${entry.totalEarned.toFixed(2)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
