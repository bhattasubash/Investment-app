'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);

  const handleToggleBalance = () => {
    setIsBalanceVisible(!isBalanceVisible);
  };

  const handleDeposit = () => {
    window.location.href = '/deposit';
  };

  const handleWithdraw = () => {
    window.location.href = '/withdraw';
  };

  const marketAssets = [
    {
      symbol: 'BTC',
      name: 'BTC',
      pair: '/USDT',
      price: '61,800.00',
      change: '-1.87%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=024',
    },
    {
      symbol: 'ETH',
      name: 'ETH',
      pair: '/USDT',
      price: '1,727.83',
      change: '-1.71%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=024',
    },
    {
      symbol: 'BCH',
      name: 'BCH',
      pair: '/USDT',
      price: '232.40',
      change: '-2.68%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg?v=024',
    },
    {
      symbol: 'SOL',
      name: 'SOL',
      pair: '/USDT',
      price: '77.06',
      change: '-2.52%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=024',
    },
    {
      symbol: 'LTC',
      name: 'LTC',
      pair: '/USDT',
      price: '43.50',
      change: '-0.34%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.svg?v=024',
    },
    {
      symbol: 'XRP',
      name: 'XRP',
      pair: '/USDT',
      price: '1.0848',
      change: '-1.41%',
      isNegative: true,
      logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.svg?v=024',
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* BOX 1: WALLET BALANCE */}
          <div className={styles.walletCard}>
            <div className={styles.textureOverlay}></div>
            <div className={styles.cardContent}>
              <div className={styles.balanceHeader}>
                <div>
                  <p className={styles.balanceLabel}>My Wallet Balance</p>
                  <div className={styles.balanceRow}>
                    <h2 className={styles.balanceText}>
                      {isBalanceVisible ? '12,540.00 USDT' : '••••••••'}
                    </h2>
                    <button className={styles.visibilityBtn} onClick={handleToggleBalance}>
                      <span className={`material-symbols-outlined ${styles.visibilityIcon}`}>
                        {isBalanceVisible ? 'visibility' : 'visibility_off'}
                      </span>
                    </button>
                  </div>
                </div>
                <span className={`material-symbols-outlined ${styles.tokenIcon}`}>token</span>
              </div>

              <div className={styles.referralSection}>
                <p className={styles.referralLabel}>Referral Balance</p>
                <h3 className={styles.referralText}>
                  {isBalanceVisible ? '1,240.00 USDT' : '••••••••'}
                </h3>
              </div>

              <div className={styles.profitSection}>
                <p className={styles.profitLabel}>Daily Profit Balance</p>
                <h3 className={styles.profitText}>
                  {isBalanceVisible ? '124.00 USDT' : '••••••••'}
                </h3>
              </div>
            </div>

            <div className={styles.cardActions}>
              <button className={styles.btnDeposit} onClick={handleDeposit}>
                <span className="material-symbols-outlined">add_circle</span>
                Deposit
              </button>
              <button className={styles.btnWithdraw} onClick={handleWithdraw}>
                <span className="material-symbols-outlined">send</span>
                Withdraw
              </button>
            </div>
          </div>

          {/* BOX 2: MARKET WATCH */}
          <div className={styles.marketCard}>
            <div className={styles.marketHeader}>
              <h3 className={styles.marketTitle}>Market Watch</h3>
              <a className={styles.marketLink} href="#">
                View more
              </a>
            </div>
            <div className={styles.marketList}>
              {marketAssets.map((asset) => (
                <div key={asset.symbol} className={styles.marketRow}>
                  <div className={styles.assetNameCol}>
                    <div className={styles.assetLogo}>
                      <Image
                        src={asset.logo}
                        alt={asset.symbol}
                        width={40}
                        height={40}
                        className={styles.logoImg}
                      />
                    </div>
                    <div>
                      <p className={styles.assetSymbol}>{asset.name}</p>
                      <p className={styles.assetPair}>{asset.pair}</p>
                    </div>
                  </div>
                  <div className={styles.priceCol}>
                    <p className={styles.assetPrice}>{asset.price}</p>
                  </div>
                  <div className={styles.changeCol}>
                    <p className={asset.isNegative ? styles.changeNegative : styles.changePositive}>
                      {asset.change}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
