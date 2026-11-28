import React from 'react';
import { Link } from 'react-router-dom';
import { Gavel, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-navy-900 border-t border-navy-800 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-white">
              <div className="w-8 h-8 rounded-lg bg-electric-500 flex items-center justify-center">
                <Gavel className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg text-white">BidVelocity</span>
            </div>
            <p className="text-sm text-slate-400">
              "Every Bid Moves You Closer." Next-generation high-concurrency real-time bidding and clearance engine.
            </p>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">Auctions</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/auctions?category=Electronics" className="hover:text-white transition">Electronics</Link></li>
              <li><Link to="/auctions?category=Vehicles" className="hover:text-white transition">Vehicles</Link></li>
              <li><Link to="/auctions?category=Collectibles" className="hover:text-white transition">Collectibles & Art</Link></li>
              <li><Link to="/auctions" className="hover:text-white transition">Live Marketplace</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/auctions" className="hover:text-white transition">Explore Listings</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition">Wallet & Bids</Link></li>
              <li><Link to="/create-auction" className="hover:text-white transition">Start Selling</Link></li>
              <li><Link to="/login" className="hover:text-white transition">Sign In</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white text-sm font-semibold uppercase tracking-wider mb-3">Architecture</h4>
            <p className="text-xs text-slate-500 mb-2">
              Powered by Spring Boot 3 Microservices, Eureka Discovery, Spring Cloud Gateway, STOMP WebSockets, and React 19.
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-400">
              <span>Status:</span>
              <span className="inline-block w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-emerald-400 font-medium">Cluster Operational</span>
            </div>
          </div>
        </div>

        <div className="border-t border-navy-800 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BidVelocity. Built for Distributed Systems & Microservices.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted with <Heart className="w-3.5 h-3.5 text-red-500 fill-current" /> for PS025
          </p>
        </div>
      </div>
    </footer>
  );
};
