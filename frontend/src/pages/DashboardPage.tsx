import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, BidRecord } from '../types';
import { Wallet, TrendingUp, Award, DollarSign, Plus, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user, wallet, refreshWallet } = useAuth();
  const [depositAmount, setDepositAmount] = useState('1000');
  const [depositSuccess, setDepositSuccess] = useState(false);
  const [loadingDeposit, setLoadingDeposit] = useState(false);
  const [userBids, setUserBids] = useState<BidRecord[]>([]);
  const [userAuctions, setUserAuctions] = useState<AuctionItem[]>([]);
  const [activeTab, setActiveTab] = useState<'bids' | 'auctions' | 'wallet'>('wallet');

  useEffect(() => {
    if (!user) return;

    // Fetch user bids
    api.get(`/bids/bidder/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) setUserBids(res.data);
    }).catch(() => { });

    // Fetch user auctions
    api.get(`/auctions/seller/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) setUserAuctions(res.data);
    }).catch(() => { });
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
      setTimeout(() => setDepositSuccess(false), 3000);
    } catch (err) {
      console.error("Deposit error", err);
    } finally {
      setLoadingDeposit(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-10 text-center shadow-sm space-y-4">
          <span className="font-serif text-2xl font-bold text-neutral-900 block">Collector Access</span>
          <p className="text-xs text-neutral-500">Please sign in to access your digital wallet and active bidding portfolio.</p>
          <Link to="/login" className="inline-block px-6 py-3 rounded-sm bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-wider font-bold transition-all shadow-sm">
            Sign In to Account
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream text-neutral-900 py-12 px-6 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Welcome Bar: White card on cream backdrop */}
        <div className="bg-white rounded-sm border border-cream-border p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-sm bg-midnight flex items-center justify-center text-gold font-serif font-bold text-2xl shadow-sm border border-gold/30">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-0.5">
                Verified Account
              </span>
              <h1 className="font-serif text-2xl sm:text-3xl font-bold text-neutral-900">{user.username}</h1>
              <p className="text-xs text-neutral-500 font-mono mt-1">{user.email} • Role: <span className="text-neutral-900 font-bold uppercase">{user.role}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial p-4 px-6 rounded-sm bg-cream border border-cream-border text-right">
              <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 font-semibold block">Liquid Escrow Balance</span>
              <span className="font-serif text-3xl font-bold text-neutral-900">${wallet ? wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-3 border-b border-cream-border pb-3 text-xs uppercase tracking-wider font-bold">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 ${
              activeTab === 'wallet' ? 'bg-midnight text-white shadow-sm' : 'bg-white text-neutral-600 hover:text-neutral-900 border border-cream-border'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            Wallet & Deposit
          </button>
          <button
            onClick={() => setActiveTab('bids')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 ${
              activeTab === 'bids' ? 'bg-midnight text-white shadow-sm' : 'bg-white text-neutral-600 hover:text-neutral-900 border border-cream-border'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            My Bids ({userBids.length})
          </button>
          <button
            onClick={() => setActiveTab('auctions')}
            className={`px-5 py-2.5 rounded-sm transition-all flex items-center gap-2 ${
              activeTab === 'auctions' ? 'bg-midnight text-white shadow-sm' : 'bg-white text-neutral-600 hover:text-neutral-900 border border-cream-border'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            My Listed Lots ({userAuctions.length})
          </button>
        </div>

        {/* Tab 1: Wallet & Deposit */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-sm border border-cream-border p-8 space-y-6 shadow-sm">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                  Digital Ledger
                </span>
                <h3 className="font-serif text-2xl font-bold text-neutral-900 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-gold" /> Deposit Escrow Funds
                </h3>
                <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                  Deposit funds to participate in live bidding across authenticated watch, automotive, and fine art auctions.
                </p>
              </div>

              {depositSuccess && (
                <div className="p-3.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <span className="font-semibold">Deposit processed instantly! Escrow balance updated.</span>
                </div>
              )}

              <form onSubmit={handleDeposit} className="space-y-5">
                <div>
                  <label className="text-xs uppercase tracking-wider font-bold text-neutral-700 block mb-1.5">
                    Deposit Amount ($)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 font-mono font-bold text-base focus:outline-none focus:border-gold"
                  />
                </div>

                <div className="flex gap-2">
                  {['250', '500', '1000', '5000', '10000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDepositAmount(val)}
                      className="flex-1 py-2 rounded-sm bg-cream border border-cream-border text-xs font-mono font-bold text-neutral-800 hover:border-gold hover:text-gold transition-colors"
                    >
                      +${val}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loadingDeposit}
                  className="w-full py-3.5 rounded-sm bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-sm"
                >
                  {loadingDeposit ? 'Processing Escrow Deposit...' : 'Confirm Deposit'}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-sm border border-cream-border p-8 space-y-6 shadow-sm">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                  Node Status
                </span>
                <h3 className="font-serif text-2xl font-bold text-neutral-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gold" /> Escrow Balance Ledger
                </h3>
              </div>

              <div className="p-5 rounded-sm bg-cream border border-cream-border space-y-4 text-xs">
                <div className="flex justify-between py-1.5 border-b border-cream-border">
                  <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Liquid Balance:</span>
                  <span className="text-neutral-900 font-mono font-bold text-sm">${wallet ? wallet.balance.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}</span>
                </div>
                <div className="flex justify-between py-1.5 border-b border-cream-border">
                  <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Settlement Node:</span>
                  <span className="text-neutral-900 font-semibold">Active & Synchronized</span>
                </div>
                <div className="flex justify-between py-1.5">
                  <span className="text-neutral-500 uppercase tracking-wider text-[10px]">Microservice Router:</span>
                  <span className="text-neutral-600 font-mono">payment-service :8084</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: My Bids */}
        {activeTab === 'bids' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
            <h3 className="font-serif text-2xl font-bold text-neutral-900 mb-6">Your Recent Bid Placements</h3>
            {userBids.length === 0 ? (
              <p className="text-xs text-neutral-500 py-10 text-center">You haven't placed any bids yet. Explore our curated lots to begin.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-neutral-500 uppercase tracking-wider text-[10px]">
                      <th className="py-3">Lot ID</th>
                      <th className="py-3">Bid Amount</th>
                      <th className="py-3">Timestamp</th>
                      <th className="py-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border font-mono">
                    {userBids.map((b) => (
                      <tr key={b.id}>
                        <td className="py-3.5 font-bold text-neutral-900">Lot #{b.auctionId}</td>
                        <td className="py-3.5 font-bold text-neutral-900">${b.bidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="py-3.5 text-neutral-500">{new Date(b.bidTime).toLocaleString()}</td>
                        <td className="py-3.5 text-right">
                          <Link to={`/auctions/${b.auctionId}`} className="text-xs uppercase tracking-wider font-bold text-gold hover:underline">
                            View Lot →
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

        {/* Tab 3: My Auctions */}
        {activeTab === 'auctions' && (
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif text-2xl font-bold text-neutral-900">Lots Listed by You</h3>
              <Link to="/create-auction" className="px-4 py-2 rounded-sm bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all shadow-sm">
                <Plus className="w-3.5 h-3.5" /> Consign New Lot
              </Link>
            </div>

            {userAuctions.length === 0 ? (
              <p className="text-xs text-neutral-500 py-10 text-center">You haven't consigned any lots for auction yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-neutral-500 uppercase tracking-wider text-[10px]">
                      <th className="py-3">Title</th>
                      <th className="py-3">Category</th>
                      <th className="py-3">Current Bid</th>
                      <th className="py-3">Status</th>
                      <th className="py-3 text-right">Catalog</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border">
                    {userAuctions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3.5 font-bold text-neutral-900">{a.title}</td>
                        <td className="py-3.5 text-neutral-500">{a.category}</td>
                        <td className="py-3.5 font-mono font-bold text-neutral-900">${(a.currentHighestBid || a.startingPrice).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="py-3.5">
                          <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                            a.status === 'ACTIVE' ? 'bg-midnight text-gold border-white/20' : 'bg-cream text-neutral-600 border-cream-border'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link to={`/auctions/${a.id}`} className="text-xs uppercase tracking-wider font-bold text-gold hover:underline">
                            View →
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
      </div>
    </div>
  );
};
