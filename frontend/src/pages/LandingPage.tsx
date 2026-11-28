import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Button, Card } from '../components/ui';

export const LandingPage: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-cherry text-ivory flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Value Prop & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-ivory text-black text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-cherry animate-pulse" />
              Distributed Bidding Engine
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-ivory leading-[1.15]">
              Real-time distributed bidding and deterministic clearance engine.
            </h1>

            <p className="text-sm md:text-base text-ivory/90 leading-relaxed max-w-2xl font-normal">
              Bid with sub-millisecond WebSocket updates and automated escrow clearance on high-concurrency marketplace listings.
            </p>

            <div className="pt-2">
              <Link to="/auctions" tabIndex={-1}>
                <Button variant="ivory" size="lg" className="gap-2">
                  Explore Live Auctions
                  <ArrowRight className="w-4 h-4 text-black" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: #FCF6F5 box with black text */}
          <div className="lg:col-span-5">
            <Card className="bg-ivory text-black border border-box-border rounded-lg p-6 shadow-md">
              
              {/* Product header inside frame */}
              <div className="flex items-center justify-between pb-4 border-b border-box-border text-black">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cherry" aria-hidden="true" />
                  <span className="text-xs font-mono font-bold text-black uppercase tracking-wider">
                    Listing #2026-084
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-neutral-800 font-mono font-medium">
                  <Clock className="w-4 h-4 text-cherry" aria-hidden="true" />
                  <span>00:14:32 remaining</span>
                </div>
              </div>

              {/* Product title & price */}
              <div className="py-5 space-y-3 text-black">
                <div>
                  <span className="text-xs font-semibold text-neutral-700 block mb-1">
                    Luxury & Precision Engineering
                  </span>
                  <h2 className="text-lg font-bold text-black">
                    Audemars Piguet Royal Oak Chronograph
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-white border border-box-border text-black">
                  <div>
                    <span className="text-xs text-neutral-600 block mb-0.5 font-medium">Current Highest Bid</span>
                    <span className="text-xl md:text-2xl font-bold font-mono text-black">$48,500.00</span>
                  </div>
                  <div>
                    <span className="text-xs text-neutral-600 block mb-0.5 font-medium">Min Increment</span>
                    <span className="text-sm font-semibold font-mono text-neutral-800">+$500.00</span>
                  </div>
                </div>
              </div>

              {/* Live bid ledger snippet */}
              <div className="space-y-2 pt-2 text-black">
                <span className="text-xs font-bold text-black block">Recent Verified Bids</span>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-white border border-box-border text-black">
                    <span className="font-bold text-black">buyer_01</span>
                    <span className="font-bold text-black">$48,500.00</span>
                    <span className="text-neutral-600">14:22:04</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-white border border-box-border text-black">
                    <span className="text-neutral-800">buyer_02</span>
                    <span className="text-neutral-800">$48,000.00</span>
                    <span className="text-neutral-600">14:21:49</span>
                  </div>
                </div>
              </div>

              {/* Verification footer inside frame */}
              <div className="mt-5 pt-4 border-t border-box-border flex items-center justify-between text-xs text-black">
                <div className="flex items-center gap-1.5 font-medium text-black">
                  <ShieldCheck className="w-4 h-4 text-cherry" aria-hidden="true" />
                  <span>Distributed Mutex Protected</span>
                </div>
                <div className="flex items-center gap-1 font-mono text-neutral-800">
                  <span>12ms Latency</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-neutral-800" aria-hidden="true" />
                </div>
              </div>

            </Card>
          </div>

        </div>
      </div>
    </main>
  );
};
