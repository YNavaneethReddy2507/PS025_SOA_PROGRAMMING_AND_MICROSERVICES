import React from 'react';
import { Link } from 'react-router-dom';
import type { AuctionItem } from '../types';
import { Clock, TrendingUp, Tag } from 'lucide-react';

interface Props {
  auction: AuctionItem;
}

export const AuctionCard: React.FC<Props> = ({ auction }) => {
  const currentPrice = auction.currentHighestBid && auction.currentHighestBid > 0 
    ? auction.currentHighestBid 
    : auction.startingPrice;

  const isLive = auction.status === 'ACTIVE';
  const isClosed = auction.status === 'CLOSED';

  const defaultImg = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80';
  const img = auction.imageUrl || defaultImg;

  return (
    <div className="bg-surface border border-border rounded-md overflow-hidden flex flex-col justify-between hover:border-cherry/50 transition-colors">
      <div className="relative h-44 bg-background border-b border-border overflow-hidden">
        <img
          src={img}
          alt={auction.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2.5 left-2.5">
          <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-surface/90 border border-border text-foreground flex items-center gap-1">
            <Tag className="w-3 h-3 text-muted" />
            {auction.category}
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5">
          {isLive && (
            <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-cherry text-ivory flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-ivory animate-pulse"></span>
              Live
            </span>
          )}
          {isClosed && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-surface border border-border text-muted">
              Closed
            </span>
          )}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="font-semibold text-sm text-foreground line-clamp-1 mb-1">
            {auction.title}
          </h3>
          <p className="text-xs text-muted line-clamp-2">
            {auction.description}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-border">
          <div className="flex items-center justify-between text-xs text-muted">
            <div className="flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5 text-muted" />
              <span>Ends: {new Date(auction.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center gap-1 font-mono">
              <TrendingUp className="w-3.5 h-3.5 text-muted" />
              <span>{auction.bidCount ?? 0} bids</span>
            </div>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-muted font-medium block">
                {auction.currentHighestBid ? 'Current Bid' : 'Starting Price'}
              </span>
              <span className="text-lg font-bold font-mono text-cherry">
                ${currentPrice.toFixed(2)}
              </span>
            </div>

            <Link
              to={`/auctions/${auction.id}`}
              className="px-3.5 py-1.5 rounded-md text-xs font-medium bg-cherry text-ivory hover:bg-cherry-hover transition-colors"
            >
              View Auction
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
