import { useEffect, useState } from 'react';
import { api, Transaction } from '../api/client';
import styles from './WalletPage.module.css';

export function WalletPage() {
  const [balance, setBalance] = useState(0);
  const [history, setHistory] = useState<Transaction[]>([]);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [method, setMethod] = useState('paypal');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const loadWallet = async () => {
    const [wallet, hist] = await Promise.all([api.getWallet(), api.getWalletHistory()]);
    setBalance(wallet.balance);
    setHistory(hist.data);
    setLoading(false);
  };

  useEffect(() => {
    loadWallet();
  }, []);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount < 5) {
      setMessage('Minimum withdrawal is $5.00');
      return;
    }
    try {
      const result = await api.withdraw(amount, method);
      setMessage(`Withdrawal of $${result.amount.toFixed(2)} submitted (${result.status})`);
      setBalance(result.balance);
      setWithdrawAmount('');
      loadWallet();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Withdrawal failed');
    }
  };

  if (loading) return <div className={styles.loading}>Loading wallet...</div>;

  return (
    <div>
      <h1 className={styles.title}>My Wallet</h1>

      <div className={styles.balanceCard}>
        <span className={styles.balanceLabel}>Available Balance</span>
        <span className={styles.balanceAmount}>${balance.toFixed(2)}</span>
      </div>

      {message && <div className={styles.message}>{message}</div>}

      <div className={styles.grid}>
        <form className={styles.withdrawForm} onSubmit={handleWithdraw}>
          <h3>Withdraw Funds</h3>
          <label>
            Amount (USD)
            <input
              type="number"
              step="0.01"
              min="5"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="5.00"
              required
            />
          </label>
          <label>
            Method
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="paypal">PayPal</option>
              <option value="crypto">Crypto (BTC)</option>
              <option value="giftcard">Gift Card</option>
            </select>
          </label>
          <button type="submit">Withdraw</button>
        </form>

        <div className={styles.history}>
          <h3>Transaction History</h3>
          {history.length === 0 ? (
            <p className={styles.empty}>No transactions yet</p>
          ) : (
            <ul>
              {history.map((tx) => (
                <li key={tx.id} className={styles.txItem}>
                  <div>
                    <span className={styles.txType}>{tx.type}</span>
                    {tx.description && <span className={styles.txDesc}>{tx.description}</span>}
                  </div>
                  <span className={tx.amount >= 0 ? styles.positive : styles.negative}>
                    {tx.amount >= 0 ? '+' : ''}${tx.amount.toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
