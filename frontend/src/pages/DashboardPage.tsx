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
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-surface border border-border rounded-md p-8 text-center shadow-sm">
          <p className="text-muted text-sm mb-4">Please sign in to view your dashboard.</p>
          <Link to="/login" className="px-4 py-2 rounded-md bg-cherry text-ivory text-sm font-medium hover:bg-cherry-hover transition-colors">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Welcome Bar */}
        <div className="bg-surface rounded-md border border-border p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-md bg-cherry flex items-center justify-center text-ivory font-bold text-lg">
              {user.username.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">{user.username}</h1>
              <p className="text-xs text-muted font-mono">{user.email} • Role: <span className="text-cherry font-semibold">{user.role}</span></p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:flex-initial p-3 px-5 rounded-md bg-background border border-border text-right">
              <span className="text-[11px] uppercase tracking-wider text-muted font-medium block">Wallet Balance</span>
              <span className="text-2xl font-bold font-mono text-cherry">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b border-border pb-2 text-sm font-medium">
          <button
            onClick={() => setActiveTab('wallet')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
              activeTab === 'wallet' ? 'bg-cherry text-ivory font-semibold' : 'text-muted hover:text-foreground'
            }`}
          >
            <Wallet className="w-4 h-4" />
            Wallet & Deposit
          </button>
          <button
            onClick={() => setActiveTab('bids')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
              activeTab === 'bids' ? 'bg-cherry text-ivory font-semibold' : 'text-muted hover:text-foreground'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            My Bids ({userBids.length})
          </button>
          <button
            onClick={() => setActiveTab('auctions')}
            className={`px-4 py-2 rounded-md transition-colors flex items-center gap-2 ${
              activeTab === 'auctions' ? 'bg-cherry text-ivory font-semibold' : 'text-muted hover:text-foreground'
            }`}
          >
            <Award className="w-4 h-4" />
            My Listed Auctions ({userAuctions.length})
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === 'wallet' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-surface rounded-md border border-border p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-cherry" /> Instant Digital Wallet Deposit
              </h3>
              <p className="text-xs text-muted leading-relaxed">
                Top up your simulated auction balance to participate in competitive real-time bidding across all categories.
              </p>

              {depositSuccess && (
                <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Deposit processed successfully! New balance updated.</span>
                </div>
              )}

              <form onSubmit={handleDeposit} className="space-y-4 pt-2">
                <div>
                  <label className="text-xs text-foreground font-medium block mb-1">Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground font-mono font-bold text-base focus:outline-none focus:border-cherry"
                  />
                </div>

                <div className="flex gap-2">
                  {['100', '250', '500', '1000', '5000'].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDepositAmount(val)}
                      className="flex-1 py-1.5 rounded-md bg-background border border-border text-xs font-mono font-medium text-muted hover:text-cherry transition-colors"
                    >
                      +${val}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={loadingDeposit}
                  className="w-full py-2.5 rounded-md bg-cherry text-ivory hover:bg-cherry-hover font-medium text-sm transition-colors shadow-sm"
                >
                  {loadingDeposit ? 'Crediting Wallet...' : 'Add Funds Instantly'}
                </button>
              </form>
            </div>

            <div className="bg-surface rounded-md border border-border p-6 space-y-4 shadow-sm">
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                <Clock className="w-4 h-4 text-cherry" /> Wallet Ledger Overview
              </h3>
              <div className="p-4 rounded-md bg-background border border-border space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted">Available Liquid Balance:</span>
                  <span className="text-cherry font-mono font-bold">${wallet ? wallet.balance.toFixed(2) : '0.00'}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-border">
                  <span className="text-muted">Escrow Settlement Status:</span>
                  <span className="text-foreground font-medium">Synchronized</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-muted">Payment Node:</span>
                  <span className="text-muted font-mono">payment-service :8084</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bids' && (
          <div className="bg-surface rounded-md border border-border p-6 shadow-sm">
            <h3 className="text-base font-bold text-foreground mb-4">Your Recent Bid Placements</h3>
            {userBids.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">You haven't placed any bids yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted">
                      <th className="py-2">Auction ID</th>
                      <th className="py-2">Bid Amount</th>
                      <th className="py-2">Timestamp</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono">
                    {userBids.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2.5 font-semibold text-foreground">Listing #{b.auctionId}</td>
                        <td className="py-2.5 font-bold text-cherry">${b.bidAmount.toFixed(2)}</td>
                        <td className="py-2.5 text-muted">{new Date(b.bidTime).toLocaleString()}</td>
                        <td className="py-2.5 text-right">
                          <Link to={`/auctions/${b.auctionId}`} className="text-cherry font-medium hover:underline">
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
          <div className="bg-surface rounded-md border border-border p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-foreground">Auctions Created by You</h3>
              <Link to="/create-auction" className="px-3 py-1.5 rounded-md bg-cherry text-ivory text-xs font-medium flex items-center gap-1 hover:bg-cherry-hover transition-colors">
                <Plus className="w-3.5 h-3.5" /> New Listing
              </Link>
            </div>

            {userAuctions.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">You haven't listed any items for auction yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-border text-muted">
                      <th className="py-2">Item</th>
                      <th className="py-2">Category</th>
                      <th className="py-2">Highest Bid</th>
                      <th className="py-2">Status</th>
                      <th className="py-2 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {userAuctions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 font-semibold text-foreground">{a.title}</td>
                        <td className="py-2.5 text-muted">{a.category}</td>
                        <td className="py-2.5 font-mono font-bold text-cherry">${(a.currentHighestBid || a.startingPrice).toFixed(2)}</td>
                        <td className="py-2.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                            a.status === 'ACTIVE' ? 'bg-cherry-50 text-cherry border-cherry-100 font-bold' : 'bg-background text-muted border-border'
                          }`}>
                            {a.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right">
                          <Link to={`/auctions/${a.id}`} className="text-cherry font-medium hover:underline">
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
