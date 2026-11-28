import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, BidRecord, PaymentTransaction } from '../types';
import { formatINR, formatBidDateTime } from '../utils/format';
import {
  Wallet,
  TrendingUp,
  Award,
  IndianRupee,
  Plus,
  CheckCircle,
  Clock,
  ArrowDownLeft,
  ArrowUpRight,
  Receipt,
  StopCircle,
  PlusCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user, wallet, refreshWallet } = useAuth();
  const [depositAmount, setDepositAmount] = useState('1000');
  const [depositSuccess, setDepositSuccess] = useState(false);
  const [loadingDeposit, setLoadingDeposit] = useState(false);
  const [userBids, setUserBids] = useState<BidRecord[]>([]);
  const [userAuctions, setUserAuctions] = useState<AuctionItem[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [activeTab, setActiveTab] = useState<'wallet' | 'transactions' | 'bids' | 'auctions'>('wallet');
  const [lotActionMsg, setLotActionMsg] = useState<string | null>(null);

  const loadPortfolio = () => {
    if (!user) return;

    api.get(`/bids/bidder/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) {
        setUserBids(res.data.map((b: any) => ({
          ...b,
          bidAmount: Number(b.bidAmount ?? b.amount ?? 0),
          bidTime: b.bidTime || b.bidTimestamp || b.acceptedAt || '',
        })));
      }
    }).catch(() => {});

    api.get(`/auctions/seller/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) setUserAuctions(res.data);
    }).catch(() => {});

    api.get('/payments/transactions/me').then((res) => {
      if (Array.isArray(res.data)) setTransactions(res.data);
    }).catch(() => {});
  };

  useEffect(() => {
    loadPortfolio();
  }, [user]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    setLoadingDeposit(true);
    try {
      await api.post('/payments/wallet/deposit', { amount: amt });
      setDepositSuccess(true);
      await refreshWallet();
      loadPortfolio();
      setTimeout(() => setDepositSuccess(false), 3000);
    } catch (err) {
      console.error("Deposit error", err);
    } finally {
      setLoadingDeposit(false);
    }
  };

  const handleStopLot = async (auctionId: number) => {
    try {
      await api.post(`/auctions/${auctionId}/close`);
      setLotActionMsg(`Lot #${auctionId} stopped & settled cleanly.`);
      await refreshWallet();
      loadPortfolio();
    } catch (err: any) {
      setLotActionMsg(err.response?.data?.message || 'Failed to stop lot');
    }
  };

  const handleExtendLot = async (auctionId: number) => {
    try {
      await api.post(`/auctions/${auctionId}/extend?minutes=15`);
      setLotActionMsg(`Lot #${auctionId} extended by +15 minutes.`);
      loadPortfolio();
    } catch (err: any) {
      setLotActionMsg(err.response?.data?.message || 'Failed to extend lot');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4 text-black">
        <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-10 text-center shadow-sm space-y-4">
          <span className="font-serif text-2xl font-bold text-black block">Collector Access</span>
          <p className="text-xs text-neutral-700">Please sign in to access your digital INR wallet, transactions, and bidding portfolio.</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold transition-all shadow-sm">
            Sign In to Account
          </Link>
        </div>
      </div>
    );
  }

  // Classify each transaction cleanly: RED = Deducted, GREEN = Credited
  const isTransactionDebit = (tx: PaymentTransaction) => {
    if (tx.type === 'DEPOSIT' || tx.type === 'REFUND') return false;
    if (tx.type === 'WITHDRAWAL') return true;
    return tx.buyerId === user.id;
  };

  const getEffectiveTxAmount = (tx: PaymentTransaction) => {
    if (tx.type === 'SETTLEMENT' && tx.sellerId === user.id && tx.netSellerPayout != null) {
      return Number(tx.netSellerPayout);
    }
    return Number(tx.amount ?? 0);
  };

  const totalCredited = transactions
    .filter((tx) => !isTransactionDebit(tx))
    .reduce((sum, tx) => sum + getEffectiveTxAmount(tx), 0);

  const totalDeducted = transactions
    .filter((tx) => isTransactionDebit(tx))
    .reduce((sum, tx) => sum + getEffectiveTxAmount(tx), 0);

  return (
    <div className="min-h-screen bg-cream text-black py-12 px-6 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Welcome Bar */}
        <div className="bg-white rounded-sm border border-cream-border p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-sm bg-midnight flex items-center justify-center text-gold font-serif font-bold text-2xl shadow-sm border border-gold/40">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-0.5">
                Verified Account
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black">{user.username}</h1>
              <p className="text-xs text-neutral-700 font-mono mt-1">{user.email} • Role: <span className="text-black font-bold uppercase">{user.role}</span></p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial p-4 px-6 rounded-sm bg-cream border border-cream-border text-right">
              <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-700 font-semibold block">Purse Escrow Balance (INR)</span>
              <span className="font-serif text-3xl font-bold text-black">{formatINR(wallet?.balance ?? 0, 2)}</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-3 border-b border-cream-border pb-3 text-xs uppercase tracking-wider font-bold">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 border ${
              activeTab === 'wallet'
                ? 'bg-gold text-black border-gold-dark shadow-sm'
                : 'bg-white text-black hover:bg-neutral-100 border-cream-border'
            }`}
          >
            <Wallet className="w-3.5 h-3.5 text-black" />
            Wallet &amp; Deposit
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 border ${
              activeTab === 'transactions'
                ? 'bg-gold text-black border-gold-dark shadow-sm'
                : 'bg-white text-black hover:bg-neutral-100 border-cream-border'
            }`}
          >
            <Receipt className="w-3.5 h-3.5 text-black" />
            Transactions ({transactions.length})
          </button>
          <button
            onClick={() => setActiveTab('bids')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 border ${
              activeTab === 'bids'
                ? 'bg-gold text-black border-gold-dark shadow-sm'
                : 'bg-white text-black hover:bg-neutral-100 border-cream-border'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-black" />
            My Bids ({userBids.length})
          </button>
          <button
            onClick={() => setActiveTab('auctions')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 border ${
              activeTab === 'auctions'
                ? 'bg-gold text-black border-gold-dark shadow-sm'
                : 'bg-white text-black hover:bg-neutral-100 border-cream-border'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-black" />
            My Listed Lots ({userAuctions.length})
          </button>
        </div>

        {/* Tab 1: Wallet & Deposit */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-sm border border-cream-border p-8 space-y-6 shadow-sm">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                  Digital Ledger
                </span>
                <h3 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-gold-dark" /> Deposit Purse Funds (INR)
                </h3>
                <p className="text-xs text-neutral-700 mt-1 leading-relaxed">
                  Deposit funds into your digital purse to participate in live bidding. Your purse must be &ge; your bidding amount.
                </p>
              </div>

              {depositSuccess && (
                <div className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-700" />
                  <span className="font-semibold">Deposit credited! Escrow balance updated.</span>
                </div>
              )}

              <form onSubmit={handleDeposit} className="space-y-5">
                <div>
                  <label className="text-xs uppercase tracking-wider font-bold text-black block mb-1.5">
                    Deposit Amount (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold text-base focus:outline-none focus:border-gold"
                  />
                </div>

                <div className="flex flex-wrap gap-2">
                  {['500', '1000', '5000', '10000', '25000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDepositAmount(val)}
                      className="flex-1 min-w-[70px] py-2 rounded-sm bg-cream border border-neutral-300 text-xs font-mono font-bold text-black hover:bg-gold hover:border-gold-dark transition-colors"
                    >
                      +₹{Number(val).toLocaleString('en-IN')}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loadingDeposit}
                  className="w-full py-3.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-sm"
                >
                  {loadingDeposit ? 'Processing Escrow Deposit...' : 'Confirm Deposit'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-sm border border-cream-border p-8 space-y-6 shadow-sm">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                  Ledger Summary
                </span>
                <h3 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gold-dark" /> Escrow Balance &amp; Totals
                </h3>
              </div>

              <div className="p-5 rounded-sm bg-cream border border-cream-border space-y-4 text-xs">
                <div className="flex justify-between py-1.5 border-b border-cream-border">
                  <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Liquid Purse Balance:</span>
                  <span className="text-black font-mono font-bold text-sm">{formatINR(wallet?.balance ?? 0, 2)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-cream-border">
                  <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Total Credited:</span>
                  <span className="text-emerald-700 font-mono font-bold text-sm">+{formatINR(totalCredited, 2)}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-cream-border">
                  <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Total Deducted:</span>
                  <span className="text-red-700 font-mono font-bold text-sm">-{formatINR(totalDeducted, 2)}</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Settlement Node:</span>
                  <span className="text-black font-mono font-semibold">payment-service :8084</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Transactions (Red for Deducted, Green for Credited) */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-2xl font-bold text-black">Purse Ledger &amp; Transactions</h3>
                <p className="text-xs text-neutral-700 mt-1">
                  Deducted winning auction amounts appear in <span className="text-red-700 font-bold">Red</span>; credited sales &amp; deposits appear in <span className="text-emerald-700 font-bold">Green</span>.
                </p>
              </div>
              <div className="flex gap-3 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                  Credited: +{formatINR(totalCredited, 2)}
                </span>
                <span className="px-3 py-1.5 rounded-sm bg-red-50 border border-red-200 text-red-700 font-bold">
                  Deducted: -{formatINR(totalDeducted, 2)}
                </span>
              </div>
            </div>

            {transactions.length === 0 ? (
              <p className="text-xs text-neutral-700 py-10 text-center">No wallet transactions recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                      <th className="py-3">Entry</th>
                      <th className="py-3">Type</th>
                      <th className="py-3">Amount</th>
                      <th className="py-3">Details / Coupon</th>
                      <th className="py-3">Date &amp; Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border">
                    {transactions.map((tx) => {
                      const isDebit = isTransactionDebit(tx);
                      const effectiveAmt = getEffectiveTxAmount(tx);
                      return (
                        <tr key={tx.id || tx.transactionId} className={isDebit ? 'bg-red-50/40' : 'bg-emerald-50/40'}>
                          <td className="py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                                isDebit
                                  ? 'bg-red-100 text-red-700 border-red-300'
                                  : 'bg-emerald-100 text-emerald-800 border-emerald-300'
                              }`}
                            >
                              {isDebit ? (
                                <ArrowUpRight className="w-3 h-3 text-red-700" />
                              ) : (
                                <ArrowDownLeft className="w-3 h-3 text-emerald-800" />
                              )}
                              {isDebit ? 'DEDUCTED' : 'CREDITED'}
                            </span>
                          </td>
                          <td className="py-3.5 font-mono font-bold text-black">
                            {tx.type || 'SETTLEMENT'}
                            {tx.auctionId ? ` • Lot #${tx.auctionId}` : ''}
                          </td>
                          <td className={`py-3.5 font-mono font-bold text-sm ${isDebit ? 'text-red-700' : 'text-emerald-700'}`}>
                            {isDebit ? `-${formatINR(effectiveAmt, 2)}` : `+${formatINR(effectiveAmt, 2)}`}
                          </td>
                          <td className="py-3.5 text-neutral-800 max-w-xs">
                            {tx.remarks || 'Escrow transaction'}
                          </td>
                          <td className="py-3.5 font-mono text-neutral-800">
                            {formatBidDateTime(tx.createdAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: My Bids */}
        {activeTab === 'bids' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
            <h3 className="font-serif text-2xl font-bold text-black mb-6">Your Recent Bid Placements</h3>
            {userBids.length === 0 ? (
              <p className="text-xs text-neutral-700 py-10 text-center">You haven&apos;t placed any bids yet. Explore our curated lots to begin.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                      <th className="py-3">Lot ID</th>
                      <th className="py-3">Bid Amount</th>
                      <th className="py-3">Date &amp; Time</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border font-mono">
                    {userBids.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3.5 font-bold text-black">Lot #{b.auctionId}</td>
                        <td className="py-3.5 font-bold text-black">{formatINR(b.bidAmount, 2)}</td>
                        <td className="py-3.5 text-neutral-800">{formatBidDateTime(b.bidTime || b.bidTimestamp || b.acceptedAt)}</td>
                        <td className="py-3.5 text-right">
                          <Link
                            to={`/auctions/${b.auctionId}`}
                            className="inline-block px-3 py-1 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-[11px] uppercase tracking-wider font-bold"
                          >
                            View Lot &rarr;
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: My Auctions (with Seller Stop & +15 Min controls) */}
        {activeTab === 'auctions' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-serif text-2xl font-bold text-black">Lots Listed by You</h3>
              <Link to="/create-auction" className="px-4 py-2 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all shadow-sm">
                <Plus className="w-3.5 h-3.5 text-black" /> Consign New Lot
              </Link>
            </div>

            {lotActionMsg && (
              <div className="p-3 rounded-sm bg-cream border border-gold-dark text-xs font-semibold text-black">
                {lotActionMsg}
              </div>
            )}

            {userAuctions.length === 0 ? (
              <p className="text-xs text-neutral-700 py-10 text-center">You haven&apos;t consigned any lots for auction yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                      <th className="py-3">Title</th>
                      <th className="py-3">Current Bid</th>
                      <th className="py-3">End Schedule</th>
                      <th className="py-3">Status</th>
                      <th className="py-3 text-right">Controls</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border">
                    {userAuctions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3.5 font-bold text-black">{a.title}</td>
                        <td className="py-3.5 font-mono font-bold text-black">{formatINR(a.currentHighestBid || a.startingPrice, 2)}</td>
                        <td className="py-3.5 font-mono text-neutral-800">{formatBidDateTime(a.endTime)}</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                            a.status === 'ACTIVE' ? 'bg-gold text-black border-gold-dark' : 'bg-cream text-black border-cream-border'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            {a.status === 'ACTIVE' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleExtendLot(a.id)}
                                  className="px-2.5 py-1 rounded-sm bg-cream hover:bg-gold text-black border border-neutral-300 text-[10px] uppercase font-bold inline-flex items-center gap-1"
                                >
                                  <PlusCircle className="w-3 h-3" /> +15m
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleStopLot(a.id)}
                                  className="px-2.5 py-1 rounded-sm bg-red-600 hover:bg-red-700 text-white border border-red-800 text-[10px] uppercase font-bold inline-flex items-center gap-1"
                                >
                                  <StopCircle className="w-3 h-3" /> Stop
                                </button>
                              </>
                            )}
                            <Link
                              to={`/auctions/${a.id}`}
                              className="px-3 py-1 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-[10px] uppercase tracking-wider font-bold"
                            >
                              View &rarr;
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
