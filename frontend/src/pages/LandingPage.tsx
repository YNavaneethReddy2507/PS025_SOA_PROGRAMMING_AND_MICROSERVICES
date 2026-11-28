import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { ArrowRight, ShieldCheck, Zap, Layers } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAuctions = async () => {
      try {
        const res = await api.get('/auctions');
        if (Array.isArray(res.data)) {
          setAuctions(res.data);
        } else if (res.data?.content) {
          setAuctions(res.data.content);
        }
      } catch (err) {
        console.error("Error fetching auctions", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAuctions();
  }, []);

  const liveAuctions = auctions.filter(a => a.status === 'ACTIVE').slice(0, 3);
  const endingSoon = auctions.slice(0, 3);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-32 bg-gradient-to-b from-navy-900 via-navy-800 to-navy-900 border-b border-navy-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(58,134,255,0.15),transparent_50%)] pointer-events-none"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(131,56,236,0.1),transparent_50%)] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-navy-800/80 border border-navy-700 text-xs font-semibold text-electric-500 mb-6 shadow-inner">
            <span className="w-2 h-2 rounded-full bg-electric-500 animate-pulse"></span>
            PS025 Distributed Bidding & Clearance Engine
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white max-w-4xl mx-auto mb-6 leading-tight">
            Discover. <span className="bg-gradient-to-r from-electric-500 via-sky-400 to-accent-purple bg-clip-text text-transparent">Bid.</span> Win.
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 font-normal leading-relaxed">
            Experience next-generation online auctions with real-time bidding, deterministic closing locks, and secure multi-wallet clearance.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/auctions"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-electric-500 hover:bg-electric-600 text-white font-semibold flex items-center justify-center gap-2 shadow-xl shadow-electric-500/25 transition"
            >
              Explore Auctions
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/create-auction"
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-navy-800 hover:bg-navy-700 text-slate-200 border border-navy-700 font-semibold flex items-center justify-center gap-2 transition"
            >
              Start Selling
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto border-t border-navy-700/60 pt-10">
            <div>
              <div className="text-3xl font-black text-white">100%</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Real-Time Sync</div>
            </div>
            <div>
              <div className="text-3xl font-black text-electric-500">&lt; 15ms</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">STOMP Bidding Latency</div>
            </div>
            <div>
              <div className="text-3xl font-black text-emerald-400">$10,000+</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Wallet Liquidity</div>
            </div>
            <div>
              <div className="text-3xl font-black text-accent-purple">6 Services</div>
              <div className="text-xs text-slate-400 uppercase tracking-wider mt-1">Eureka Mesh</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured / Live Auctions */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white">Live & Trending Auctions</h2>
            <p className="text-sm text-slate-400 mt-1">Place competitive bids in real time with instant ledger confirmation.</p>
          </div>
          <Link to="/auctions" className="text-sm font-semibold text-electric-500 hover:underline flex items-center gap-1">
            View All ({auctions.length}) <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-2xl bg-navy-800 animate-pulse"></div>
            ))}
          </div>
        ) : auctions.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-navy-800/40 border border-navy-800">
            <p className="text-slate-400">No auctions listed at the moment.</p>
            <Link to="/create-auction" className="mt-4 inline-block px-4 py-2 text-sm bg-electric-500 text-white rounded-lg">
              Create the First Auction
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(liveAuctions.length > 0 ? liveAuctions : endingSoon).map((auction) => (
              <AuctionCard key={auction.id} auction={auction} />
            ))}
          </div>
        )}
      </section>

      {/* Platform Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-white mb-3">Enterprise Grade Auction Engineering</h2>
          <p className="text-sm text-slate-400">
            Designed to solve race conditions, bid snipping anomalies, and settlement discrepancies with strict distributed locks.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 rounded-2xl bg-navy-800/50 border border-navy-700/60 hover:border-electric-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-electric-500/20 text-electric-500 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Real-Time STOMP WebSockets</h3>
            <p className="text-sm text-slate-400">
              Live broadcast of bids to all connected buyers simultaneously. Experience millisecond updates with zero page reloads.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-navy-800/50 border border-navy-700/60 hover:border-emerald-500/40 transition">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Deterministic Clearance Locks</h3>
            <p className="text-sm text-slate-400">
              Fair high-concurrency reentrant bidding locks guarantee that no two bids can corrupt the highest price ledger.
            </p>
          </div>

          <div className="p-8 rounded-2xl bg-navy-800/50 border border-navy-700/60 hover:border-accent-purple/40 transition">
            <div className="w-12 h-12 rounded-xl bg-accent-purple/20 text-accent-purple flex items-center justify-center mb-6">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Automated Wallet Clearance</h3>
            <p className="text-sm text-slate-400">
              Automatic winner detection sweeps expired auctions, computes winning amounts, and executes instant atomic wallet settlements.
            </p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-navy-900 border-y border-navy-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-white mb-2">How Bidding Works</h2>
            <p className="text-sm text-slate-400">Simple four-step process from listing to ownership.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-navy-800 border border-navy-700/80">
              <div className="text-2xl font-black text-electric-500 mb-2">01</div>
              <h4 className="font-bold text-white mb-1">Create Account</h4>
              <p className="text-xs text-slate-400">Register as a Buyer or Seller with JWT-secured authentication.</p>
            </div>
            <div className="p-6 rounded-xl bg-navy-800 border border-navy-700/80">
              <div className="text-2xl font-black text-sky-400 mb-2">02</div>
              <h4 className="font-bold text-white mb-1">Deposit Funds</h4>
              <p className="text-xs text-slate-400">Top up your integrated digital wallet with instant simulated funds.</p>
            </div>
            <div className="p-6 rounded-xl bg-navy-800 border border-navy-700/80">
              <div className="text-2xl font-black text-accent-purple mb-2">03</div>
              <h4 className="font-bold text-white mb-1">Place Real-Time Bids</h4>
              <p className="text-xs text-slate-400">Compete live on any auction with minimum increment validation.</p>
            </div>
            <div className="p-6 rounded-xl bg-navy-800 border border-navy-700/80">
              <div className="text-2xl font-black text-emerald-400 mb-2">04</div>
              <h4 className="font-bold text-white mb-1">Win & Settle</h4>
              <p className="text-xs text-slate-400">Automated sweep marks you winner and executes payment to the seller.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
