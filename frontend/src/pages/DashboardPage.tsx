import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, BidRecord, PaymentTransaction, WalletDepositRequestItem } from '../types';
import { formatINR, formatBidDateTime, extractApiErrorMessage } from '../utils/format';
import {
  Wallet,
  TrendingUp,
  Award,
  IndianRupee,
  Plus,
  CheckCircle,
  AlertCircle,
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
  const [depositReference, setDepositReference] = useState('');
  const [depositNote, setDepositNote] = useState('');
  const [depositSuccess, setDepositSuccess] = useState<string | null>(null);
  const [depositError, setDepositError] = useState<string | null>(null);
  const [loadingDeposit, setLoadingDeposit] = useState(false);

  const [userBids, setUserBids] = useState<BidRecord[]>([]);
  const [userAuctions, setUserAuctions] = useState<AuctionItem[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [depositRequests, setDepositRequests] = useState<WalletDepositRequestItem[]>([]);
  const [loadingPortfolio, setLoadingPortfolio] = useState(false);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'wallet' | 'transactions' | 'bids' | 'auctions'>('wallet');
  const [lotActionMsg, setLotActionMsg] = useState<string | null>(null);

  const loadPortfolio = async () => {
    if (!user) return;
    setLoadingPortfolio(true);
    setPortfolioError(null);

    const [bidsRes, aucRes, txRes, depReqRes] = await Promise.allSettled([
      api.get(`/bids/bidder/${user.id}`),
      api.get(`/auctions/seller/${user.id}`),
      api.get('/payments/transactions/me'),
      api.get('/payments/wallet/deposit-requests/me'),
    ]);

    if (bidsRes.status === 'fulfilled' && Array.isArray(bidsRes.value.data)) {
      setUserBids(bidsRes.value.data.map((b: any) => ({
        ...b,
        bidAmount: Number(b.bidAmount ?? b.amount ?? 0),
        bidTime: b.bidTime || b.bidTimestamp || b.acceptedAt || '',
      })));
    }
    if (aucRes.status === 'fulfilled' && Array.isArray(aucRes.value.data)) {
      setUserAuctions(aucRes.value.data);
    }
    if (txRes.status === 'fulfilled' && Array.isArray(txRes.value.data)) {
      setTransactions(txRes.value.data);
    }
    if (depReqRes.status === 'fulfilled' && Array.isArray(depReqRes.value.data)) {
      setDepositRequests(depReqRes.value.data);
    }

    if (
      bidsRes.status === 'rejected' &&
      aucRes.status === 'rejected' &&
      txRes.status === 'rejected' &&
      depReqRes.status === 'rejected'
    ) {
      setPortfolioError('Unable to sync portfolio ledger right now. Please try refreshing.');
    }
    setLoadingPortfolio(false);
  };

  useEffect(() => {
    loadPortfolio();
  }, [user]);

  const handleSubmitDepositRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setDepositError(null);
    setDepositSuccess(null);

    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) {
      setDepositError('Enter a valid positive amount in INR.');
      return;
    }
    if (amt > 10000000) {
      setDepositError('Maximum single top-up request limit is ₹1,00,00,000.');
      return;
    }

    setLoadingDeposit(true);
    try {
      await api.post('/payments/wallet/deposit-requests', {
        amount: amt,
        paymentReference: depositReference.trim() || undefined,
        note: depositNote.trim() || undefined,
      });
      setDepositSuccess('Top-up request submitted! Funds will be credited after Admin approval.');
      setDepositReference('');
      setDepositNote('');
      await refreshWallet();
      await loadPortfolio();
    } catch (err: unknown) {
      setDepositError(extractApiErrorMessage(err, 'Could not submit wallet top-up request.'));
    } finally {
      setLoadingDeposit(false);
    }
  };

  const handleStopLot = async (auctionId: number) => {
    if (!window.confirm(`Stop Lot #${auctionId} immediately and settle the highest bidder?`)) return;
    try {
      await api.post(`/auctions/${auctionId}/close`);
      setLotActionMsg(`Lot #${auctionId} stopped & settled cleanly.`);
      await refreshWallet();
      await loadPortfolio();
    } catch (err: unknown) {
      setLotActionMsg(extractApiErrorMessage(err, 'Failed to stop lot'));
    }
  };

  const handleExtendLot = async (auctionId: number) => {
    try {
      await api.post(`/auctions/${auctionId}/extend?minutes=15`);
      setLotActionMsg(`Lot #${auctionId} extended by +15 minutes.`);
      await loadPortfolio();
    } catch (err: unknown) {
      setLotActionMsg(extractApiErrorMessage(err, 'Failed to extend lot'));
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

  const pendingRequestCount = depositRequests.filter((r) => r.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-cream text-black py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">

        {/* Welcome Bar */}
        <div className="bg-white rounded-sm border border-cream-border p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-sm bg-midnight flex items-center justify-center text-gold font-serif font-bold text-2xl shadow-sm border border-gold/40">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-0.5">
                Verified Account
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-black break-words">{user.username}</h1>
              <p className="text-xs text-neutral-700 font-mono mt-1 break-all">
                {user.email} &bull; Role: <span className="text-black font-bold uppercase">{user.role}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial p-4 px-5 sm:px-6 rounded-sm bg-cream border border-cream-border text-left sm:text-right">
              <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-700 font-semibold block">Purse Escrow Balance (INR)</span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-black">{formatINR(wallet?.balance ?? 0, 2)}</span>
            </div>
          </div>
        </div>

        {portfolioError && (
          <div className="p-4 rounded-sm bg-red-50 border border-red-300 text-red-900 text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{portfolioError}</span>
            </div>
            <button
              type="button"
              onClick={loadPortfolio}
              className="px-3 py-1.5 rounded-sm bg-white border border-red-300 font-bold uppercase tracking-wider text-[11px]"
            >
              Retry
            </button>
          </div>
        )}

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

        {/* Tab 1: Wallet & Admin-Approved Top-Up Requests */}
        {activeTab === 'wallet' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white rounded-sm border border-cream-border p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                    Admin-Verified Escrow
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                    <IndianRupee className="w-5 h-5 text-gold-dark" aria-hidden="true" /> Request Purse Top-Up (INR)
                  </h2>
                  <p className="text-xs text-neutral-700 mt-1 leading-relaxed">
                    Submit a wallet top-up request with your payment reference. Funds are credited to your purse once verified &amp; approved by an Administrator.
                  </p>
                </div>

                {depositSuccess && (
                  <div className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="font-semibold">{depositSuccess}</span>
                  </div>
                )}

                {depositError && (
                  <div className="p-3.5 rounded-sm bg-red-50 border border-red-300 text-red-900 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />
                    <span className="font-semibold">{depositError}</span>
                  </div>
                )}

                <form onSubmit={handleSubmitDepositRequest} className="space-y-4">
                  <div>
                    <label htmlFor="deposit-amount-input" className="text-xs uppercase tracking-wider font-bold text-black block mb-1.5">
                      Top-Up Amount (₹)
                    </label>
                    <input
                      id="deposit-amount-input"
                      type="number"
                      min="1"
                      max="10000000"
                      step="1"
                      required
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

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="deposit-ref-input" className="text-xs uppercase tracking-wider font-bold text-black block mb-1.5">
                        Payment Reference / UTR
                      </label>
                      <input
                        id="deposit-ref-input"
                        type="text"
                        maxLength={120}
                        placeholder="e.g. UPI-9082112233"
                        value={depositReference}
                        onChange={(e) => setDepositReference(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div>
                      <label htmlFor="deposit-note-input" className="text-xs uppercase tracking-wider font-bold text-black block mb-1.5">
                        Note for Admin
                      </label>
                      <input
                        id="deposit-note-input"
                        type="text"
                        maxLength={255}
                        placeholder="Optional verification note"
                        value={depositNote}
                        onChange={(e) => setDepositNote(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black text-xs focus:outline-none focus:border-gold"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loadingDeposit}
                    className="w-full py-3.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-sm"
                  >
                    {loadingDeposit ? 'Submitting Request...' : 'Submit Top-Up Request for Approval'}
                  </button>
                </form>
              </div>

              <div className="bg-white rounded-sm border border-cream-border p-6 sm:p-8 space-y-6 shadow-sm">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                    Ledger Summary
                  </span>
                  <h2 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                    <Clock className="w-5 h-5 text-gold-dark" aria-hidden="true" /> Escrow Balance &amp; Totals
                  </h2>
                </div>

                <div className="p-5 rounded-sm bg-cream border border-cream-border space-y-4 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-cream-border">
                    <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Liquid Purse Balance:</span>
                    <span className="text-black font-mono font-bold text-sm">{formatINR(wallet?.balance ?? 0, 2)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-cream-border">
                    <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Pending Approval Requests:</span>
                    <span className="text-amber-700 font-mono font-bold text-sm">{pendingRequestCount}</span>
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
                    <span className="text-neutral-700 uppercase tracking-wider text-[10px] font-semibold">Settlement Architecture:</span>
                    <span className="text-black font-mono font-semibold">Atomic Escrow Ledger</span>
                  </div>
                </div>
              </div>
            </div>

            {/* My Purse Top-Up Requests Status Table */}
            <div className="bg-white rounded-sm border border-cream-border p-6 sm:p-8 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block">Approval Queue</span>
                  <h2 className="font-serif text-xl font-bold text-black">My Purse Top-Up Requests ({depositRequests.length})</h2>
                </div>
                {loadingPortfolio && (
                  <span className="text-[11px] font-mono text-neutral-600">Syncing...</span>
                )}
              </div>

              {depositRequests.length === 0 ? (
                <p className="text-xs text-neutral-700 py-6 text-center">
                  No top-up requests submitted yet. Submit the form above to request funds approval from an administrator.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                        <th className="py-3">Reference</th>
                        <th className="py-3">Amount</th>
                        <th className="py-3">Status</th>
                        <th className="py-3">Admin Remarks</th>
                        <th className="py-3">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-border">
                      {depositRequests.map((req) => (
                        <tr key={req.id}>
                          <td className="py-3 font-mono text-black">
                            <div className="font-bold">{req.paymentReference || req.requestId}</div>
                            {req.userNote && <div className="text-[11px] font-sans text-neutral-700">{req.userNote}</div>}
                          </td>
                          <td className="py-3 font-mono font-bold text-black">{formatINR(req.amount, 2)}</td>
                          <td className="py-3">
                            <span
                              className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${
                                req.status === 'APPROVED'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : req.status === 'REJECTED'
                                    ? 'bg-red-100 text-red-800 border-red-300'
                                    : 'bg-amber-100 text-amber-900 border-amber-300'
                              }`}
                            >
                              {req.status}
                            </span>
                          </td>
                          <td className="py-3 text-neutral-800">{req.adminRemarks || '—'}</td>
                          <td className="py-3 font-mono text-neutral-700">{formatBidDateTime(req.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Transactions (Red for Deducted, Green for Credited) */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-serif text-2xl font-bold text-black">Purse Ledger &amp; Transactions</h2>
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
              <h2 className="font-serif text-2xl font-bold text-black">Lots Listed by You</h2>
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
