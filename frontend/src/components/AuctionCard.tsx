import React from 'react';
import { Link } from 'react-router-dom';
import type { AuctionItem } from '../types';
import { ArrowUpRight } from 'lucide-react';

interface Props {
  auction: AuctionItem;
  theme?: 'light' | 'dark';
}

export const AuctionCard: React.FC<Props> = ({ auction, theme = 'light' }) => {
  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = (auction.currentHighestBid && auction.currentHighestBid > 0) 
    ? auction.currentHighestBid 
    : (auction.currentPrice && auction.currentPrice > 0)
      ? auction.currentPrice
      : startingPrice;

  const isLive = auction.status === 'ACTIVE';
  const defaultImg = 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80';
  const img = auction.imageUrl || defaultImg;

  // Calculate remaining time string like "0d 07h 23m"
  const getTimeRemaining = (endTime: string) => {
    const total = Date.parse(endTime) - Date.now();
    if (total <= 0) return 'Closed';
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
  };

  const isDark = theme === 'dark';

  return (
    <div className={`rounded-sm overflow-hidden flex flex-col justify-between transition-all duration-300 group ${
      isDark 
        ? 'bg-midnight-card border border-white/10 text-white shadow-xl hover:border-gold/50' 
        : 'bg-white border border-cream-border text-cream-text shadow-sm hover:shadow-md'
    }`}>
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
          <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest bg-midnight/90 text-white border border-white/20 backdrop-blur-sm flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-gold animate-pulse' : 'bg-neutral-500'}`} />
            {auction.status}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-gold block mb-1">
            {auction.category}
          </span>
          <h3 className={`font-serif text-lg font-bold line-clamp-1 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            {auction.title}
          </h3>
        </div>

        {/* Pricing and Time Remaining grid */}
        <div className="pt-2 border-t border-neutral-100 dark:border-white/10 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
                Current bid
              </span>
              <span className={`text-sm font-bold font-mono ${isDark ? 'text-white' : 'text-neutral-900'}`}>
                ${currentPrice.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </span>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-medium block">
                Time remaining
              </span>
              <span className="text-xs font-mono font-medium text-neutral-500 dark:text-neutral-300">
                {getTimeRemaining(auction.endTime)}
              </span>
            </div>
          </div>

          {/* Action Button */}
          <Link
            to={`/auctions/${auction.id}`}
            className="w-full py-2.5 px-4 text-xs uppercase tracking-[0.15em] font-bold bg-midnight hover:bg-gold hover:text-midnight text-white transition-all flex items-center justify-center gap-2 rounded-sm"
          >
            <span>View Auction</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
