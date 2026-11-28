import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, BidRecord } from '../types';
import { Wallet, TrendingUp, Award, DollarSign, Plus, CheckCircle, Clock } from 'lucide-react';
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
      <div className="min-h-[calc(100vh-3.5rem)] bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-ivory text-black border border-box-border rounded-lg p-8 text-center shadow-md">
          <p className="text-neutral-800 text-sm font-semibold mb-4">Please sign in to view your dashboard.</p>
          <Link to="/login" className="px-5 py-2.5 rounded-md bg-cherry text-ivory text-sm font-semibold hover:bg-cherry-hover transition-colors shadow-sm">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Welcome Bar: #FCF6F5 box with black text */}
        <div className="bg-ivory text-black rounded-lg border border-box-border p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-md bg-cherry flex items-center justify-center text-ivory font-bold text-lg shadow-sm">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-black">{user.username}</h1>
              <p className="text-xs text-neutral-700 font-mono mt-0.5">{user.email} • Role: <span className="text-black font-bold uppercase">{user.role}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial p-3 px-5 rounded-md bg-white border border-box-border text-right shadow-sm">
              <span className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">Wallet Balance</span>
              <span className="text-2xl font-bold font-mono text-black">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-ivory/30 pb-3 text-sm font-medium">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 shadow-sm ${
              activeTab === 'wallet' ? 'bg-ivory text-black font-bold' : 'text-ivory hover:text-white border border-ivory/20'
            }`}
          >
            <Wallet className="w-4 h-4" />
            Wallet & Deposit
          </button>
          <button
            onClick={() => setActiveTab('bids')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 shadow-sm ${
              activeTab === 'bids' ? 'bg-ivory text-black font-bold' : 'text-ivory hover:text-white border border-ivory/20'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            My Bids ({userBids.length})
          </button>
          <button
            onClick={() => setActiveTab('auctions')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 shadow-sm ${
              activeTab === 'auctions' ? 'bg-ivory text-black font-bold' : 'text-ivory hover:text-white border border-ivory/20'
            }`}
          >
            <Award className="w-4 h-4" />
            My Listed Auctions ({userAuctions.length})
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-ivory text-black rounded-lg border border-box-border p-6 space-y-4 shadow-md">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-cherry" /> Instant Digital Wallet Deposit
              </h3>
              <p className="text-xs text-neutral-700 leading-relaxed">
                Top up your simulated auction balance to participate in competitive real-time bidding across all categories.
              </p>

              {depositSuccess && (
                <div className="p-3 rounded-md bg-white border border-black text-black text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-black" />
                  <span className="font-semibold">Deposit processed successfully! New balance updated.</span>
                </div>
              )}

              <form onSubmit={handleDeposit} className="space-y-4 pt-2">
                <div>
                  <label className="text-xs text-neutral-800 font-semibold block mb-1">Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md bg-white border border-box-border text-black font-mono font-bold text-base focus:outline-none focus:border-cherry"
                  />
                </div>

                <div className="flex gap-2">
                  {['100', '250', '500', '1000', '5000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDepositAmount(val)}
                      className="flex-1 py-1.5 rounded-md bg-white border border-box-border text-xs font-mono font-bold text-black hover:border-black transition-colors"
                    >
                      +${val}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loadingDeposit}
                  className="w-full py-2.5 rounded-md bg-cherry text-ivory hover:bg-cherry-hover font-semibold text-sm transition-colors shadow-sm"
                >
                  {loadingDeposit ? 'Crediting Wallet...' : 'Add Funds Instantly'}
                </button>
              </form>
            </div>

            <div className="bg-ivory text-black rounded-lg border border-box-border p-6 space-y-4 shadow-md">
              <h3 className="text-base font-bold text-black flex items-center gap-2">
                <Clock className="w-4 h-4 text-cherry" /> Wallet Ledger Overview
              </h3>
              <div className="p-4 rounded-md bg-white border border-box-border space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-box-border">
                  <span className="text-neutral-700">Available Liquid Balance:</span>
                  <span className="text-black font-mono font-bold">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-box-border">
                  <span className="text-neutral-700">Escrow Settlement Status:</span>
                  <span className="text-black font-bold">Synchronized</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-700">Payment Node:</span>
                  <span className="text-neutral-800 font-mono font-semibold">payment-service :8084</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bids' && (
          <div className="bg-ivory text-black rounded-lg border border-box-border p-6 shadow-md">
            <h3 className="text-base font-bold text-black mb-4">Your Recent Bid Placements</h3>
            {userBids.length === 0 ? (
              <p className="text-sm text-neutral-700 py-6 text-center">You haven't placed any bids yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-box-border text-neutral-700">
                      <th className="py-2.5">Auction ID</th>
                      <th className="py-2.5">Bid Amount</th>
                      <th className="py-2.5">Timestamp</th>
                      <th className="py-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-box-border font-mono">
                    {userBids.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-bold text-black">Listing #{b.auctionId}</td>
                        <td className="py-2.5 font-bold text-cherry">${b.bidAmount.toFixed(2)}</td>
                        <td className="py-2.5 text-neutral-700">{new Date(b.bidTime).toLocaleString()}</td>
                        <td className="py-2.5 text-right">
                          <Link to={`/auctions/${b.auctionId}`} className="text-black font-bold hover:underline">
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
          <div className="bg-ivory text-black rounded-lg border border-box-border p-6 shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-black">Auctions Created by You</h3>
              <Link to="/create-auction" className="px-3.5 py-1.5 rounded-md bg-cherry text-ivory text-xs font-semibold flex items-center gap-1.5 hover:bg-cherry-hover transition-colors shadow-sm">
                <Plus className="w-3.5 h-3.5" /> New Listing
              </Link>
            </div>

            {userAuctions.length === 0 ? (
              <p className="text-sm text-neutral-700 py-6 text-center">You haven't listed any items for auction yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-box-border text-neutral-700">
                      <th className="py-2.5">Item</th>
                      <th className="py-2.5">Category</th>
                      <th className="py-2.5">Highest Bid</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-box-border">
                    {userAuctions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 font-bold text-black">{a.title}</td>
                        <td className="py-2.5 text-neutral-700">{a.category}</td>
                        <td className="py-2.5 font-mono font-bold text-cherry">${(a.currentHighestBid || a.startingPrice).toFixed(2)}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                            a.status === 'ACTIVE' ? 'bg-white text-black border-black font-bold' : 'bg-white text-neutral-700 border-box-border'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <Link to={`/auctions/${a.id}`} className="text-black font-bold hover:underline">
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
