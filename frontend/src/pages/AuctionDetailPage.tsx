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

    // Connect to WebSocket via API Gateway ws://localhost:8080/ws/bids or SockJS
    const stompClient = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws/bids'),
      reconnectDelay: 5000,
      debug: () => {},
      onConnect: () => {
        setWsConnected(true);
        // Subscribe to live bids topic for this auction
        stompClient.subscribe(`/topic/auctions/${id}/bids`, (message) => {
          try {
            const event = JSON.parse(message.body);
            // Update highest bid and add to bids list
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
      setErrorMsg("Please login to place a bid.");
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
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 border-4 border-electric-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-400">Connecting to auction ledger...</p>
      </div>
    );
  }

  if (!auction) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-400 text-lg">Auction not found.</p>
        <Link to="/auctions" className="mt-4 inline-block text-electric-500 font-medium">Return to Explore</Link>
      </div>
    );
  }

  const currentPrice = auction.currentHighestBid && auction.currentHighestBid > 0 
    ? auction.currentHighestBid 
    : auction.startingPrice;
  const minNextBid = currentPrice + (auction.minIncrement || 1);
  const isLive = auction.status === 'ACTIVE';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button & Status header */}
      <div className="flex items-center justify-between">
        <Link to="/auctions" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition">
          <ArrowLeft className="w-4 h-4" /> Back to Listings
        </Link>
        <div className="flex items-center gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
            wsConnected ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-400'
          }`}>
            <span className={`w-2 h-2 rounded-full ${wsConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}></span>
            {wsConnected ? 'LIVE SOCKET CONNECTED' : 'POLLING MODE'}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Image & Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-navy-800 rounded-3xl border border-navy-700/80 overflow-hidden shadow-2xl">
            <div className="h-96 w-full bg-navy-950 overflow-hidden relative">
              <img
                src={auction.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80'}
                alt={auction.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-navy-900/80 backdrop-blur border border-navy-700 text-slate-200 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-electric-500" />
                  {auction.category}
                </span>
              </div>
            </div>

            <div className="p-8 space-y-6">
              <div>
                <h1 className="text-3xl font-extrabold text-white mb-2">{auction.title}</h1>
                <p className="text-sm text-slate-300 leading-relaxed">{auction.description}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-navy-900/80 border border-navy-700/60 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Starting Price</span>
                  <span className="text-white font-bold text-sm">${auction.startingPrice.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Min Increment</span>
                  <span className="text-white font-bold text-sm">+${auction.minIncrement.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">Seller</span>
                  <span className="text-white font-bold text-sm">{auction.sellerName || `Seller #${auction.sellerId}`}</span>
                </div>
                <div>
                  <span className="text-slate-400 block mb-1">End Time</span>
                  <span className="text-white font-bold text-sm">{new Date(auction.endTime).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bid History Table */}
          <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6 shadow-xl">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-electric-500" />
              Live Bid Ledger ({bids.length})
            </h3>

            {bids.length === 0 ? (
              <p className="text-sm text-slate-400 py-6 text-center">No bids recorded yet. Be the first bidder!</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-navy-700 text-slate-400">
                      <th className="py-2.5">Bidder</th>
                      <th className="py-2.5">Amount</th>
                      <th className="py-2.5">Timestamp</th>
                      <th className="py-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-navy-700/60">
                    {bids.map((b, idx) => (
                      <tr key={b.id || idx} className={idx === 0 ? 'bg-emerald-500/5' : ''}>
                        <td className="py-3 font-semibold text-slate-200">
                          {b.bidderName || `User #${b.bidderId}`}
                          {idx === 0 && (
                            <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-emerald-500/20 text-emerald-400 font-bold">
                              HIGHEST
                            </span>
                          )}
                        </td>
                        <td className="py-3 font-black text-white">${b.bidAmount.toFixed(2)}</td>
                        <td className="py-3 text-slate-400">{new Date(b.bidTime).toLocaleTimeString()}</td>
                        <td className="py-3 text-right">
                          <span className="px-2 py-0.5 rounded text-[10px] bg-navy-900 border border-navy-700 text-slate-300">
                            CONFIRMED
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
          <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-6 shadow-2xl sticky top-24">
            <div className="text-xs uppercase tracking-wider text-slate-400 font-semibold mb-1">
              {auction.status === 'ACTIVE' ? 'Current Highest Bid' : 'Auction Finished'}
            </div>
            <div className="text-4xl font-black text-white mb-4">
              ${currentPrice.toFixed(2)}
            </div>

            {auction.status === 'CLOSED' && (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs mb-6">
                <span className="font-bold block text-sm mb-1">Auction Closed</span>
                Winner: {auction.winnerId ? `User #${auction.winnerId}` : 'No winning bids'}.
              </div>
            )}

            {isLive && (
              <form onSubmit={handlePlaceBid} className="space-y-4">
                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}
                {successMsg && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 shrink-0" />
                    <span>{successMsg}</span>
                  </div>
                )}

                <div>
                  <label className="text-xs text-slate-400 font-medium block mb-1.5">
                    Your Bid Amount (Min: ${minNextBid.toFixed(2)})
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min={minNextBid}
                      value={bidAmount}
                      onChange={(e) => setBidAmount(e.target.value)}
                      placeholder={minNextBid.toFixed(2)}
                      className="w-full pl-8 pr-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white font-bold text-lg focus:outline-none focus:border-electric-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setBidAmount((minNextBid).toFixed(2))}
                    className="flex-1 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs text-slate-300 hover:text-white"
                  >
                    +${(auction.minIncrement || 1).toFixed(2)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBidAmount((minNextBid + 50).toFixed(2))}
                    className="flex-1 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs text-slate-300 hover:text-white"
                  >
                    +$50
                  </button>
                  <button
                    type="button"
                    onClick={() => setBidAmount((minNextBid + 100).toFixed(2))}
                    className="flex-1 py-1.5 rounded-lg bg-navy-900 border border-navy-700 text-xs text-slate-300 hover:text-white"
                  >
                    +$100
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-electric-500 hover:bg-electric-600 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-electric-500/25 transition"
                >
                  {submitting ? 'Placing Bid...' : 'Place Bid Now'}
                </button>
              </form>
            )}

            <div className="mt-6 border-t border-navy-700/60 pt-4 text-xs text-slate-400 space-y-2">
              <div className="flex items-center gap-1.5 text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Anti-snipe Reentrant Lock Protection</span>
              </div>
              <p className="text-[11px] text-slate-500">
                Bids are processed atomically through our distributed clearance engine.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
