import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AuctionItem, BidRecord, Coupon, CouponApplication } from '../types';
import {
  formatINR,
  formatBidDateTime,
  formatCountdown,
  FALLBACK_AUCTION_IMAGE,
  getEffectiveAuctionPrice,
  getEffectiveMinIncrement,
  extractApiErrorMessage,
} from '../utils/format';
import { Client } from '@stomp/stompjs';
import {
  ShieldCheck,
  Tag,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  ArrowLeft,
  ArrowUpRight,
  Wallet,
  Columns2,
  Maximize2,
  Expand,
  Minimize2,
  Clock,
  StopCircle,
  PlusCircle,
  Ticket,
} from 'lucide-react';

export const AuctionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, wallet, refreshWallet } = useAuth();

  const [auction, setAuction] = useState<AuctionItem | null>(null);
  const [bids, setBids] = useState<BidRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Controls for layout & timer
  const [viewLayout, setViewLayout] = useState<'split' | 'theater'>('split');
  const [imageFit, setImageFit] = useState<'cover' | 'contain'>('cover');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [actionLoading, setActionLoading] = useState<'stop' | 'extend' | null>(null);

  // Coupon state
  const [couponCode, setCouponCode] = useState('');
  const [activeCoupons, setActiveCoupons] = useState<Coupon[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponApplication | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const normalizeBid = (b: any): BidRecord => ({
    ...b,
    bidAmount: Number(b.bidAmount ?? b.amount ?? 0),
    bidTime: b.bidTime || b.bidTimestamp || b.acceptedAt || '',
  });

  const loadData = async () => {
    if (!id) return;
    try {
      const [aucRes, bidsRes] = await Promise.allSettled([
        api.get(`/auctions/${id}`),
        api.get(`/bids/auction/${id}`),
      ]);

      if (aucRes.status === 'fulfilled') {
        setAuction(aucRes.value.data);
      }
      if (bidsRes.status === 'fulfilled' && Array.isArray(bidsRes.value.data)) {
        const normalized = bidsRes.value.data.map(normalizeBid);
        setBids(normalized.sort((a, b) => b.bidAmount - a.bidAmount));
      }
    } catch (err) {
      console.error("Error loading auction details", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  // Live 1-second timer tick + auto-refresh shortly after expiration
  useEffect(() => {
    if (!auction || auction.status !== 'ACTIVE') return;
    let refreshedAfterExpiry = false;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      const endMs = Date.parse(auction.endTime);
      if (!refreshedAfterExpiry && !Number.isNaN(endMs) && current > endMs + 3500) {
        refreshedAfterExpiry = true;
        loadData();
        if (user) refreshWallet();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [auction?.id, auction?.status, auction?.endTime, user]);

  // Fetch wallet, active coupons & applied coupon for logged-in buyer
  useEffect(() => {
    if (!user || !id) return;
    refreshWallet();

    api.get('/payments/coupons?activeOnly=true')
      .then((res) => {
        if (Array.isArray(res.data)) setActiveCoupons(res.data);
      })
      .catch(() => {});
  }, [user, id]);

  useEffect(() => {
    if (!user || !id || !auction) return;
    const refAmount = (auction.currentHighestBid && auction.currentHighestBid > 0)
      ? auction.currentHighestBid
      : (auction.currentPrice && auction.currentPrice > 0)
        ? auction.currentPrice
        : (auction.startingPrice ?? 0);

    api.get(`/payments/coupons/applied/${id}?amount=${refAmount}`)
      .then((res) => {
        if (res.status === 200 && res.data?.valid) {
          setAppliedCoupon(res.data);
          setCouponCode(res.data.code);
        }
      })
      .catch(() => {});
  }, [user, id, auction?.currentPrice, auction?.currentHighestBid]);

  // Native STOMP WebSocket connection
  useEffect(() => {
    if (!id) return;

    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const brokerURL = `${wsProtocol}//${window.location.host}/ws/bids-native`;

    const stompClient = new Client({
      brokerURL,
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        setWsConnected(true);
        stompClient.subscribe(`/topic/auctions/${id}/bids`, (message) => {
          try {
            const event = JSON.parse(message.body);
            const liveAmount = Number(event.bidAmount ?? event.amount ?? event.currentHighestBid ?? 0);
            const liveTime = event.bidTime || event.timestamp || new Date().toISOString();

            setAuction((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                currentHighestBid: liveAmount || prev.currentHighestBid,
                currentPrice: liveAmount || prev.currentPrice,
                currentHighestBidderId: event.bidderId,
                currentHighestBidderName: event.bidderName,
                bidCount: event.totalBids || (prev.bidCount || 0) + 1,
              };
            });

            setBids((prev) => {
              const newBid: BidRecord = {
                id: event.bidId || Date.now(),
                auctionId: Number(id),
                bidderId: event.bidderId,
                bidderName: event.bidderName,
                bidAmount: liveAmount,
                bidTime: liveTime,
              };
              return [newBid, ...prev.filter(b => b.id !== newBid.id)].sort((a, b) => b.bidAmount - a.bidAmount);
            });
          } catch (err) {
            console.error("WS message parse error", err);
          }
        });
      },
      onWebSocketClose: () => setWsConnected(false),
      onDisconnect: () => setWsConnected(false),
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [id]);

  // Seller or Admin: Stop & Settle Auction Now
  const handleStopAuction = async () => {
    if (!id || !auction) return;
    if (!window.confirm('Stop this auction immediately and settle the highest bidder’s purse?')) return;
    setActionLoading('stop');
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await api.post(`/auctions/${id}/close`);
      setAuction(res.data);
      setSuccessMsg("Auction stopped and settled! Highest bidder's purse has been debited and seller credited.");
      await refreshWallet();
      await loadData();
    } catch (err: unknown) {
      setErrorMsg(extractApiErrorMessage(err, 'Could not stop auction'));
    } finally {
      setActionLoading(null);
    }
  };

  // Seller or Admin: Extend +15 Minutes
  const handleExtendAuction = async (minutes = 15) => {
    if (!id || !auction) return;
    setActionLoading('extend');
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await api.post(`/auctions/${id}/extend?minutes=${minutes}`);
      setAuction(res.data);
      setSuccessMsg(`Auction duration extended by +${minutes} minutes.`);
      await loadData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Could not extend auction";
      setErrorMsg(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setActionLoading(null);
    }
  };

  // Buyer: Apply Coupon Code
  const handleApplyCoupon = async (overrideCode?: string) => {
    const codeToUse = (overrideCode ?? couponCode).trim().toUpperCase();
    if (!codeToUse) {
      setCouponMsg({ type: 'err', text: 'Enter a coupon code first.' });
      return;
    }
    if (!user || !id) {
      setCouponMsg({ type: 'err', text: 'Please sign in to apply a coupon.' });
      return;
    }

    const baseAmt = !isNaN(parseFloat(bidAmount)) && parseFloat(bidAmount) > 0
      ? parseFloat(bidAmount)
      : minNextBid;

    setApplyingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await api.post('/payments/coupons/apply', {
        auctionId: Number(id),
        code: codeToUse,
        amount: baseAmt,
      });
      setAppliedCoupon(res.data);
      setCouponCode(codeToUse);
      setCouponMsg({
        type: 'ok',
        text: `${res.data.code} applied! Save ${formatINR(res.data.discountAmount, 2)} on settlement.`,
      });
    } catch (err: any) {
      const msg = err.response?.data?.message || "Invalid or ineligible coupon code";
      setAppliedCoupon(null);
      setCouponMsg({ type: 'err', text: typeof msg === 'string' ? msg : JSON.stringify(msg) });
    } finally {
      setApplyingCoupon(false);
    }
  };

  // Place Bid handler with strict purse >= bidding amount validation
  const handlePlaceBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setErrorMsg("Please sign in to place a bid.");
      return;
    }

    const amount = parseFloat(bidAmount);
    if (isNaN(amount) || amount <= 0) {
      setErrorMsg("Enter a valid positive bid amount.");
      return;
    }

    const minInc = getEffectiveMinIncrement(auction);
    const current = getEffectiveAuctionPrice(auction);
    const minAllowed = bids.length === 0 && !auction?.winnerId ? (auction?.startingPrice ?? 0) : current + minInc;
    if (amount < minAllowed) {
      setErrorMsg(`Bid must be at least ${formatINR(minAllowed, 2)}`);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      let currentPurse = wallet?.balance ?? 0;
      try {
        const walletRes = await api.get('/payments/wallet');
        if (walletRes.data && typeof walletRes.data.balance === 'number') {
          currentPurse = walletRes.data.balance;
        }
      } catch {
        // Backend Feign check also enforces it
      }

      if (currentPurse < amount) {
        setErrorMsg(
          `Insufficient purse balance (${formatINR(currentPurse, 2)}). Your current purse amount must be higher than or equal to the bidding amount (${formatINR(amount, 2)}). Please add funds in your Wallet.`
        );
        await refreshWallet();
        setSubmitting(false);
        return;
      }

      await api.post('/bids', {
        auctionId: Number(id),
        bidderId: user.id,
        bidAmount: amount,
      });

      // Re-preview coupon discount against the newly placed bid amount if applied
      if (appliedCoupon?.code) {
        try {
          const cRes = await api.post('/payments/coupons/apply', {
            auctionId: Number(id),
            code: appliedCoupon.code,
            amount,
          });
          setAppliedCoupon(cRes.data);
        } catch {
          // ignore coupon preview refresh error
        }
      }

      setSuccessMsg(`Bid of ${formatINR(amount, 2)} accepted!`);
      setBidAmount('');
      await refreshWallet();
      await loadData();
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to place bid";
      setErrorMsg(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 py-20 text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-black text-xs uppercase tracking-widest font-semibold">Connecting to auction ledger...</p>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 py-20 text-center space-y-4">
        <p className="font-serif text-2xl font-bold text-black">Auction lot not found.</p>
        <Link to="/auctions" className="px-6 py-2.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark font-bold text-xs uppercase tracking-wider transition-all">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = getEffectiveAuctionPrice(auction);
  const minIncrement = getEffectiveMinIncrement(auction);
  const minNextBid = bids.length === 0 && !auction.winnerId ? startingPrice : currentPrice + minIncrement;
  const isLive = auction.status === 'ACTIVE';
  const canControlAuction = Boolean(user && (user.id === auction.sellerId || user.role === 'ADMIN') && isLive);
  const countdownText = isLive ? formatCountdown(auction.endTime, nowMs, true) : 'Ended';

  const purseBalance = wallet?.balance ?? 0;
  const parsedEnteredBid = parseFloat(bidAmount);
  const amountToCheck = !isNaN(parsedEnteredBid) && parsedEnteredBid > 0 ? parsedEnteredBid : minNextBid;
  const hasInsufficientPurse = Boolean(user && purseBalance < amountToCheck);

  return (
    <div className="min-h-screen bg-cream text-black py-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8">

        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-cream-border">
          <Link
            to="/auctions"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white border border-cream-border text-xs font-bold uppercase tracking-wider text-black hover:border-gold hover:bg-gold transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-black" />
            <span>Back to Catalog</span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            {/* Layout Switcher */}
            <div
              className="inline-flex items-center rounded-sm border border-neutral-300 bg-white p-1 shadow-sm"
              role="group"
              aria-label="View auction layout"
            >
              <button
                type="button"
                onClick={() => setViewLayout('split')}
                aria-pressed={viewLayout === 'split'}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all ${
                  viewLayout === 'split'
                    ? 'bg-gold text-black border border-gold-dark shadow-sm'
                    : 'text-black hover:bg-cream'
                }`}
              >
                <Columns2 className="w-3.5 h-3.5 text-black" />
                <span>Split Layout</span>
              </button>
              <button
                type="button"
                onClick={() => setViewLayout('theater')}
                aria-pressed={viewLayout === 'theater'}
                className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all ${
                  viewLayout === 'theater'
                    ? 'bg-gold text-black border border-gold-dark shadow-sm'
                    : 'text-black hover:bg-cream'
                }`}
              >
                <Maximize2 className="w-3.5 h-3.5 text-black" />
                <span>Theater Layout</span>
              </button>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm text-xs font-mono font-bold border border-cream-border bg-white text-black shadow-sm">
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-600 animate-pulse' : 'bg-neutral-400'}`}></span>
              {wsConnected ? 'WebSocket Live' : 'Auto-Sync Mode'}
            </span>
          </div>
        </div>

        {/* Creator / Admin Management Controls */}
        {canControlAuction && (
          <div className="bg-white border-2 border-gold rounded-sm p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-gold-dark block">
                {user?.role === 'ADMIN' ? 'Administrator Controls' : 'Consignor / Creator Controls'}
              </span>
              <p className="text-xs text-black font-medium mt-0.5">
                Stop the auction anytime to immediately cut off the highest bidder&apos;s purse and settle, or add +15 minutes.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleExtendAuction(15)}
                disabled={actionLoading !== null}
                className="px-4 py-2.5 rounded-sm bg-cream hover:bg-gold text-black border border-gold-dark text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-60"
              >
                <PlusCircle className="w-4 h-4 text-black" />
                <span>{actionLoading === 'extend' ? 'Extending...' : 'Extend +15 Min'}</span>
              </button>
              <button
                type="button"
                onClick={handleStopAuction}
                disabled={actionLoading !== null}
                className="px-4 py-2.5 rounded-sm bg-red-600 hover:bg-red-700 text-white border border-red-800 text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-colors shadow-sm disabled:opacity-60"
              >
                <StopCircle className="w-4 h-4 text-white" />
                <span>{actionLoading === 'stop' ? 'Stopping & Settling...' : 'Stop & Settle Auction'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Main Content Grid */}
        <div className={`grid gap-8 ${viewLayout === 'theater' ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-3'}`}>

          {/* Lot Gallery & Details */}
          <div className={`${viewLayout === 'theater' ? 'space-y-6 min-w-0' : 'lg:col-span-2 space-y-6 min-w-0'}`}>
            <div className="bg-white rounded-sm border border-cream-border overflow-hidden shadow-sm">
              <div className={`${viewLayout === 'theater' ? 'h-80 sm:h-[32rem]' : 'h-72 sm:h-96'} w-full bg-neutral-950 overflow-hidden relative border-b border-cream-border`}>
                <img
                  src={auction.imageUrl || FALLBACK_AUCTION_IMAGE}
                  alt={auction.title}
                  onError={(e) => {
                    const img = e.currentTarget;
                    img.onerror = null;
                    img.src = FALLBACK_AUCTION_IMAGE;
                  }}
                  className={`w-full h-full transition-all duration-300 ${imageFit === 'contain' ? 'object-contain p-4' : 'object-cover'}`}
                />
                <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2">
                  <span className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm text-[11px] sm:text-xs font-bold uppercase tracking-widest bg-gold text-black border border-gold-dark flex items-center gap-1.5 shadow-sm">
                    <Tag className="w-3.5 h-3.5 text-black" aria-hidden="true" />
                    {auction.category}
                  </span>
                  <span className={`px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-sm text-[11px] sm:text-xs font-mono font-bold border shadow-sm flex items-center gap-1.5 ${
                    isLive ? 'bg-midnight/90 text-white border-white/25' : 'bg-white text-black border-neutral-300'
                  }`}>
                    <Clock className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                    {countdownText}
                  </span>
                </div>

                {/* Image Fit Toggle */}
                <button
                  type="button"
                  onClick={() => setImageFit(prev => prev === 'cover' ? 'contain' : 'cover')}
                  className="absolute bottom-3 right-3 px-3 py-1.5 rounded-sm bg-white/95 hover:bg-gold text-black border border-neutral-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-colors"
                >
                  {imageFit === 'cover' ? (
                    <>
                      <Expand className="w-3.5 h-3.5 text-black" aria-hidden="true" />
                      <span>Fit Full Image</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="w-3.5 h-3.5 text-black" aria-hidden="true" />
                      <span>Fill Frame</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                    Lot #{auction.id} • {auction.status}
                  </span>
                  <h1 className="font-serif text-2xl sm:text-4xl font-bold text-black mb-3 break-words">
                    {auction.title}
                  </h1>
                  <p className="text-sm text-black leading-relaxed font-sans break-words">
                    {auction.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4 sm:p-5 rounded-sm bg-cream border border-cream-border text-xs">
                  <div>
                    <span className="text-neutral-700 uppercase tracking-wider font-semibold text-[10px] block mb-1">Starting Price</span>
                    <span className="text-black font-bold font-mono text-sm">{formatINR(startingPrice, 2)}</span>
                  </div>
                  <div>
                    <span className="text-neutral-700 uppercase tracking-wider font-semibold text-[10px] block mb-1">Min Increment</span>
                    <span className="text-black font-bold font-mono text-sm">+{formatINR(minIncrement, 2)}</span>
                  </div>
                  <div>
                    <span className="text-neutral-700 uppercase tracking-wider font-semibold text-[10px] block mb-1">Consignor</span>
                    <span className="text-black font-bold text-sm break-words">{auction.sellerName || `Seller #${auction.sellerId}`}</span>
                  </div>
                  <div>
                    <span className="text-neutral-700 uppercase tracking-wider font-semibold text-[10px] block mb-1">Closing Date &amp; Time</span>
                    <span className="text-black font-bold font-mono text-xs">{formatBidDateTime(auction.endTime)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bid History Table */}
            <div className="bg-white rounded-sm border border-cream-border p-5 sm:p-8 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-black mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gold-dark" />
                Verified Bid History ({bids.length})
              </h3>

              {bids.length === 0 ? (
                <p className="text-xs text-black py-6 text-center">No bids recorded yet. Be the first bidder!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cream-border text-black uppercase tracking-wider text-[10px]">
                        <th className="py-2.5">Bidder</th>
                        <th className="py-2.5">Amount</th>
                        <th className="py-2.5">Date &amp; Time</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-border font-mono">
                      {bids.map((b, idx) => (
                        <tr key={b.id || idx} className={idx === 0 ? 'bg-gold/15' : ''}>
                          <td className="py-3 font-bold text-black font-sans">
                            {b.bidderName || `User #${b.bidderId}`}
                            {idx === 0 && (
                              <span className="ml-2 px-1.5 py-0.5 rounded-sm text-[9px] font-mono bg-gold text-black border border-gold-dark font-bold uppercase tracking-wider">
                                LEADING
                              </span>
                            )}
                          </td>
                          <td className="py-3 font-bold text-black">{formatINR(b.bidAmount, 2)}</td>
                          <td className="py-3 text-neutral-800">{formatBidDateTime(b.bidTime || b.bidTimestamp || b.acceptedAt)}</td>
                          <td className="py-3 text-right">
                            <span className="px-2 py-0.5 rounded-sm text-[10px] bg-white border border-neutral-300 text-black font-bold">
                              VERIFIED
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Bid Placement Panel */}
          <div className="space-y-6 min-w-0">
            <div className="bg-white rounded-sm border border-cream-border p-5 sm:p-8 shadow-sm lg:sticky lg:top-24">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-[10px] uppercase tracking-[0.2em] text-black font-bold">
                  {auction.status === 'ACTIVE' ? 'Current Highest Bid' : 'Final Settled Price'}
                </div>
                {isLive && (
                  <span className="text-[11px] font-mono font-bold text-black bg-cream px-2 py-0.5 rounded-sm border border-cream-border">
                    {countdownText}
                  </span>
                )}
              </div>
              <div className="font-serif text-4xl font-bold text-black mb-5">
                {formatINR(currentPrice, 2)}
              </div>

              {/* Current Purse Balance Box */}
              {user && (
                <div className={`p-4 rounded-sm border mb-6 ${
                  hasInsufficientPurse && isLive
                    ? 'bg-red-50 border-red-300 text-black'
                    : 'bg-cream border-cream-border text-black'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] uppercase tracking-wider font-bold text-black flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-gold-dark" />
                      Your Purse Balance
                    </span>
                    <Link
                      to="/dashboard"
                      className="text-[10px] uppercase tracking-wider font-bold text-black underline hover:text-gold-dark"
                    >
                      + Top Up Purse
                    </Link>
                  </div>
                  <div className="font-mono text-lg font-bold text-black mt-1">
                    {formatINR(purseBalance, 2)}
                  </div>
                  {hasInsufficientPurse && isLive && (
                    <p className="text-[11px] text-red-700 font-semibold mt-1.5">
                      Purse must be &ge; bidding amount ({formatINR(amountToCheck, 2)}).
                    </p>
                  )}
                </div>
              )}

              {auction.status === 'CLOSED' && (
                <div className="p-4 rounded-sm bg-cream border border-cream-border text-black text-xs mb-6 space-y-1.5">
                  <span className="font-bold block text-sm">Auction Ended &amp; Settled</span>
                  <div>
                    Winner:{' '}
                    <span className="font-bold">
                      {auction.winnerId
                        ? (auction.winnerName || `Collector #${auction.winnerId}`)
                        : 'No winning bids'}
                    </span>
                  </div>
                  {auction.winnerId && (
                    <div className="text-[11px] text-neutral-800">
                      Highest bidder&apos;s purse amount has been deducted and credited to seller. Check Dashboard &rarr; Transactions.
                    </div>
                  )}
                </div>
              )}

              {errorMsg && (
                <div className="p-3.5 rounded-sm bg-red-50 border border-red-300 text-red-800 text-xs flex flex-col gap-2 mb-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="font-medium">{errorMsg}</span>
                  </div>
                  {errorMsg.toLowerCase().includes('purse') && (
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center justify-center px-3 py-1.5 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark font-bold text-[11px] uppercase tracking-wider self-start"
                    >
                      Add Funds in Wallet &rarr;
                    </Link>
                  )}
                </div>
              )}

              {successMsg && (
                <div className="p-3 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2 font-semibold mb-4">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {isLive && !user && (
                <div className="p-5 rounded-sm bg-cream border border-cream-border text-center space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-black">
                    Sign In to Participate
                  </p>
                  <p className="text-xs text-neutral-700">
                    Authenticate with your Collector account to place escrow-verified bids on this lot.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center pt-1">
                    <Link
                      to="/login"
                      className="px-4 py-2 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold"
                    >
                      Sign In to Bid
                    </Link>
                    <Link
                      to="/register"
                      className="px-4 py-2 rounded-sm bg-white hover:bg-neutral-100 text-black border border-neutral-300 text-xs uppercase tracking-wider font-bold"
                    >
                      Register
                    </Link>
                  </div>
                </div>
              )}

              {isLive && user && user.id === auction.sellerId && (
                <div className="p-4 rounded-sm bg-cream border border-gold-dark text-xs font-semibold text-black">
                  You are the consignor of this lot. Use the Seller Controls above to extend closing time or settle early.
                </div>
              )}

              {isLive && user && user.id !== auction.sellerId && (
                <form onSubmit={handlePlaceBid} className="space-y-5">
                  <div>
                    <label htmlFor="bid-amount-input" className="text-[11px] uppercase tracking-wider text-black font-bold block mb-2">
                      Your Offer (Min: {formatINR(minNextBid, 2)})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-black font-bold">₹</span>
                      <input
                        id="bid-amount-input"
                        type="number"
                        step="0.01"
                        min={minNextBid}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={minNextBid.toFixed(2)}
                        className="w-full min-w-0 pl-8 pr-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 font-mono font-bold text-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid).toFixed(2))}
                      className="flex-1 min-w-[90px] py-2 px-2 rounded-sm bg-cream border border-neutral-300 text-xs font-mono font-bold text-black hover:bg-gold hover:border-gold-dark transition-colors"
                    >
                      Min ({formatINR(minNextBid)})
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 500).toFixed(2))}
                      className="flex-1 min-w-[75px] py-2 px-2 rounded-sm bg-cream border border-neutral-300 text-xs font-mono font-bold text-black hover:bg-gold hover:border-gold-dark transition-colors"
                    >
                      +₹500
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 1000).toFixed(2))}
                      className="flex-1 min-w-[75px] py-2 px-2 rounded-sm bg-cream border border-neutral-300 text-xs font-mono font-bold text-black hover:bg-gold hover:border-gold-dark transition-colors"
                    >
                      +₹1,000
                    </button>
                  </div>

                  {/* Coupon Integration Widget */}
                  <div className="p-4 rounded-sm bg-cream border border-cream-border space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor="promo-coupon-input" className="text-[10px] uppercase tracking-wider font-bold text-black flex items-center gap-1.5">
                        <Ticket className="w-3.5 h-3.5 text-gold-dark" aria-hidden="true" />
                        Apply Promo Coupon
                      </label>
                      {appliedCoupon?.valid && (
                        <span className="px-2 py-0.5 rounded-sm bg-emerald-100 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                          -{formatINR(appliedCoupon.discountAmount, 2)} OFF
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap sm:flex-nowrap gap-2">
                      <input
                        id="promo-coupon-input"
                        type="text"
                        aria-label="Promo coupon code"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Enter code (e.g. VIP10)"
                        className="min-w-0 flex-1 px-3 py-2 rounded-sm bg-white border border-neutral-300 text-black font-mono text-xs uppercase font-bold focus:outline-none focus:border-gold"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyCoupon()}
                        disabled={applyingCoupon}
                        className="px-3.5 py-2 rounded-sm bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase font-bold transition-colors shrink-0"
                      >
                        {applyingCoupon ? '...' : 'Apply'}
                      </button>
                    </div>

                    {activeCoupons.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {activeCoupons.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => handleApplyCoupon(c.code)}
                            className="px-2 py-1 rounded-sm bg-white hover:bg-gold border border-neutral-300 text-[10px] font-mono font-bold text-black transition-colors"
                            title={c.description || c.code}
                          >
                            {c.code} ({c.discountType === 'PERCENTAGE' ? `${c.discountValue}%` : `₹${c.discountValue}`})
                          </button>
                        ))}
                      </div>
                    )}

                    {couponMsg && (
                      <p className={`text-[11px] font-semibold ${couponMsg.type === 'ok' ? 'text-emerald-800' : 'text-red-700'}`}>
                        {couponMsg.text}
                      </p>
                    )}

                    {appliedCoupon?.valid && (
                      <div className="text-[11px] font-mono text-black bg-white p-2 rounded-sm border border-cream-border flex justify-between">
                        <span>Net Settlement Est.:</span>
                        <span className="font-bold text-emerald-800">{formatINR(appliedCoupon.finalAmount, 2)}</span>
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || hasInsufficientPurse}
                    className={`w-full py-3.5 rounded-sm text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-md flex items-center justify-center gap-2 border ${
                      hasInsufficientPurse
                        ? 'bg-neutral-200 text-neutral-600 border-neutral-300 cursor-not-allowed'
                        : 'bg-gold hover:bg-gold-hover text-black border-gold-dark'
                    }`}
                  >
                    <span>
                      {submitting
                        ? 'Verifying Bid...'
                        : hasInsufficientPurse
                          ? 'Insufficient Purse Balance'
                          : 'Place Official Bid'}
                    </span>
                    <ArrowUpRight className="w-4 h-4 text-black" aria-hidden="true" />
                  </button>
                </form>
              )}

              <div className="mt-8 border-t border-cream-border pt-5 text-xs text-black space-y-2">
                <div className="flex items-center gap-1.5 text-black font-bold uppercase tracking-wider text-[10px]">
                  <ShieldCheck className="w-4 h-4 text-gold-dark" />
                  <span>Purse &amp; Mutex Verified</span>
                </div>
                <p className="text-[11px] text-neutral-800 leading-relaxed font-sans">
                  Bids verify available purse funds in INR and settle automatically when ended or stopped early by the seller.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
