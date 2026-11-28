import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight } from 'lucide-react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';

export const LandingPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);

  useEffect(() => {
    api.get('/auctions').then((res) => {
      const data = Array.isArray(res.data) ? res.data : res.data?.content || [];
      setAuctions(data);
    }).catch((err) => {
      console.error("Error fetching auctions", err);
    });
  }, []);

  // Split items for sections
  const featured = auctions.slice(0, 3);
  const trending = auctions.slice(3, 6).length ? auctions.slice(3, 6) : auctions.slice(0, 3);
  const endingSoon = auctions.slice(0, 3);

  return (
    <div className="min-h-screen bg-midnight text-white">
      
      {/* 1. HERO SECTION matching Canva prototype */}
      <section className="relative min-h-[85vh] flex items-center justify-start bg-midnight overflow-hidden">
        {/* Background dark luxury watch image overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-30 mix-blend-luminosity scale-105 pointer-events-none"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=2000&q=80')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-midnight via-midnight/90 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-midnight via-transparent to-midnight/50" />

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 py-20 w-full z-10 space-y-8">
          <div className="space-y-4 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-gold block">
              The Art of Acquisition
            </span>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.08]">
              Discover Extraordinary. <br />
              <span className="italic font-normal">Bid Confidently.</span>
            </h1>

            <p className="text-sm sm:text-base text-neutral-300 font-sans leading-relaxed max-w-xl font-normal pt-2">
              Explore exclusive auctions, compete in real time and secure your next prized possession.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              to="/auctions"
              className="px-7 py-3.5 bg-gold hover:bg-gold-hover text-midnight text-xs font-bold uppercase tracking-[0.18em] rounded-sm transition-all flex items-center gap-2 shadow-lg"
            >
              <span>Explore Auctions</span>
              <ArrowUpRight className="w-4 h-4 text-midnight" />
            </Link>

            <Link
              to="/create-auction"
              className="px-7 py-3.5 border border-white/40 hover:border-gold hover:text-gold text-white text-xs font-bold uppercase tracking-[0.18em] rounded-sm transition-all"
            >
              Start Selling
            </Link>
          </div>

          <div className="pt-8 border-t border-white/10 text-[11px] uppercase tracking-[0.25em] text-neutral-400 font-medium">
            — Curated Excellence. Boundless Possibility.
          </div>
        </div>
      </section>

      {/* 2. STATS BANNER */}
      <section className="bg-white border-y border-neutral-200 text-neutral-900 py-10 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center sm:text-left">
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">12K+</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-500">Exceptional Lots</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">48</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-500">Countries Reached</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">85K+</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-500">Global Collectors</div>
          </div>
          <div className="space-y-1">
            <div className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">24/7</div>
            <div className="text-[10px] uppercase tracking-[0.2em] font-semibold text-neutral-500">Discovery</div>
          </div>
        </div>
      </section>

      {/* 3. FEATURED AUCTIONS ("THE EDIT") on Cream Background */}
      <section className="bg-cream text-neutral-900 py-20 px-6 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                The Edit
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
                Featured auctions
              </h2>
            </div>
            <Link
              to="/auctions"
              className="text-xs uppercase tracking-[0.15em] font-bold text-neutral-700 hover:text-gold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>View All Auctions</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featured.map((item) => (
              <AuctionCard key={item.id} auction={item} theme="light" />
            ))}
          </div>
        </div>
      </section>

      {/* 4. OBJECTS OF DESIRE ("EXPLORE BY INTEREST") */}
      <section className="bg-cream text-neutral-900 pb-20 px-6 sm:px-8 border-t border-cream-border pt-16">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
              Explore by Interest
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              Objects of desire
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Watches */}
            <Link
              to="/auctions?category=Watches"
              className="group relative h-48 rounded-sm overflow-hidden bg-neutral-900 shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80"
                alt="Watches"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-70 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-serif text-lg font-bold text-white">Watches</span>
                <ArrowUpRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>

            {/* Automotive */}
            <Link
              to="/auctions?category=Automotive"
              className="group relative h-48 rounded-sm overflow-hidden bg-neutral-900 shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80"
                alt="Automotive"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-70 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-serif text-lg font-bold text-white">Automotive</span>
                <ArrowUpRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>

            {/* Art & Collectibles */}
            <Link
              to="/auctions?category=Art"
              className="group relative h-48 rounded-sm overflow-hidden bg-midnight-card border border-white/10 shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80"
                alt="Art & Collectibles"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-60 group-hover:opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/95 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-serif text-lg font-bold text-white">Art & Collectibles</span>
                <ArrowUpRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>

            {/* Design */}
            <Link
              to="/auctions?category=Design"
              className="group relative h-48 rounded-sm overflow-hidden bg-neutral-900 shadow-sm block"
            >
              <img
                src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=600&q=80"
                alt="Design"
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-70 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight/90 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
                <span className="font-serif text-lg font-bold text-white">Design</span>
                <ArrowUpRight className="w-4 h-4 text-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. TRENDING NOW ("IN DEMAND") on Cream Background */}
      <section className="bg-cream text-neutral-900 py-20 px-6 sm:px-8 border-t border-cream-border">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
                In Demand
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
                Trending now
              </h2>
            </div>
            <Link
              to="/auctions"
              className="text-xs uppercase tracking-[0.15em] font-bold text-neutral-700 hover:text-gold flex items-center gap-1.5 transition-colors self-start sm:self-auto"
            >
              <span>Discover More</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {trending.map((item) => (
              <AuctionCard key={item.id} auction={item} theme="light" />
            ))}
          </div>
        </div>
      </section>

      {/* 6. ENDING SOON ("MAKE YOUR MOVE") on Midnight Navy */}
      <section className="bg-midnight text-white py-20 px-6 sm:px-8 border-t border-white/10">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {endingSoon.map((item) => (
              <AuctionCard key={item.id} auction={item} theme="dark" />
            ))}
          </div>
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer className="bg-midnight-dark border-t border-white/10 py-16 px-6 sm:px-8 text-neutral-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="space-y-3">
            <span className="font-serif text-xl tracking-[0.25em] uppercase text-gold font-bold block">
              BidVelocity
            </span>
            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              High-concurrency real-time distributed bidding and deterministic clearance engine.
            </p>
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-mono pt-2">
              Discover. Bid. Win.
            </div>
          </div>

          <div>
            <span className="text-xs uppercase tracking-widest text-white font-bold block mb-4">
              Marketplace
            </span>
            <ul className="space-y-2 text-xs">
              <li><Link to="/auctions?category=Watches" className="hover:text-gold transition-colors">Watches</Link></li>
              <li><Link to="/auctions?category=Automotive" className="hover:text-gold transition-colors">Automotive</Link></li>
              <li><Link to="/auctions?category=Design" className="hover:text-gold transition-colors">Design & Furniture</Link></li>
              <li><Link to="/auctions?category=Art" className="hover:text-gold transition-colors">Art & Collectibles</Link></li>
              <li><Link to="/auctions?category=Electronics" className="hover:text-gold transition-colors">Audiophile & Electronics</Link></li>
            </ul>
          </div>

          <div>
            <span className="text-xs uppercase tracking-widest text-white font-bold block mb-4">
              Platform
            </span>
            <ul className="space-y-2 text-xs">
              <li><Link to="/create-auction" className="hover:text-gold transition-colors">Consign With Us</Link></li>
              <li><Link to="/dashboard" className="hover:text-gold transition-colors">Digital Escrow Wallet</Link></li>
              <li><span className="text-neutral-500">Atomic Mutex Clearance</span></li>
              <li><span className="text-neutral-500">WebSocket Live Ledger</span></li>
            </ul>
          </div>

          <div>
            <span className="text-xs uppercase tracking-widest text-white font-bold block mb-4">
              Security & Guarantee
            </span>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Every bid placement is cryptographically signed, locked with distributed in-memory fairness, and settled with instant wallet escrow.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-10 mt-10 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
          <div>© 2026 BidVelocity. All rights reserved.</div>
          <div className="flex gap-6">
            <span>Terms of Service</span>
            <span>Privacy Policy</span>
            <span>Security Disclosures</span>
          </div>
        </div>
      </footer>

    </div>
  );
};
