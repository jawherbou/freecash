import { Outlet, Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import styles from './Layout.module.css';

export function Layout() {
  const navigate = useNavigate();
  const isAuth = api.isAuthenticated();

  const handleLogout = () => {
    api.clearTokens();
    navigate('/login');
  };

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>$</span>
          Freecash
        </Link>
        <nav className={styles.nav}>
          <Link to="/offers">Offers</Link>
          <Link to="/leaderboard">Leaderboard</Link>
          {isAuth ? (
            <>
              <Link to="/wallet">Wallet</Link>
              <button onClick={handleLogout} className={styles.logoutBtn}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className={styles.signUpBtn}>
                Sign Up
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <p>Freecash Reward Platform v2</p>
      </footer>
    </div>
  );
}
