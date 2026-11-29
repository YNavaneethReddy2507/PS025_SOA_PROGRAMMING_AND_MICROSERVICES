import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { AuctionItem } from '../types';
import { ArrowUpRight, Clock } from 'lucide-react';
import {
  FALLBACK_AUCTION_IMAGE,
  formatINR,
  formatCountdown,
  getEffectiveAuctionPrice,
  getEffectiveMinIncrement,
} from '../utils/format';

interface Props {
  auction: AuctionItem;
  theme?: 'light' | 'dark';
  layout?: 'grid' | 'list';
}

export const AuctionCard: React.FC<Props> = ({ auction, theme = 'light', layout = 'grid' }) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (auction.status !== 'ACTIVE') return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [auction.status]);

  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = getEffectiveAuctionPrice(auction);
  const minIncrement = getEffectiveMinIncrement(auction);
  const isLive = auction.status === 'ACTIVE';
  const img = auction.imageUrl || FALLBACK_AUCTION_IMAGE;
  const timeRemainingLabel = isLive ? formatCountdown(auction.endTime, nowMs, true) : 'Closed';
  const isDark = theme === 'dark';

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK_AUCTION_IMAGE;
  };

  // Horizontal List Layout
  if (layout === 'list') {
    return (
      <div
        className={`rounded-sm overflow-hidden flex flex-col sm:flex-row transition-all duration-300 group ${
          isDark
            ? 'bg-midnight-card border border-white/15 text-white shadow-xl hover:border-gold'
            : 'bg-white border border-cream-border text-black shadow-sm hover:shadow-md hover:border-gold'
        }`}
      >
        <div className="relative w-full sm:w-64 h-52 sm:h-auto shrink-0 overflow-hidden bg-neutral-900">
          <img
            src={img}
            alt={auction.title}
            onError={handleImgError}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest bg-midnight/90 text-white border border-white/25 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-gold animate-pulse' : 'bg-neutral-400'}`} />
              {auction.status}
            </span>
          </div>
        </div>

        <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className={`text-[10px] uppercase tracking-[0.2em] font-bold ${isDark ? 'text-gold' : 'text-gold-dark'}`}>
                {auction.category}
              </span>
              <span className={`text-[11px] font-mono ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Lot #{auction.id}
              </span>
            </div>
            <h3 className={`font-serif text-2xl font-bold ${isDark ? 'text-white' : 'text-black'}`}>
              {auction.title}
            </h3>
            {auction.description && (
              <p className={`text-xs mt-2 line-clamp-2 leading-relaxed ${isDark ? 'text-neutral-300' : 'text-neutral-800'}`}>
                {auction.description}
              </p>
            )}
          </div>

          <div className={`flex flex-wrap items-center gap-3 text-[11px] font-mono pt-2 border-t ${isDark ? 'border-white/10 text-neutral-300' : 'border-neutral-200 text-black'}`}>
            <span>Start: {formatINR(startingPrice)}</span>
            <span>•</span>
            <span>Min Inc: +{formatINR(minIncrement)}</span>
          </div>
        </div>

        <div className={`sm:w-60 shrink-0 p-5 sm:p-6 flex flex-col justify-between gap-4 border-t sm:border-t-0 sm:border-l ${
          isDark ? 'border-white/10 bg-midnight/40' : 'border-cream-border bg-cream/60'
        }`}>
          <div className="flex sm:flex-col justify-between sm:justify-start gap-3">
            <div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Current bid
              </span>
              <span className={`text-xl font-bold font-mono ${isDark ? 'text-white' : 'text-black'}`}>
                {formatINR(currentPrice)}
              </span>
            </div>
            <div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Time remaining
              </span>
              <span className={`text-xs font-mono font-semibold flex items-center gap-1 ${isDark ? 'text-gold' : 'text-black'}`}>
                <Clock className="w-3.5 h-3.5" />
                {timeRemainingLabel}
              </span>
            </div>
          </div>

          <Link
            to={`/auctions/${auction.id}`}
            className="w-full py-2.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.15em] font-bold flex items-center justify-center gap-2 transition-all rounded-sm shadow-sm"
          >
            <span>View Auction</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-black" />
          </Link>
        </div>
      </div>
    );
  }

  // Standard Vertical Card Layout
  return (
    <div
      className={`rounded-sm overflow-hidden flex flex-col transition-all duration-300 group ${
        isDark
          ? 'bg-midnight-card border border-white/15 text-white shadow-xl hover:border-gold'
          : 'bg-white border border-cream-border text-black shadow-sm hover:shadow-md hover:border-gold'
      }`}
    >
      <div className="relative h-64 w-full overflow-hidden bg-neutral-900">
        <img
          src={img}
          alt={auction.title}
          onError={handleImgError}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest bg-midnight/90 backdrop-blur-md text-white border border-white/25 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-gold animate-pulse' : 'bg-neutral-400'}`} />
            {auction.status}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
        <div>
          <span className={`text-[10px] uppercase tracking-[0.2em] font-bold block mb-1.5 ${isDark ? 'text-gold' : 'text-gold-dark'}`}>
            {auction.category}
          </span>
          <h3 className={`font-serif text-xl font-bold leading-snug line-clamp-1 ${isDark ? 'text-white' : 'text-black'}`}>
            {auction.title}
          </h3>
        </div>

        <div className={`pt-4 border-t ${isDark ? 'border-white/10' : 'border-neutral-200'} flex items-end justify-between gap-2 text-xs`}>
          <div>
            <span className={`text-[10px] uppercase tracking-wider block font-semibold mb-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
              Current bid
            </span>
            <span className={`text-base font-bold font-mono ${isDark ? 'text-white' : 'text-black'}`}>
              {formatINR(currentPrice)}
            </span>
          </div>

          <div className="text-right">
            <span className={`text-[10px] uppercase tracking-wider block font-semibold mb-0.5 ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
              Time remaining
            </span>
            <span className={`text-xs font-mono font-semibold ${isDark ? 'text-gold' : 'text-black'}`}>
              {timeRemainingLabel}
            </span>
          </div>
        </div>

        <Link
          to={`/auctions/${auction.id}`}
          className="w-full py-2.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.15em] font-bold flex items-center justify-center gap-2 transition-all rounded-sm shadow-sm"
        >
          <span>View Auction</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-black" />
        </Link>
      </div>
    </div>
  );
};
