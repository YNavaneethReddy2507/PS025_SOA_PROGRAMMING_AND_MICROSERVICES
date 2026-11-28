import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AuctionItem, BidRecord } from '../types';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { ShieldCheck, Tag, TrendingUp, AlertCircle, CheckCircle, ArrowLeft, ArrowUpRight } from 'lucide-react';

export const AuctionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user, refreshWallet } = useAuth();

  const [auction, setAuction] = useState<AuctionItem | null>(null);
  const [bids, setBids] = useState<BidRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [wsConnected, setWsConnected] = useState(false);

  // Fetch auction details and bid history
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
        setBids(bidsRes.value.data.sort((a, b) => b.bidAmount - a.bidAmount));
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

  // STOMP WebSocket Real-Time Connection
  useEffect(() => {
    if (!id) return;

    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws/bids'),
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        setWsConnected(true);
        stompClient.subscribe(`/topic/auctions/${id}/bids`, (message) => {
          try {
            const event = JSON.parse(message.body);
            setAuction((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                currentHighestBid: event.bidAmount,
                currentHighestBidderId: event.bidderId,
                currentHighestBidderName: event.bidderName,
                bidCount: (prev.bidCount || 0) + 1,
              };
            });

            setBids((prev) => {
              const newBid: BidRecord = {
                id: event.bidId || Date.now(),
                auctionId: Number(id),
                bidderId: event.bidderId,
                bidderName: event.bidderName,
                bidAmount: event.bidAmount,
                bidTime: event.bidTime || new Date().toISOString(),
              };
              return [newBid, ...prev.filter(b => b.id !== newBid.id)].sort((a, b) => b.bidAmount - a.bidAmount);
            });
          } catch (err) {
            console.error("WS message parse error", err);
          }
        });
      },
      onDisconnect: () => {
        setWsConnected(false);
      },
    });

    stompClient.activate();

    return () => {
      stompClient.deactivate();
    };
  }, [id]);

  // Place Bid handler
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

    const minInc = auction?.minIncrement ?? auction?.minBidIncrement ?? auction?.minimumIncrement ?? 1;
    const current = (auction?.currentHighestBid && auction.currentHighestBid > 0) 
      ? auction.currentHighestBid 
      : (auction?.currentPrice && auction.currentPrice > 0) 
        ? auction.currentPrice 
        : (auction?.startingPrice ?? 0);
    const minAllowed = current + minInc;
    if (amount < minAllowed) {
      setErrorMsg(`Bid must be at least $${minAllowed.toFixed(2)}`);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      await api.post('/bids', {
        auctionId: Number(id),
        bidderId: user.id,
        bidAmount: amount,
      });

      setSuccessMsg(`Bid of $${amount.toFixed(2)} accepted!`);
      setBidAmount('');
      refreshWallet();
      loadData();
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
        <div className="w-8 h-8 border-2 border-midnight border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-neutral-600 text-xs uppercase tracking-widest font-semibold">Connecting to auction ledger...</p>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="min-h-screen bg-cream flex flex-col items-center justify-center px-6 py-20 text-center space-y-4">
        <p className="font-serif text-2xl font-bold text-neutral-800">Auction lot not found.</p>
        <Link to="/auctions" className="px-6 py-2.5 rounded-sm bg-midnight text-white font-bold text-xs uppercase tracking-wider hover:bg-gold hover:text-midnight transition-all">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = (auction.currentHighestBid && auction.currentHighestBid > 0) 
    ? auction.currentHighestBid 
    : (auction.currentPrice && auction.currentPrice > 0)
      ? auction.currentPrice
      : startingPrice;
  const minIncrement = auction.minIncrement ?? auction.minBidIncrement ?? auction.minimumIncrement ?? 1;
  const minNextBid = currentPrice + minIncrement;
  const isLive = auction.status === 'ACTIVE';

  const defaultImg = 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=1200&q=80';

  return (
    <div className="min-h-screen bg-cream text-neutral-900 py-10 px-6 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation & Socket Indicator */}
        <div className="flex items-center justify-between pb-4 border-b border-cream-border">
          <Link to="/auctions" className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 hover:text-gold transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm text-xs font-mono font-bold border border-cream-border bg-white text-neutral-800 shadow-sm">
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-gold animate-pulse' : 'bg-neutral-400'}`}></span>
              {wsConnected ? 'WebSocket Live' : 'Polling'}
            </span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Image & Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-sm border border-cream-border overflow-hidden shadow-sm">
              <div className="h-96 w-full bg-neutral-900 overflow-hidden relative border-b border-cream-border">
                <img
                  src={auction.imageUrl || defaultImg}
                  alt={auction.title}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = defaultImg;
                  }}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 rounded-sm text-xs font-bold uppercase tracking-widest bg-midnight/90 text-gold border border-white/20 backdrop-blur-sm flex items-center gap-1.5 shadow-sm">
                    <Tag className="w-3.5 h-3.5 text-gold" />
                    {auction.category}
                  </span>
                </div>
              </div>

              <div className="p-8 space-y-6">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                    Lot #{auction.id}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900 mb-3">
                    {auction.title}
                  </h1>
                  <p className="text-sm text-neutral-700 leading-relaxed font-sans">
                    {auction.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-sm bg-cream border border-cream-border text-xs">
                  <div>
                    <span className="text-neutral-500 uppercase tracking-wider text-[10px] block mb-1">Starting Price</span>
                    <span className="text-neutral-900 font-bold font-mono text-sm">${startingPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 uppercase tracking-wider text-[10px] block mb-1">Min Increment</span>
                    <span className="text-neutral-900 font-bold font-mono text-sm">+${minIncrement.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 uppercase tracking-wider text-[10px] block mb-1">Consignor</span>
                    <span className="text-neutral-900 font-bold text-sm">{auction.sellerName || `Seller #${auction.sellerId}`}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500 uppercase tracking-wider text-[10px] block mb-1">Closing Time</span>
                    <span className="text-neutral-900 font-bold font-mono text-sm">{new Date(auction.endTime).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bid History Table */}
            <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm">
              <h3 className="font-serif text-xl font-bold text-neutral-900 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-gold" />
                Verified Bid History ({bids.length})
              </h3>

              {bids.length === 0 ? (
                <p className="text-xs text-neutral-500 py-6 text-center">No bids recorded yet. Be the first bidder!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-cream-border text-neutral-500 uppercase tracking-wider text-[10px]">
                        <th className="py-2.5">Bidder</th>
                        <th className="py-2.5">Amount</th>
                        <th className="py-2.5">Timestamp</th>
                        <th className="py-2.5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-cream-border font-mono">
                      {bids.map((b, idx) => (
                        <tr key={b.id || idx} className={idx === 0 ? 'bg-gold/10' : ''}>
                          <td className="py-3 font-bold text-neutral-900">
                            {b.bidderName || `User #${b.bidderId}`}
                            {idx === 0 && (
                              <span className="ml-2 px-1.5 py-0.5 rounded-sm text-[9px] bg-midnight text-gold font-bold uppercase tracking-wider">
                                LEADING
                              </span>
                            )}
                          </td>
                          <td className="py-3 font-bold text-neutral-900">${b.bidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                          <td className="py-3 text-neutral-500">{new Date(b.bidTime).toLocaleTimeString()}</td>
                          <td className="py-3 text-right">
                            <span className="px-2 py-0.5 rounded-sm text-[10px] bg-white border border-cream-border text-neutral-700 font-semibold">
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
          <div className="space-y-6">
            <div className="bg-white rounded-sm border border-cream-border p-8 shadow-sm sticky top-24">
              <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 font-bold mb-1">
                {auction.status === 'ACTIVE' ? 'Current Highest Bid' : 'Auction Finished'}
              </div>
              <div className="font-serif text-4xl font-bold text-neutral-900 mb-6">
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>

              {auction.status === 'CLOSED' && (
                <div className="p-4 rounded-sm bg-cream border border-cream-border text-neutral-800 text-xs mb-6">
                  <span className="font-bold block text-sm mb-1">Auction Closed</span>
                  Winner: {auction.winnerId ? `User #${auction.winnerId}` : 'No winning bids'}.
                </div>
              )}

              {isLive && (
                <form onSubmit={handlePlaceBid} className="space-y-5">
                  {errorMsg && (
                    <div className="p-3 rounded-sm bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                  {successMsg && (
                    <div className="p-3 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-[11px] uppercase tracking-wider text-neutral-700 font-bold block mb-2">
                      Your Offer (Min: ${minNextBid.toLocaleString(undefined, { minimumFractionDigits: 2 })})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 font-bold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min={minNextBid}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={minNextBid.toFixed(2)}
                        className="w-full pl-8 pr-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 font-mono font-bold text-lg focus:outline-none focus:border-gold transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid).toFixed(2))}
                      className="flex-1 py-2 rounded-sm bg-cream border border-cream-border text-xs font-mono font-bold text-neutral-800 hover:border-gold hover:text-gold transition-colors"
                    >
                      +${minIncrement.toFixed(0)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 500).toFixed(2))}
                      className="flex-1 py-2 rounded-sm bg-cream border border-cream-border text-xs font-mono font-bold text-neutral-800 hover:border-gold hover:text-gold transition-colors"
                    >
                      +$500
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 1000).toFixed(2))}
                      className="flex-1 py-2 rounded-sm bg-cream border border-cream-border text-xs font-mono font-bold text-neutral-800 hover:border-gold hover:text-gold transition-colors"
                    >
                      +$1K
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-sm bg-gold hover:bg-gold-hover text-midnight text-xs uppercase tracking-[0.2em] font-bold transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <span>{submitting ? 'Verifying Bid...' : 'Place Official Bid'}</span>
                    <ArrowUpRight className="w-4 h-4 text-midnight" />
                  </button>
                </form>
              )}

              <div className="mt-8 border-t border-cream-border pt-5 text-xs text-neutral-600 space-y-2">
                <div className="flex items-center gap-1.5 text-neutral-900 font-bold uppercase tracking-wider text-[10px]">
                  <ShieldCheck className="w-4 h-4 text-gold" />
                  <span>Distributed Mutex Protected</span>
                </div>
                <p className="text-[11px] text-neutral-500 leading-relaxed font-sans">
                  Bids are atomically locked with zero race conditions on the distributed memory ledger.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
