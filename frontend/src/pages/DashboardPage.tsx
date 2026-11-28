import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, BidRecord } from '../types';
import { Wallet, TrendingUp, Award, DollarSign, PlusCircle, CheckCircle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { user, wallet, refreshWallet } = useAuth();
  const [depositAmount, setDepositAmount] = useState('500');
  const [depositSuccess, setDepositSuccess] = useState(false);
  const [loadingDeposit, setLoadingDeposit] = useState(false);
  const [userBids, setUserBids] = useState<BidRecord[]>([]);
  const [userAuctions, setUserAuctions] = useState<AuctionItem[]>([]);
  const [activeTab, setActiveTab] = useState<'bids' | 'auctions' | 'wallet'>('wallet');

  useEffect(() => {
    if (!user) return;

    // Fetch user bids
    api.get(`/bids/user/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) setUserBids(res.data);
    }).catch(() => {});

    // Fetch user auctions
    api.get(`/auctions/seller/${user.id}`).then((res) => {
      if (Array.isArray(res.data)) setUserAuctions(res.data);
    }).catch(() => {});
  }, [user]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const amt = parseFloat(depositAmount);
    if (isNaN(amt) || amt <= 0) return;

    setLoadingDeposit(true);
    try {
      await api.post('/payments/wallet/deposit', null, {
        params: { userId: user.id, amount: amt }
      });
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
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-400">Please sign in to view your dashboard.</p>
        <Link to="/login" className="mt-4 inline-block text-electric-500 font-bold">Sign In</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Bar */}
      <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-electric-500 to-accent-purple flex items-center justify-center text-white font-black text-xl shadow-lg shadow-electric-500/25">
            {user.username.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{user.username}</h1>
            <p className="text-xs text-slate-400">{user.email} • Role: <span className="text-electric-500 font-bold">{user.role}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="flex-1 sm:flex-initial p-3 px-5 rounded-2xl bg-navy-900 border border-navy-700 text-right">
            <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">Wallet Balance</span>
            <span className="text-2xl font-black text-emerald-400">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-navy-800 pb-2 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('wallet')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'wallet' ? 'bg-electric-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4" />
          Wallet & Deposit
        </button>
        <button
          onClick={() => setActiveTab('bids')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'bids' ? 'bg-electric-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          My Bids ({userBids.length})
        </button>
        <button
          onClick={() => setActiveTab('auctions')}
          className={`px-4 py-2 rounded-xl transition flex items-center gap-2 ${
            activeTab === 'auctions' ? 'bg-electric-500 text-white' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Award className="w-4 h-4" />
          My Listed Auctions ({userAuctions.length})
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'wallet' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" /> Instant Digital Wallet Deposit
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Top up your simulated auction balance to participate in competitive real-time bidding across all categories.
            </p>

            {depositSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                <span>Deposit processed successfully! New balance updated.</span>
              </div>
            )}

            <form onSubmit={handleDeposit} className="space-y-4 pt-2">
              <div>
                <label className="text-xs text-slate-300 font-semibold block mb-1">Amount ($)</label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white font-bold text-lg focus:outline-none focus:border-electric-500"
                />
              </div>

              <div className="flex gap-2">
                {['100', '250', '500', '1000', '5000'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDepositAmount(val)}
                    className="flex-1 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    +${val}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={loadingDeposit}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm shadow-xl shadow-emerald-500/25 transition"
              >
                {loadingDeposit ? 'Crediting Wallet...' : 'Add Funds Instantly'}
              </button>
            </form>
          </div>

          <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-electric-500" /> Wallet Overview
            </h3>
            <div className="p-4 rounded-2xl bg-navy-900 border border-navy-700 space-y-3 text-xs">
              <div className="flex justify-between py-1 border-b border-navy-800">
                <span className="text-slate-400">Available Liquid Funds:</span>
                <span className="text-emerald-400 font-bold">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-navy-800">
                <span className="text-slate-400">Ledger Status:</span>
                <span className="text-sky-400 font-medium">Synchronized</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Microservice Node:</span>
                <span className="text-slate-300 font-mono">payment-service :8084</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'bids' && (
        <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6">
          <h3 className="text-lg font-bold text-white mb-4">Your Recent Bid Placements</h3>
          {userBids.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">You haven't placed any bids yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-700 text-slate-400">
                    <th className="py-2.5">Auction ID</th>
                    <th className="py-2.5">Bid Amount</th>
                    <th className="py-2.5">Timestamp</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-700/60">
                  {userBids.map((b) => (
                    <tr key={b.id}>
                      <td className="py-3 font-semibold text-white">Auction #{b.auctionId}</td>
                      <td className="py-3 font-bold text-emerald-400">${b.bidAmount.toFixed(2)}</td>
                      <td className="py-3 text-slate-400">{new Date(b.bidTime).toLocaleString()}</td>
                      <td className="py-3 text-right">
                        <Link to={`/auctions/${b.auctionId}`} className="text-electric-500 font-semibold hover:underline">
                          View Auction →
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

      {activeTab === 'auctions' && (
        <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Auctions Created by You</h3>
            <Link to="/create-auction" className="px-3 py-1.5 rounded-lg bg-electric-500 text-white text-xs font-semibold flex items-center gap-1">
              <PlusCircle className="w-3.5 h-3.5" /> New Auction
            </Link>
          </div>

          {userAuctions.length === 0 ? (
            <p className="text-sm text-slate-400 py-6 text-center">You haven't listed any items for auction yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-navy-700 text-slate-400">
                    <th className="py-2.5">Item</th>
                    <th className="py-2.5">Category</th>
                    <th className="py-2.5">Highest Bid</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-700/60">
                  {userAuctions.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 font-semibold text-white">{a.title}</td>
                      <td className="py-3 text-slate-400">{a.category}</td>
                      <td className="py-3 font-bold text-white">${(a.currentHighestBid || a.startingPrice).toFixed(2)}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          a.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-300'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <Link to={`/auctions/${a.id}`} className="text-electric-500 font-semibold hover:underline">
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
  );
};
