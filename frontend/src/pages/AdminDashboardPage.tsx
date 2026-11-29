import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import type { AuctionItem, Coupon, WalletDepositRequestItem, UserRole } from '../types';
import { formatINR, formatBidDateTime, formatCountdown, toLocalISOString, extractApiErrorMessage } from '../utils/format';
import {
  ShieldAlert,
  Users,
  Gavel,
  RefreshCw,
  Ticket,
  Plus,
  Trash2,
  StopCircle,
  PlusCircle,
  CheckCircle,
  AlertCircle,
  Wallet,
  Check,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminDashboardPage: React.FC = () => {
  const { user, refreshWallet } = useAuth();
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [depositRequests, setDepositRequests] = useState<WalletDepositRequestItem[]>([]);
  const [requestRemarks, setRequestRemarks] = useState<Record<number, string>>({});
  const [reviewingRequestId, setReviewingRequestId] = useState<number | null>(null);
  const [updatingUserId, setUpdatingUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [auctionFilter, setAuctionFilter] = useState<'ALL' | 'LIVE' | 'ENDED'>('ALL');
  const [depositFilter, setDepositFilter] = useState<'PENDING' | 'ALL'>('PENDING');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [statusFeedback, setStatusFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Coupon creation form state
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState<'PERCENTAGE' | 'FIXED'>('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('10');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('2500');
  const [minOrderAmount, setMinOrderAmount] = useState('1000');
  const [maxUses, setMaxUses] = useState('50');
  const [expiryHours, setExpiryHours] = useState('168');
  const [creatingCoupon, setCreatingCoupon] = useState(false);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [aucRes, usrRes, cpnRes, depRes] = await Promise.allSettled([
        api.get('/auctions'),
        api.get('/users'),
        api.get('/payments/coupons?activeOnly=false'),
        api.get('/payments/wallet/deposit-requests'),
      ]);

      if (aucRes.status === 'fulfilled') {
        const d = aucRes.value.data;
        setAuctions(Array.isArray(d) ? d : d.content || []);
      }
      if (usrRes.status === 'fulfilled') {
        const u = usrRes.value.data;
        setUsers(Array.isArray(u) ? u : u.content || []);
      }
      if (cpnRes.status === 'fulfilled') {
        const c = cpnRes.value.data;
        setCoupons(Array.isArray(c) ? c : []);
      }
      if (depRes.status === 'fulfilled') {
        const dr = depRes.value.data;
        setDepositRequests(Array.isArray(dr) ? dr : []);
      }
    } catch (err) {
      console.error("Admin fetch error", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      fetchAdminData();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    setCreatingCoupon(true);
    setStatusFeedback(null);

    const hours = parseInt(expiryHours, 10);
    const expiresAt = hours > 0 ? toLocalISOString(new Date(Date.now() + hours * 60 * 60 * 1000)) : null;

    try {
      await api.post('/payments/coupons', {
        code: code.trim().toUpperCase(),
        description: description.trim() || `${discountValue}${discountType === 'PERCENTAGE' ? '%' : ' INR'} Promo Discount`,
        discountType,
        discountValue: parseFloat(discountValue),
        maxDiscountAmount: discountType === 'PERCENTAGE' && maxDiscountAmount ? parseFloat(maxDiscountAmount) : null,
        minOrderAmount: minOrderAmount ? parseFloat(minOrderAmount) : 0,
        maxUses: maxUses ? parseInt(maxUses, 10) : null,
        expiresAt,
      });
      setCode('');
      setDescription('');
      setStatusFeedback({ type: 'ok', text: 'Promo coupon created and published for buyers!' });
      await fetchAdminData();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create coupon';
      setStatusFeedback({ type: 'err', text: typeof msg === 'string' ? msg : JSON.stringify(msg) });
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    try {
      await api.put(`/payments/coupons/${coupon.id}/toggle?active=${!coupon.active}`);
      await fetchAdminData();
    } catch (err: any) {
      setStatusFeedback({ type: 'err', text: err.response?.data?.message || 'Failed to update coupon' });
    }
  };

  const handleDeleteCoupon = async (id: number) => {
    if (!window.confirm('Delete this promo coupon permanently?')) return;
    try {
      await api.delete(`/payments/coupons/${id}`);
      await fetchAdminData();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to delete coupon') });
    }
  };

  const handleAdminStopAuction = async (id: number) => {
    if (!window.confirm(`Force-stop and settle Auction #${id}?`)) return;
    try {
      await api.post(`/auctions/${id}/close`);
      setStatusFeedback({ type: 'ok', text: `Auction #${id} stopped & settled.` });
      await fetchAdminData();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to stop auction') });
    }
  };

  const handleAdminExtendAuction = async (id: number) => {
    try {
      await api.post(`/auctions/${id}/extend?minutes=15`);
      setStatusFeedback({ type: 'ok', text: `Auction #${id} extended by +15 minutes.` });
      await fetchAdminData();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to extend auction') });
    }
  };

  const handleApproveDeposit = async (req: WalletDepositRequestItem) => {
    setReviewingRequestId(req.id);
    setStatusFeedback(null);
    try {
      const remarks = requestRemarks[req.id]?.trim() || 'Approved by administrator';
      await api.put(`/payments/wallet/deposit-requests/${req.id}/approve`, { remarks });
      setStatusFeedback({
        type: 'ok',
        text: `Approved top-up ${req.requestId} — credited ${formatINR(req.amount, 2)} to User #${req.userId}.`,
      });
      await fetchAdminData();
      await refreshWallet();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to approve top-up request') });
    } finally {
      setReviewingRequestId(null);
    }
  };

  const handleRejectDeposit = async (req: WalletDepositRequestItem) => {
    if (!window.confirm(`Reject top-up request ${req.requestId} for ${formatINR(req.amount, 2)}?`)) return;
    setReviewingRequestId(req.id);
    setStatusFeedback(null);
    try {
      const remarks = requestRemarks[req.id]?.trim() || 'Rejected by administrator';
      await api.put(`/payments/wallet/deposit-requests/${req.id}/reject`, { remarks });
      setStatusFeedback({
        type: 'ok',
        text: `Rejected top-up request ${req.requestId}. Wallet balance unchanged.`,
      });
      await fetchAdminData();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to reject top-up request') });
    } finally {
      setReviewingRequestId(null);
    }
  };

  const handleChangeUserRole = async (targetUser: any, newRole: UserRole) => {
    if (targetUser.role === newRole) return;
    if (!window.confirm(`Change role of "${targetUser.username}" to ${newRole}?`)) return;
    setUpdatingUserId(targetUser.id);
    setStatusFeedback(null);
    try {
      await api.put(`/users/${targetUser.id}/role`, { role: newRole });
      setStatusFeedback({ type: 'ok', text: `Updated ${targetUser.username}'s role to ${newRole}.` });
      await fetchAdminData();
    } catch (err: unknown) {
      setStatusFeedback({ type: 'err', text: extractApiErrorMessage(err, 'Failed to update user role') });
    } finally {
      setUpdatingUserId(null);
    }
  };

  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-4 py-16 text-center text-black">
        <div className="max-w-md w-full bg-white border border-cream-border rounded-sm p-10 shadow-sm space-y-4">
          <ShieldAlert className="w-10 h-10 text-gold-dark mx-auto mb-2" />
          <h1 className="font-serif text-2xl font-bold text-black">Restricted Console</h1>
          <p className="text-xs text-neutral-700">
            Administrator credentials are required to approve wallet top-ups, manage coupons, and inspect live &amp; ended auctions.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link to="/login" className="px-5 py-2.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold transition-all shadow-sm">
              Admin Sign In
            </Link>
            <Link to="/" className="px-5 py-2.5 rounded-sm bg-cream hover:bg-neutral-200 text-black border border-cream-border text-xs uppercase tracking-wider font-bold transition-all">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const liveAuctions = auctions.filter((a) => a.status === 'ACTIVE');
  const endedAuctions = auctions.filter((a) => a.status === 'CLOSED' || a.status === 'CANCELLED');
  const displayedAuctions = auctionFilter === 'LIVE'
    ? liveAuctions
    : auctionFilter === 'ENDED'
      ? endedAuctions
      : auctions;

  const pendingDepositRequests = depositRequests.filter((r) => r.status === 'PENDING');
  const displayedDepositRequests = depositFilter === 'PENDING' ? pendingDepositRequests : depositRequests;

  return (
    <div className="min-h-screen bg-cream text-black py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8 sm:space-y-10">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-cream-border">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
              Platform Administration &bull; {user.username}
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-black">
              BidVelocity Admin Control Center
            </h1>
          </div>
          <button
            type="button"
            onClick={fetchAdminData}
            className="flex items-center gap-2 px-5 py-2.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold transition-all shadow-sm self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-black ${loading ? 'animate-spin' : ''}`} /> Refresh Ledger
          </button>
        </div>

        {statusFeedback && (
          <div className={`p-4 rounded-sm border text-xs font-semibold flex items-center gap-2 ${
            statusFeedback.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-red-50 border-red-300 text-red-800'
          }`}>
            {statusFeedback.type === 'ok' ? <CheckCircle className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
            <span>{statusFeedback.text}</span>
          </div>
        )}

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
          <div className="p-5 sm:p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Pending Top-Ups</span>
              <Wallet className="w-4 h-4 text-amber-600" />
            </div>
            <div className="font-serif text-3xl font-bold text-black">{pendingDepositRequests.length}</div>
          </div>

          <div className="p-5 sm:p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Live Auctions</span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
            </div>
            <div className="font-serif text-3xl font-bold text-black">{liveAuctions.length}</div>
          </div>

          <div className="p-5 sm:p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Ended / Settled Lots</span>
              <Gavel className="w-4 h-4 text-gold-dark" />
            </div>
            <div className="font-serif text-3xl font-bold text-black">{endedAuctions.length}</div>
          </div>

          <div className="p-5 sm:p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Active Coupons</span>
              <Ticket className="w-4 h-4 text-gold-dark" />
            </div>
            <div className="font-serif text-3xl font-bold text-black">{coupons.filter(c => c.active).length}</div>
          </div>

          <div className="p-5 sm:p-6 rounded-sm bg-white border border-cream-border shadow-sm">
            <div className="flex items-center justify-between text-neutral-700 mb-2">
              <span className="text-[10px] font-bold uppercase tracking-wider">Registered Accounts</span>
              <Users className="w-4 h-4 text-gold-dark" />
            </div>
            <div className="font-serif text-3xl font-bold text-black">{users.length}</div>
          </div>
        </div>

        {/* Section 0: Wallet Top-Up Approval Queue */}
        <div className="bg-white rounded-sm border border-cream-border p-5 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-0.5">
                Escrow Security Control
              </span>
              <h2 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                <Wallet className="w-5 h-5 text-gold-dark" aria-hidden="true" />
                Wallet Deposit Requests ({pendingDepositRequests.length} Pending)
              </h2>
              <p className="text-xs text-neutral-700 mt-0.5">
                Collector top-ups remain pending until explicitly verified and approved here.
              </p>
            </div>
            <div className="inline-flex items-center rounded-sm border border-neutral-300 bg-cream p-1 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setDepositFilter('PENDING')}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase font-bold ${
                  depositFilter === 'PENDING' ? 'bg-gold text-black border border-gold-dark shadow-sm' : 'text-black'
                }`}
              >
                Pending ({pendingDepositRequests.length})
              </button>
              <button
                type="button"
                onClick={() => setDepositFilter('ALL')}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase font-bold ${
                  depositFilter === 'ALL' ? 'bg-gold text-black border border-gold-dark shadow-sm' : 'text-black'
                }`}
              >
                All ({depositRequests.length})
              </button>
            </div>
          </div>

          {displayedDepositRequests.length === 0 ? (
            <p className="text-xs text-neutral-700 py-6 text-center">
              {depositFilter === 'PENDING'
                ? 'No pending wallet top-up requests waiting for approval.'
                : 'No wallet top-up requests recorded yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                    <th className="py-3">Collector</th>
                    <th className="py-3">Amount</th>
                    <th className="py-3">Reference / Note</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Submitted</th>
                    <th className="py-3 text-right">Decision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-border">
                  {displayedDepositRequests.map((req) => {
                    const matchedUser = users.find((u) => u.id === req.userId);
                    const isPending = req.status === 'PENDING';
                    const isBusy = reviewingRequestId === req.id;
                    return (
                      <tr key={req.id}>
                        <td className="py-3.5 font-bold text-black">
                          {matchedUser?.username || `User #${req.userId}`}
                          <div className="text-[10px] font-mono font-normal text-neutral-600">{req.requestId}</div>
                        </td>
                        <td className="py-3.5 font-mono font-bold text-black">{formatINR(req.amount, 2)}</td>
                        <td className="py-3.5 text-neutral-800">
                          <div className="font-mono font-semibold">{req.paymentReference || '—'}</div>
                          {req.userNote && <div className="text-[11px] text-neutral-700">{req.userNote}</div>}
                        </td>
                        <td className="py-3.5">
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
                          {req.adminRemarks && !isPending && (
                            <div className="text-[10px] text-neutral-600 mt-1">{req.adminRemarks}</div>
                          )}
                        </td>
                        <td className="py-3.5 font-mono text-neutral-700">{formatBidDateTime(req.createdAt)}</td>
                        <td className="py-3.5 text-right">
                          {isPending ? (
                            <div className="inline-flex flex-wrap items-center justify-end gap-2">
                              <input
                                type="text"
                                aria-label={`Remarks for ${req.requestId}`}
                                placeholder="Remarks (optional)"
                                value={requestRemarks[req.id] || ''}
                                onChange={(e) => setRequestRemarks((prev) => ({ ...prev, [req.id]: e.target.value }))}
                                className="px-2.5 py-1 rounded-sm bg-cream border border-neutral-300 text-[11px] text-black w-36 focus:outline-none focus:border-gold"
                              />
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleApproveDeposit(req)}
                                className="px-2.5 py-1 rounded-sm bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-800 text-[10px] uppercase font-bold inline-flex items-center gap-1 disabled:opacity-60"
                              >
                                <Check className="w-3 h-3" /> {isBusy ? '...' : 'Approve'}
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRejectDeposit(req)}
                                className="px-2.5 py-1 rounded-sm bg-red-600 hover:bg-red-700 text-white border border-red-800 text-[10px] uppercase font-bold inline-flex items-center gap-1 disabled:opacity-60"
                              >
                                <X className="w-3 h-3" /> Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-[11px] font-mono text-neutral-600">
                              {req.reviewedAt ? formatBidDateTime(req.reviewedAt) : 'Reviewed'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section 1: Every Auction (Live & Ended Status Monitor) */}
        <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-black">All Auctions Status Monitor</h2>
              <p className="text-xs text-neutral-700 mt-0.5">Inspect every live &amp; ended lot, extend by +15 min, or force-stop &amp; settle.</p>
            </div>
            <div className="inline-flex items-center rounded-sm border border-neutral-300 bg-cream p-1">
              <button
                type="button"
                onClick={() => setAuctionFilter('ALL')}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase font-bold ${
                  auctionFilter === 'ALL' ? 'bg-gold text-black border border-gold-dark shadow-sm' : 'text-black'
                }`}
              >
                All ({auctions.length})
              </button>
              <button
                type="button"
                onClick={() => setAuctionFilter('LIVE')}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase font-bold ${
                  auctionFilter === 'LIVE' ? 'bg-gold text-black border border-gold-dark shadow-sm' : 'text-black'
                }`}
              >
                Live ({liveAuctions.length})
              </button>
              <button
                type="button"
                onClick={() => setAuctionFilter('ENDED')}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase font-bold ${
                  auctionFilter === 'ENDED' ? 'bg-gold text-black border border-gold-dark shadow-sm' : 'text-black'
                }`}
              >
                Ended ({endedAuctions.length})
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                  <th className="py-3">Lot</th>
                  <th className="py-3">Seller</th>
                  <th className="py-3">Current / Final Bid</th>
                  <th className="py-3">Winner</th>
                  <th className="py-3">Schedule / Timer</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-border">
                {displayedAuctions.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3.5 font-bold text-black">
                      <Link to={`/auctions/${a.id}`} className="hover:underline">
                        #{a.id} {a.title}
                      </Link>
                    </td>
                    <td className="py-3.5 text-neutral-800">{a.sellerName || `Seller #${a.sellerId}`}</td>
                    <td className="py-3.5 font-mono font-bold text-black">{formatINR(a.currentHighestBid || a.startingPrice, 2)}</td>
                    <td className="py-3.5 font-medium text-black">
                      {a.winnerId ? (a.winnerName || `User #${a.winnerId}`) : '—'}
                    </td>
                    <td className="py-3.5 font-mono text-neutral-800">
                      {a.status === 'ACTIVE'
                        ? formatCountdown(a.endTime, nowMs, true)
                        : formatBidDateTime(a.endTime)}
                    </td>
                    <td className="py-3.5">
                      <span className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider border ${
                        a.status === 'ACTIVE'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : 'bg-neutral-200 text-black border-neutral-300'
                      }`}>
                        {a.status === 'ACTIVE' ? 'LIVE' : `ENDED (${a.status})`}
                      </span>
                    </td>
                    <td className="py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                        {a.status === 'ACTIVE' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleAdminExtendAuction(a.id)}
                              className="px-2 py-1 rounded-sm bg-cream hover:bg-gold border border-neutral-300 text-[10px] font-bold text-black inline-flex items-center gap-1"
                            >
                              <PlusCircle className="w-3 h-3" /> +15m
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAdminStopAuction(a.id)}
                              className="px-2 py-1 rounded-sm bg-red-600 hover:bg-red-700 border border-red-800 text-[10px] font-bold text-white inline-flex items-center gap-1"
                            >
                              <StopCircle className="w-3 h-3" /> Stop
                            </button>
                          </>
                        )}
                        <Link
                          to={`/auctions/${a.id}`}
                          className="px-2.5 py-1 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-[10px] uppercase font-bold"
                        >
                          View
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 2: Admin Coupon Creation & Management Console */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm space-y-6">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                Promo Engine
              </span>
              <h2 className="font-serif text-2xl font-bold text-black flex items-center gap-2">
                <Ticket className="w-5 h-5 text-gold-dark" aria-hidden="true" /> Add New Coupon
              </h2>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label htmlFor="coupon-code-input" className="font-bold uppercase tracking-wider text-black block">Coupon Code *</label>
                <input
                  id="coupon-code-input"
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="e.g. LUXURY10 or DIWALI500"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono uppercase font-bold focus:outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="coupon-desc-input" className="font-bold uppercase tracking-wider text-black block">Description</label>
                <input
                  id="coupon-desc-input"
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Festival luxury auction discount"
                  className="w-full px-3.5 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="coupon-type-select" className="font-bold uppercase tracking-wider text-black block">Type</label>
                  <select
                    id="coupon-type-select"
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value as 'PERCENTAGE' | 'FIXED')}
                    className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-bold focus:outline-none focus:border-gold"
                  >
                    <option value="PERCENTAGE">Percentage (%)</option>
                    <option value="FIXED">Flat INR (₹)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="coupon-val-input" className="font-bold uppercase tracking-wider text-black block">
                    {discountType === 'PERCENTAGE' ? 'Percent (%)' : 'Discount (₹)'}
                  </label>
                  <input
                    id="coupon-val-input"
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {discountType === 'PERCENTAGE' && (
                  <div className="space-y-1">
                    <label htmlFor="coupon-cap-input" className="font-bold uppercase tracking-wider text-black block">Max Cap (₹)</label>
                    <input
                      id="coupon-cap-input"
                      type="number"
                      min="1"
                      value={maxDiscountAmount}
                      onChange={(e) => setMaxDiscountAmount(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold focus:outline-none focus:border-gold"
                    />
                  </div>
                )}
                <div className="space-y-1">
                  <label htmlFor="coupon-min-input" className="font-bold uppercase tracking-wider text-black block">Min Bid (₹)</label>
                  <input
                    id="coupon-min-input"
                    type="number"
                    min="0"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="coupon-uses-input" className="font-bold uppercase tracking-wider text-black block">Max Uses</label>
                  <input
                    id="coupon-uses-input"
                    type="number"
                    min="1"
                    value={maxUses}
                    onChange={(e) => setMaxUses(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold focus:outline-none focus:border-gold"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="coupon-hrs-input" className="font-bold uppercase tracking-wider text-black block">Valid (Hrs)</label>
                  <input
                    id="coupon-hrs-input"
                    type="number"
                    min="1"
                    value={expiryHours}
                    onChange={(e) => setExpiryHours(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creatingCoupon}
                className="w-full py-3 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-1.5 shadow-sm"
              >
                <Plus className="w-4 h-4 text-black" />
                <span>{creatingCoupon ? 'Creating Coupon...' : 'Publish Coupon'}</span>
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-sm border border-cream-border p-5 sm:p-8 shadow-sm space-y-6">
            <h2 className="font-serif text-2xl font-bold text-black">Active &amp; Scheduled Coupons ({coupons.length})</h2>
            {coupons.length === 0 ? (
              <p className="text-xs text-neutral-700 py-8 text-center">
                No coupons created yet. Use the form on the left to add promo coupons for buyers.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                      <th className="py-2.5">Code</th>
                      <th className="py-2.5">Discount</th>
                      <th className="py-2.5">Usage</th>
                      <th className="py-2.5">Status</th>
                      <th className="py-2.5 text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-border font-mono">
                    {coupons.map((c) => (
                      <tr key={c.id}>
                        <td className="py-3">
                          <span className="font-bold text-black">{c.code}</span>
                          {c.description && <div className="text-[11px] font-sans text-neutral-700">{c.description}</div>}
                        </td>
                        <td className="py-3 font-bold text-black">
                          {c.discountType === 'PERCENTAGE'
                            ? `${c.discountValue}%${c.maxDiscountAmount ? ` (up to ${formatINR(c.maxDiscountAmount)})` : ''}`
                            : formatINR(c.discountValue)}
                        </td>
                        <td className="py-3 text-neutral-800">
                          {c.usedCount} / {c.maxUses ?? '∞'}
                        </td>
                        <td className="py-3">
                          <button
                            type="button"
                            onClick={() => handleToggleCoupon(c)}
                            className={`px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase border ${
                              c.active
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                : 'bg-neutral-200 text-black border-neutral-300'
                            }`}
                          >
                            {c.active ? 'ACTIVE' : 'PAUSED'}
                          </button>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteCoupon(c.id)}
                            className="p-1.5 rounded-sm text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200"
                            title="Delete Coupon"
                            aria-label={`Delete coupon ${c.code}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Section 3: Registered Platform Accounts */}
        <div className="bg-white rounded-sm border border-cream-border p-5 sm:p-8 shadow-sm">
          <h2 className="font-serif text-xl font-bold text-black mb-6">Registered Platform Accounts ({users.length})</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                  <th className="py-2.5">ID</th>
                  <th className="py-2.5">Username</th>
                  <th className="py-2.5">Email</th>
                  <th className="py-2.5">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-border font-mono">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 text-neutral-700">#{u.id}</td>
                    <td className="py-3 font-bold text-black">{u.username}</td>
                    <td className="py-3 text-neutral-800">{u.email}</td>
                    <td className="py-3">
                      <select
                        aria-label={`Role for ${u.username}`}
                        value={u.role}
                        disabled={u.id === user.id || updatingUserId === u.id}
                        onChange={(e) => handleChangeUserRole(u, e.target.value as UserRole)}
                        className={`px-2 py-1 rounded-sm text-[10px] font-bold uppercase tracking-wider border focus:outline-none focus:border-gold ${
                          u.role === 'ADMIN' ? 'bg-gold text-black border-gold-dark' : 'bg-cream text-black border-cream-border'
                        } disabled:opacity-65`}
                      >
                        <option value="BUYER">BUYER</option>
                        <option value="SELLER">SELLER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
