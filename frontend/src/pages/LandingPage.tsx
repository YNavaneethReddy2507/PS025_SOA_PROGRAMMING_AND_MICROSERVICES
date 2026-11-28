import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-[90vh] bg-background text-foreground flex items-center">
      <main className="w-full max-w-7xl mx-auto px-6 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Value Prop & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-cherry-50 border border-cherry-100 text-xs font-semibold text-cherry">
              <span className="w-2 h-2 rounded-full bg-cherry animate-pulse"></span>
              Distributed Bidding Engine
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
              Real-time distributed bidding and deterministic clearance engine.
            </h1>

            <p className="text-lg md:text-xl text-muted font-normal max-w-2xl leading-relaxed">
              Bid with sub-millisecond WebSocket updates and automated escrow clearance on high-concurrency marketplace listings.
            </p>

            <div className="pt-2">
              <Link
                to="/auctions"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-cherry text-ivory font-medium text-sm hover:bg-cherry-hover transition-colors shadow-sm"
              >
                Explore Live Auctions
                <ArrowRight className="w-4 h-4 text-ivory" />
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Product Interface Frame (No stock photos) */}
          <div className="lg:col-span-5">
            <div className="bg-surface border border-border rounded-md p-6 shadow-sm">
              
              {/* Product header inside frame */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cherry"></span>
                  <span className="text-xs font-mono font-medium text-muted uppercase tracking-wider">
                    Listing #2026-084
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted font-mono">
                  <Clock className="w-4 h-4 text-cherry" />
                  <span>00:14:32 remaining</span>
                </div>
              </div>

              {/* Product title & price */}
              <div className="py-5 space-y-3">
                <div>
                  <span className="text-xs font-medium text-muted block mb-1">
                    Luxury & Precision Engineering
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">
                    Audemars Piguet Royal Oak Chronograph
                  </h3>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-md bg-background border border-border">
                  <div>
                    <span className="text-xs text-muted block mb-0.5">Current Highest Bid</span>
                    <span className="text-2xl font-bold font-mono text-cherry">$48,500.00</span>
                  </div>
                  <div>
                    <span className="text-xs text-muted block mb-0.5">Min Increment</span>
                    <span className="text-sm font-semibold font-mono text-muted">+$500.00</span>
                  </div>
                </div>
              </div>

              {/* Live bid ledger snippet */}
              <div className="space-y-2 pt-2">
                <span className="text-xs font-medium text-muted block">Recent Verified Bids</span>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-cherry-50/50 border border-cherry-100">
                    <span className="font-semibold text-cherry">buyer_01</span>
                    <span className="font-bold text-cherry">$48,500.00</span>
                    <span className="text-muted">14:22:04</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-background border border-border">
                    <span className="text-muted">buyer_02</span>
                    <span className="text-muted">$48,000.00</span>
                    <span className="text-muted">14:21:49</span>
                  </div>
                </div>
              </div>

              {/* Verification footer inside frame */}
              <div className="mt-5 pt-4 border-t border-border flex items-center justify-between text-xs text-muted">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cherry" />
                  <span>Distributed Mutex Protected</span>
                </div>
                <div className="flex items-center gap-1">
                  <span>Latency: 12ms</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
                </div>
              </div>

            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
