import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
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
            <li><Link to="/auctions?category=Design" className="hover:text-gold transition-colors">Design &amp; Furniture</Link></li>
            <li><Link to="/auctions?category=Art%20%26%20Collectibles" className="hover:text-gold transition-colors">Art &amp; Collectibles</Link></li>
            <li><Link to="/auctions?category=Electronics" className="hover:text-gold transition-colors">Audiophile &amp; Electronics</Link></li>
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
            Security &amp; Guarantee
          </span>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Every bid placement verifies available purse balance, is locked with distributed in-memory fairness, and settles with instant wallet escrow.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-10 mt-10 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-neutral-500 gap-4">
        <div>&copy; {new Date().getFullYear()} BidVelocity. All rights reserved.</div>
        <div className="flex gap-6">
          <span>Terms of Service</span>
          <span>Privacy Policy</span>
          <span>Security Disclosures</span>
        </div>
      </div>
    </footer>
  );
};
