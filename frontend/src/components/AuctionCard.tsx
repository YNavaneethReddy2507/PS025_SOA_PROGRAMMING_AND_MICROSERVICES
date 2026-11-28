import React from 'react';
import { Link } from 'react-router-dom';
import type { AuctionItem } from '../types';
import { ArrowUpRight, Clock } from 'lucide-react';

interface Props {
  auction: AuctionItem;
  theme?: 'light' | 'dark';
  layout?: 'grid' | 'list';
}

export const AuctionCard: React.FC<Props> = ({ auction, theme = 'light', layout = 'grid' }) => {
  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = (auction.currentHighestBid && auction.currentHighestBid > 0)
    ? auction.currentHighestBid
    : (auction.currentPrice && auction.currentPrice > 0)
      ? auction.currentPrice
      : startingPrice;

  const isLive = auction.status === 'ACTIVE';
  const defaultImg = 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80';
  const img = auction.imageUrl || defaultImg;

  const getTimeRemaining = (endTime: string) => {
    const total = Date.parse(endTime) - Date.now();
    if (total <= 0) return 'Closed';
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
  };

  const isDark = theme === 'dark';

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
        {/* Left Image Thumbnail */}
        <div className="relative w-full sm:w-64 h-52 sm:h-auto shrink-0 overflow-hidden bg-neutral-900">
          <img
            src={img}
            alt={auction.title}
            onError={(e) => {
              (e.target as HTMLImageElement).src = defaultImg;
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 text-[9px] font-bold uppercase tracking-widest bg-midnight/90 text-white border border-white/25 flex items-center gap-1.5">
              <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-gold animate-pulse' : 'bg-neutral-400'}`} />
              {auction.status}
            </span>
          </div>
        </div>

        {/* Middle Metadata */}
        <div className="flex-1 p-6 flex flex-col justify-between gap-3">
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

          <div className={`flex flex-wrap items-center gap-4 text-[11px] font-mono pt-2 border-t ${isDark ? 'border-white/10 text-neutral-300' : 'border-neutral-200 text-black'}`}>
            <span>Start: ${startingPrice.toLocaleString()}</span>
            <span>•</span>
            <span>Min Inc: +${(auction.minIncrement ?? auction.minBidIncrement ?? auction.minimumIncrement ?? 1).toLocaleString()}</span>
          </div>
        </div>

        {/* Right Price & Action Column */}
        <div className={`sm:w-60 shrink-0 p-6 flex flex-col justify-between gap-4 border-t sm:border-t-0 sm:border-l ${
          isDark ? 'border-white/10 bg-midnight/40' : 'border-cream-border bg-cream/60'
        }`}>
          <div className="flex sm:flex-col justify-between sm:justify-start gap-3">
            <div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Current bid
              </span>
              <span className={`text-xl font-bold font-mono ${isDark ? 'text-white' : 'text-black'}`}>
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="text-right sm:text-left">
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Time remaining
              </span>
              <span className={`text-xs font-mono font-semibold inline-flex items-center gap-1 ${isDark ? 'text-neutral-200' : 'text-black'}`}>
                <Clock className="w-3 h-3 text-gold-dark" />
                {getTimeRemaining(auction.endTime)}
              </span>
            </div>
          </div>

          <Link
            to={`/auctions/${auction.id}`}
            className="w-full py-2.5 px-4 text-xs uppercase tracking-[0.15em] font-bold bg-gold hover:bg-gold-hover text-black border border-gold-dark transition-all flex items-center justify-center gap-2 rounded-sm shadow-sm"
          >
            <span className="text-black font-bold">View Auction</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-black" />
          </Link>
        </div>
      </div>
    );
  }

  // Standard Card Grid Layout
  return (
    <div
      className={`rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-300 group ${
        isDark
          ? 'bg-midnight-card border border-white/15 text-white shadow-xl hover:border-gold'
          : 'bg-white border border-cream-border text-black shadow-sm hover:shadow-md hover:border-gold'
      }`}
    >
      {/* Product Image Frame */}
      <div className="relative h-60 w-full overflow-hidden bg-neutral-900">
        <img
          src={img}
          alt={auction.title}
          onError={(e) => {
            (e.target as HTMLImageElement).src = defaultImg;
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Live Badge top left */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-midnight/90 text-white border border-white/25 backdrop-blur-sm flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-gold animate-pulse' : 'bg-neutral-400'}`} />
            {auction.status}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <span className={`text-[10px] uppercase tracking-[0.2em] font-bold block mb-1 ${isDark ? 'text-gold' : 'text-gold-dark'}`}>
            {auction.category}
          </span>
          <h3 className={`font-serif text-lg font-bold line-clamp-1 ${isDark ? 'text-white' : 'text-black'}`}>
            {auction.title}
          </h3>
        </div>

        {/* Pricing and Time Remaining grid */}
        <div className={`pt-3 border-t space-y-3.5 ${isDark ? 'border-white/10' : 'border-neutral-200'}`}>
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Current bid
              </span>
              <span className={`text-sm font-bold font-mono ${isDark ? 'text-white' : 'text-black'}`}>
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="text-right">
              <span className={`text-[10px] uppercase tracking-wider font-semibold block ${isDark ? 'text-neutral-400' : 'text-neutral-700'}`}>
                Time remaining
              </span>
              <span className={`text-xs font-mono font-semibold ${isDark ? 'text-neutral-200' : 'text-black'}`}>
                {getTimeRemaining(auction.endTime)}
              </span>
            </div>
          </div>

          {/* Action Button: Gold Layout Button with Crisp Black Text */}
          <Link
            to={`/auctions/${auction.id}`}
            className="w-full py-2.5 px-4 text-xs uppercase tracking-[0.15em] font-bold bg-gold hover:bg-gold-hover text-black border border-gold-dark transition-all flex items-center justify-center gap-2 rounded-sm shadow-sm"
          >
            <span className="text-black font-bold">View Auction</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-black" />
          </Link>
        </div>
      </div>
    </div>
  );
};
