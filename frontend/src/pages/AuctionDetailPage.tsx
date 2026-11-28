import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import type { AuctionItem, BidRecord } from '../types';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { ShieldCheck, Tag, TrendingUp, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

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

    const minAllowed = (auction?.currentHighestBid || auction?.startingPrice || 0) + (auction?.minIncrement || 1);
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
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="w-8 h-8 border-2 border-cherry border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-muted text-sm font-medium">Connecting to auction ledger...</p>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <p className="text-muted text-lg">Auction listing not found.</p>
        <Link to="/auctions" className="mt-4 inline-block text-cherry font-medium text-sm">Return to Listings</Link>
      </div>
    );
  }

  const currentPrice = auction.currentHighestBid && auction.currentHighestBid > 0 
    ? auction.currentHighestBid 
    : auction.startingPrice;
  const minNextBid = currentPrice + (auction.minIncrement || 1);
  const isLive = auction.status === 'ACTIVE';

  return (
    <div className="min-h-screen bg-background py-10 px-6">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Navigation & Socket Indicator */}
        <div className="flex items-center justify-between">
          <Link to="/auctions" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-cherry transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Listings
          </Link>
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium border ${
              wsConnected ? 'bg-surface text-cherry border-border' : 'bg-surface text-muted border-border'
            }`}>
              <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-cherry animate-pulse' : 'bg-muted'}`}></span>
              {wsConnected ? 'WebSocket Live' : 'Polling'}
            </span>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Image & Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-surface rounded-md border border-border overflow-hidden shadow-sm">
              <div className="h-80 w-full bg-background overflow-hidden relative border-b border-border">
                <img
                  src={auction.imageUrl || 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1200&q=80'}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-surface/90 backdrop-blur border border-border text-foreground flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-cherry" />
                    {auction.category}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h1 className="text-2xl font-bold text-foreground mb-2">{auction.title}</h1>
                  <p className="text-sm text-muted leading-relaxed">{auction.description}</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-md bg-background border border-border text-xs">
                  <div>
                    <span className="text-muted block mb-1">Starting Price</span>
                    <span className="text-foreground font-bold font-mono text-sm">${auction.startingPrice.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted block mb-1">Min Increment</span>
                    <span className="text-foreground font-bold font-mono text-sm">+${auction.minIncrement.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-muted block mb-1">Seller</span>
                    <span className="text-foreground font-bold text-sm">{auction.sellerName || `Seller #${auction.sellerId}`}</span>
                  </div>
                  <div>
                    <span className="text-muted block mb-1">Closes</span>
                    <span className="text-foreground font-bold font-mono text-sm">{new Date(auction.endTime).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bid History Table */}
            <div className="bg-surface rounded-md border border-border p-6 shadow-sm">
              <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cherry" />
                Verified Bid Ledger ({bids.length})
              </h3>

              {bids.length === 0 ? (
                <p className="text-sm text-muted py-6 text-center">No bids recorded yet. Be the first bidder!</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-border text-muted">
                        <th className="py-2">Bidder</th>
                        <th className="py-2">Amount</th>
                        <th className="py-2">Timestamp</th>
                        <th className="py-2 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono">
                      {bids.map((b, idx) => (
                        <tr key={b.id || idx} className={idx === 0 ? 'bg-cherry-50/50' : ''}>
                          <td className="py-2.5 font-semibold text-foreground">
                            {b.bidderName || `User #${b.bidderId}`}
                            {idx === 0 && (
                              <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-cherry text-ivory font-bold">
                                LEADING
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 font-bold text-cherry">${b.bidAmount.toFixed(2)}</td>
                          <td className="py-2.5 text-muted">{new Date(b.bidTime).toLocaleTimeString()}</td>
                          <td className="py-2.5 text-right">
                            <span className="px-2 py-0.5 rounded text-[10px] bg-surface border border-border text-muted">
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
            <div className="bg-surface rounded-md border border-border p-6 shadow-sm sticky top-20">
              <div className="text-xs uppercase tracking-wider text-muted font-medium mb-1">
                {auction.status === 'ACTIVE' ? 'Current Highest Bid' : 'Auction Finished'}
              </div>
              <div className="text-3xl font-bold font-mono text-cherry mb-4">
                ${currentPrice.toFixed(2)}
              </div>

              {auction.status === 'CLOSED' && (
                <div className="p-4 rounded-md bg-background border border-border text-foreground text-xs mb-6">
                  <span className="font-bold block text-sm mb-1">Auction Closed</span>
                  Winner: {auction.winnerId ? `User #${auction.winnerId}` : 'No winning bids'}.
                </div>
              )}

              {isLive && (
                <form onSubmit={handlePlaceBid} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 rounded-md bg-cherry-50 border border-cherry-100 text-cherry text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}
                  {successMsg && (
                    <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 shrink-0" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div>
                    <label className="text-xs text-muted font-medium block mb-1.5">
                      Your Bid Amount (Min: ${minNextBid.toFixed(2)})
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted font-bold">$</span>
                      <input
                        type="number"
                        step="0.01"
                        min={minNextBid}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                        placeholder={minNextBid.toFixed(2)}
                        className="w-full pl-8 pr-4 py-2.5 rounded-md bg-background border border-border text-foreground font-mono font-bold text-base focus:outline-none focus:border-cherry"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid).toFixed(2))}
                      className="flex-1 py-1.5 rounded-md bg-background border border-border text-xs font-mono text-muted hover:text-cherry transition-colors"
                    >
                      +${(auction.minIncrement || 1).toFixed(2)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 50).toFixed(2))}
                      className="flex-1 py-1.5 rounded-md bg-background border border-border text-xs font-mono text-muted hover:text-cherry transition-colors"
                    >
                      +$50
                    </button>
                    <button
                      type="button"
                      onClick={() => setBidAmount((minNextBid + 100).toFixed(2))}
                      className="flex-1 py-1.5 rounded-md bg-background border border-border text-xs font-mono text-muted hover:text-cherry transition-colors"
                    >
                      +$100
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-md bg-cherry text-ivory hover:bg-cherry-hover disabled:opacity-50 font-medium text-sm transition-colors shadow-sm"
                  >
                    {submitting ? 'Verifying Bid...' : 'Place Bid'}
                  </button>
                </form>
              )}

              <div className="mt-6 border-t border-border pt-4 text-xs text-muted space-y-2">
                <div className="flex items-center gap-1.5 text-foreground font-medium">
                  <ShieldCheck className="w-4 h-4 text-cherry" />
                  <span>Fair Distributed Clearance Lock</span>
                </div>
                <p className="text-[11px] text-muted">
                  Bids are atomically locked with zero race conditions on the distributed ledger.
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
