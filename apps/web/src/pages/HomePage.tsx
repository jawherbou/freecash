import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

export function HomePage() {
  return (
    <div className={styles.hero}>
      <div className={styles.content}>
        <h1>Earn Real Cash for Completing Offers</h1>
        <p>
          Complete surveys, try apps, and sign up for services to earn rewards.
          Withdraw instantly to PayPal, crypto, or gift cards.
        </p>
        <div className={styles.actions}>
          <Link to="/register" className={styles.primaryBtn}>
            Get Started Free
          </Link>
          <Link to="/offers" className={styles.secondaryBtn}>
            Browse Offers
          </Link>
        </div>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statValue}>$50M+</span>
            <span className={styles.statLabel}>Paid Out</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>500K+</span>
            <span className={styles.statLabel}>Daily Users</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statValue}>1000+</span>
            <span className={styles.statLabel}>Active Offers</span>
          </div>
        </div>
      </div>
    </div>
  );
}
