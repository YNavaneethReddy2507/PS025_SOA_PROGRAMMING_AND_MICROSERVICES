import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';

export const LandingPage: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-background text-foreground flex items-center">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Value Prop & CTA */}
          <div className="lg:col-span-7 space-y-6">
            <Badge variant="cherry">
              <span className="w-1.5 h-1.5 rounded-full bg-cherry animate-pulse" />
              Distributed Bidding Engine
            </Badge>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight text-foreground leading-[1.15]">
              Real-time distributed bidding and deterministic clearance engine.
            </h1>

            <p className="text-sm md:text-base text-muted leading-relaxed max-w-2xl">
              Bid with sub-millisecond WebSocket updates and automated escrow clearance on high-concurrency marketplace listings.
            </p>

            <div className="pt-2">
              <Link to="/auctions" tabIndex={-1}>
                <Button size="lg" className="gap-2">
                  Explore Live Auctions
                  <ArrowRight className="w-4 h-4 text-ivory" aria-hidden="true" />
                </Button>
              </Link>
            </div>
          </div>

          {/* Right Column: Clean Product Interface Frame (No stock photos) */}
          <div className="lg:col-span-5">
            <Card className="shadow-none border-border">
              
              {/* Product header inside frame */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cherry" aria-hidden="true" />
                  <span className="text-xs font-mono font-medium text-muted uppercase tracking-wider">
                    Listing #2026-084
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted font-mono">
                  <Clock className="w-4 h-4 text-cherry" aria-hidden="true" />
                  <span>00:14:32 remaining</span>
                </div>
              </div>

              {/* Product title & price */}
              <div className="py-5 space-y-3">
                <div>
                  <span className="text-xs font-medium text-muted block mb-1">
                    Luxury & Precision Engineering
                  </span>
                  <h2 className="text-lg font-medium text-foreground">
                    Audemars Piguet Royal Oak Chronograph
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-4 p-4 rounded-lg bg-background border border-border">
                  <div>
                    <span className="text-xs text-muted block mb-0.5">Current Highest Bid</span>
                    <span className="text-xl md:text-2xl font-bold font-mono text-cherry">$48,500.00</span>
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
                  <div className="flex items-center justify-between p-2.5 rounded-md bg-cherry-50/60 border border-cherry-100">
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
                  <ShieldCheck className="w-4 h-4 text-cherry" aria-hidden="true" />
                  <span>Distributed Mutex Protected</span>
                </div>
                <div className="flex items-center gap-1 font-mono">
                  <span>12ms Latency</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
                </div>
              </div>

            </Card>
          </div>

        </div>
      </div>
    </main>
  );
};
