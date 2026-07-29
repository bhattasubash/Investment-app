'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { DashboardLayout } from '../../../components/layout/DashboardLayout';
import { SYSTEM_CONFIG } from '../../../config/system.config';
import styles from './DashboardPage.module.css';
import { 
  Eye, 
  EyeOff, 
  Coins, 
  PlusCircle, 
  ArrowUpRight,
  Lock,
  Loader2
} from 'lucide-react';
import { formatUSDT } from '@investment-platform/shared-utils';
import { api } from '../../../lib/api';

interface DashboardMetrics {
  walletBalance: string;
  totalDeposited: string;
  totalWithdrawn: string;
  compoundedGrowth: string;
  pendingReferralEarnings: string;
  totalReferralEarned: string;
  lockDaysRemaining: number;
}

interface MarketAsset {
  symbol: string;
  name: string;
  pair: string;
  price: string;
  change: string;
  isNegative: boolean;
  logo: string;
}

const FALLBACK_MARKET: MarketAsset[] = [
  { symbol: 'BTC', name: 'BTC', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=024' },
  { symbol: 'ETH', name: 'ETH', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=024' },
  { symbol: 'SOL', name: 'SOL', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=024' },
  { symbol: 'XRP', name: 'XRP', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.svg?v=024' },
  { symbol: 'LTC', name: 'LTC', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.svg?v=024' },
  { symbol: 'BCH', name: 'BCH', pair: '/USDT', price: '—', change: '—', isNegative: false, logo: 'https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg?v=024' },
];

const COIN_IDS = 'bitcoin,ethereum,solana,ripple,litecoin,bitcoin-cash';
const COINGECKO_URL = `https://api.coingecko.com/api/v3/simple/price?ids=${COIN_IDS}&vs_currencies=usd&include_24hr_change=true`;

const COIN_MAP: Record<string, { symbol: string; name: string; logo: string }> = {
  bitcoin:        { symbol: 'BTC', name: 'BTC', logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.svg?v=024' },
  ethereum:       { symbol: 'ETH', name: 'ETH', logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=024' },
  solana:         { symbol: 'SOL', name: 'SOL', logo: 'https://cryptologos.cc/logos/solana-sol-logo.svg?v=024' },
  ripple:         { symbol: 'XRP', name: 'XRP', logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.svg?v=024' },
  litecoin:       { symbol: 'LTC', name: 'LTC', logo: 'https://cryptologos.cc/logos/litecoin-ltc-logo.svg?v=024' },
  'bitcoin-cash': { symbol: 'BCH', name: 'BCH', logo: 'https://cryptologos.cc/logos/bitcoin-cash-bch-logo.svg?v=024' },
};

export default function DashboardPage() {
  const [isBalanceVisible, setIsBalanceVisible] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [marketAssets, setMarketAssets] = useState<MarketAsset[]>(FALLBACK_MARKET);
  const [isLoading, setIsLoading] = useState(true);
  const [marketError, setMarketError] = useState(false);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const data = await api.get<{ summary: DashboardMetrics }>('/user/dashboard');
        setMetrics(data.summary);
      } catch (error) {
        console.error('Failed to load dashboard metrics', error);
      } finally {
        setIsLoading(false);
      }
    };

    const fetchLiveMarket = async () => {
      try {
        const assets = await api.get<MarketAsset[]>('/market/prices');
        if (Array.isArray(assets) && assets.length > 0) {
          setMarketAssets(assets);
          setMarketError(false);
        }
      } catch {
        setMarketError(true);
      }
    };

    fetchMetrics();
    fetchLiveMarket();
  }, []);

  const handleToggleBalance = () => {
    setIsBalanceVisible(!isBalanceVisible);
  };

  const handleDeposit = () => {
    window.location.href = '/deposit';
  };

  const handleWithdraw = () => {
    window.location.href = '/withdraw';
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Dashboard">
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
          <Loader2 size={36} className="animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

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
                      {isBalanceVisible ? formatUSDT(metrics?.walletBalance || '0.00') : '••••••••'}
                    </h2>
                    <button className={styles.visibilityBtn} onClick={handleToggleBalance}>
                      {isBalanceVisible ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </div>
                </div>
                <Coins size={24} className={styles.tokenIcon} style={{ color: 'rgba(255,255,255,0.7)' }} />
              </div>

              <div className={styles.referralSection}>
                <p className={styles.referralLabel}>Referral Balance (Pending / Settled)</p>
                <h3 className={styles.referralText}>
                  {isBalanceVisible ? `${formatUSDT(metrics?.pendingReferralEarnings || '0')} / ${formatUSDT(metrics?.totalReferralEarned || '0')}` : '••••••••'}
                </h3>
              </div>

              <div className={styles.profitSection}>
                <p className={styles.profitLabel}>Daily Compounded Growth</p>
                <h3 className={styles.profitText}>
                  {isBalanceVisible ? formatUSDT(metrics?.compoundedGrowth || '0.00') : '••••••••'}
                </h3>
              </div>

              {/* LOCK PERIOD COUNTDOWN DISPLAY */}
              {metrics && metrics.lockDaysRemaining > 0 && (
                <div style={{
                  marginTop: '24px',
                  padding: '14px 16px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: '#ffffff',
                  backdropFilter: 'blur(10px)',
                  boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '10px',
                    background: 'rgba(255, 255, 255, 0.12)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <Lock size={16} style={{ color: '#ffffff' }} />
                  </div>
                  <div>
                    <p style={{ margin: 0, fontSize: '0.72rem', fontWeight: 500, color: 'rgba(255, 255, 255, 0.75)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      Withdrawal Lock Period ({SYSTEM_CONFIG.withdrawalLockDays} Days)
                    </p>
                    <p style={{ margin: '2px 0 0', fontSize: '0.9rem', fontWeight: 700 }}>
                      {metrics.lockDaysRemaining} Days Remaining until Release
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className={styles.cardActions}>
              <button className={styles.btnDeposit} onClick={handleDeposit}>
                <PlusCircle size={16} style={{ marginRight: '6px' }} />
                Deposit
              </button>
              <button className={styles.btnWithdraw} onClick={handleWithdraw}>
                <ArrowUpRight size={16} style={{ marginRight: '6px' }} />
                Withdraw
              </button>
            </div>
          </div>

          {/* BOX 2: MARKET WATCH */}
          <div className={styles.marketCard}>
            <div className={styles.marketHeader}>
              <h3 className={styles.marketTitle}>Market Watch</h3>
              <span className={styles.marketLink}>{marketError ? 'Using fallback' : 'Live prices'}</span>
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
