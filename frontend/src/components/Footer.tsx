import React from 'react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC = () => {
  return (
    <footer className="bg-midnight-dark border-t border-white/10 py-16 px-6 sm:px-8 text-neutral-300">
      <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <span className="font-serif text-xl tracking-[0.25em] uppercase text-gold font-bold block">
            BidVelocity
          </span>
          <p className="text-xs text-neutral-300 leading-relaxed font-sans">
            High-concurrency real-time distributed bidding and deterministic clearance engine.
          </p>
          <div className="text-[10px] uppercase tracking-widest text-neutral-400 font-mono pt-2">
            Discover. Bid. Win.
          </div>
        </div>

        <div>
          <h2 className="text-xs uppercase tracking-widest text-white font-bold mb-4">
            Marketplace
          </h2>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li><Link to="/auctions?category=Watches" className="hover:text-gold transition-colors">Watches</Link></li>
            <li><Link to="/auctions?category=Automotive" className="hover:text-gold transition-colors">Automotive</Link></li>
            <li><Link to="/auctions?category=Design" className="hover:text-gold transition-colors">Design &amp; Furniture</Link></li>
            <li><Link to="/auctions?category=Art%20%26%20Collectibles" className="hover:text-gold transition-colors">Art &amp; Collectibles</Link></li>
            <li><Link to="/auctions?category=Electronics" className="hover:text-gold transition-colors">Audiophile &amp; Electronics</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs uppercase tracking-widest text-white font-bold mb-4">
            Platform
          </h2>
          <ul className="space-y-2 text-xs text-neutral-300">
            <li><Link to="/create-auction" className="hover:text-gold transition-colors">Consign With Us</Link></li>
            <li><Link to="/dashboard" className="hover:text-gold transition-colors">Digital Escrow Wallet</Link></li>
            <li><Link to="/auctions" className="hover:text-gold transition-colors">Live Auctions Catalog</Link></li>
            <li><Link to="/login" className="hover:text-gold transition-colors">Collector Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-xs uppercase tracking-widest text-white font-bold mb-4">
            Security &amp; Guarantee
          </h2>
          <p className="text-xs text-neutral-300 leading-relaxed">
            Purse additions require administrator verification, bids validate liquid balance under per-auction concurrency locks, and settled funds clear directly via escrow.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-10 mt-10 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-400 gap-4">
        <div>&copy; {CURRENT_YEAR} BidVelocity. All rights reserved.</div>
        <div className="flex flex-wrap gap-6">
          <Link to="/auctions" className="hover:text-gold transition-colors">Catalog</Link>
          <Link to="/dashboard" className="hover:text-gold transition-colors">Escrow Ledger</Link>
          <Link to="/register" className="hover:text-gold transition-colors">Collector Terms</Link>
        </div>
      </div>
    </footer>
  );
};
