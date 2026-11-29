import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { FALLBACK_AUCTION_IMAGE } from '../utils/format';

export const LandingPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAuctions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/auctions');
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setAuctions(data);
    } catch {
      setError('Unable to reach the catalog ledger right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAuctions();
  }, [loadAuctions]);

  const activeAuctions = auctions.filter((a) => a.status === 'ACTIVE');
  const featured = (activeAuctions.length ? activeAuctions : auctions).slice(0, 3);
  const trending = auctions.slice(3, 6).length ? auctions.slice(3, 6) : featured;
  const endingSoon = [...activeAuctions]
    .sort((a, b) => Date.parse(a.endTime) - Date.parse(b.endTime))
    .slice(0, 3);

  const uniqueCategories = new Set(auctions.map((a) => a.category).filter(Boolean)).size;

  const handleHeroCategoryErr = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_AUCTION_IMAGE;
  };

  return (
    <div className="min-h-screen bg-midnight text-white overflow-x-hidden">

      {/* 1. HERO SECTION */}
      <section className="relative min-h-[82vh] flex items-center justify-start bg-midnight overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-luminosity scale-105 pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=2000&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-midnight/50" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-8 py-16 sm:py-20 w-full z-10 space-y-6 sm:space-y-8">
          <div className="space-y-4 max-w-2xl">
            <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold block">
              The Art of Acquisition
            </span>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1] break-words">
              Discover Extraordinary. <br />
              <span className="italic font-normal">Bid Confidently.</span>
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-sans leading-relaxed max-w-xl font-normal pt-1">
              Explore exclusive auctions, compete in real time and secure your next prized possession.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-2">
            <Link
              to="/auctions"
              className="px-5 sm:px-7 py-3 sm:py-3.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] rounded-sm transition-all flex items-center gap-2 shadow-lg"
            >
              <span>Explore Auctions</span>
              <ArrowUpRight className="w-4 h-4 text-black" />
            </Link>

            <Link
              to="/create-auction"
              className="px-5 sm:px-7 py-3 sm:py-3.5 border border-white/40 hover:border-gold hover:text-gold text-white text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.18em] rounded-sm transition-all"
            >
              Start Selling
            </Link>
          </div>

          <div className="pt-6 sm:pt-8 border-t border-white/10 text-[10px] sm:text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.25em] text-neutral-400 font-medium">
            — Curated Excellence. Boundless Possibility.
          </div>
        </div>
      </section>

      {/* 2. LIVE STATS BANNER */}
      <section className="bg-white border-y border-neutral-200 text-neutral-900 py-10 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center sm:text-left">
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">{loading ? '—' : auctions.length}</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-600">Curated Catalog Lots</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">{loading ? '—' : activeAuctions.length}</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-600">Live Active Auctions</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">{loading ? '—' : uniqueCategories}</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-600">Collector Categories</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">100%</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-600">Admin-Verified Escrow</div>
          </div>
        </div>
      </section>

      {error && (
        <section className="bg-cream px-4 sm:px-8 pt-8">
          <div className="max-w-7xl mx-auto p-4 rounded-sm bg-red-50 border border-red-300 text-red-800 text-xs flex flex-wrap items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </span>
            <button
              type="button"
              onClick={loadAuctions}
              className="px-4 py-1.5 rounded-sm bg-white border border-red-300 text-red-900 font-bold hover:bg-red-100 inline-flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Retry
            </button>
          </div>
        </section>
      )}

      {/* 3. FEATURED AUCTIONS ("THE EDIT") on Cream Background */}
      <section className="bg-cream text-neutral-900 py-16 sm:py-20 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                The Edit
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
                Featured auctions
              </h2>
            </div>
            <Link
              to="/auctions"
              className="text-xs uppercase tracking-[0.15em] font-bold text-neutral-800 hover:text-gold-dark flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>View All Auctions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 bg-white rounded-sm border border-cream-border animate-pulse" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="bg-white border border-cream-border rounded-sm p-10 text-center text-xs text-neutral-700">
              No auction lots available right now. <Link to="/create-auction" className="font-bold underline text-black">Publish the first lot.</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featured.map((item) => (
                <AuctionCard key={item.id} auction={item} theme="light" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. OBJECTS OF DESIRE ("EXPLORE BY INTEREST") */}
      <section className="bg-cream text-neutral-900 pb-16 sm:pb-20 px-4 sm:px-8 border-t border-cream-border pt-16">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
              Explore by Interest
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              Objects of desire
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Watches', param: 'Watches', img: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80' },
              { name: 'Automotive', param: 'Automotive', img: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80' },
              { name: 'Art & Collectibles', param: 'Art%20%26%20Collectibles', img: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80' },
              { name: 'Design', param: 'Design', img: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80' },
            ].map((cat) => (
              <Link
                key={cat.name}
                to={`/auctions?category=${cat.param}`}
                className="group relative h-48 rounded-sm overflow-hidden bg-neutral-900 shadow-sm block"
              >
                <img
                  src={cat.img}
                  alt={cat.name}
                  onError={handleHeroCategoryErr}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-70 group-hover:opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                  <span className="font-serif text-lg font-bold text-white">{cat.name}</span>
                  <ArrowUpRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TRENDING NOW */}
      <section className="bg-cream text-neutral-900 py-16 sm:py-20 px-4 sm:px-8 border-t border-cream-border">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
                In Demand
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
                Trending now
              </h2>
            </div>
            <Link
              to="/auctions"
              className="text-xs uppercase tracking-[0.15em] font-bold text-neutral-800 hover:text-gold-dark flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Discover More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!loading && trending.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {trending.map((item) => (
                <AuctionCard key={item.id} auction={item} theme="light" />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. ENDING SOON ("MAKE YOUR MOVE") */}
      <section className="bg-midnight text-white py-16 sm:py-20 px-4 sm:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                Make Your Move
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-white">
                Ending soon
              </h2>
            </div>
            <Link
              to="/auctions"
              className="text-xs uppercase tracking-[0.15em] font-bold text-neutral-300 hover:text-gold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Explore All</span>
              <ArrowRight className="w-3.5 h-3.5 text-gold" />
            </Link>
          </div>

          {!loading && endingSoon.length === 0 ? (
            <div className="bg-midnight-card border border-white/10 rounded-sm p-10 text-center text-xs text-neutral-300">
              No live auctions are currently closing soon. Check back shortly or explore closed archive lots.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {endingSoon.map((item) => (
                <AuctionCard key={item.id} auction={item} theme="dark" />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
