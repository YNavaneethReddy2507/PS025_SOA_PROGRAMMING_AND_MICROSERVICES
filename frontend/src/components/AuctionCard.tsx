import React from 'react';
import { Link } from 'react-router-dom';
import type { AuctionItem } from '../types';
import { Clock, TrendingUp, Tag } from 'lucide-react';

interface Props {
  auction: AuctionItem;
}

export const AuctionCard: React.FC<Props> = ({ auction }) => {
  const startingPrice = auction.startingPrice ?? 0;
  const currentPrice = (auction.currentHighestBid && auction.currentHighestBid > 0) 
    ? auction.currentHighestBid 
    : (auction.currentPrice && auction.currentPrice > 0)
      ? auction.currentPrice
      : startingPrice;

  const isLive = auction.status === 'ACTIVE';
  const isClosed = auction.status === 'CLOSED';

  const defaultImg = 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80';
  const img = auction.imageUrl || defaultImg;

  return (
    <div className="bg-ivory text-black rounded-lg overflow-hidden flex flex-col justify-between shadow-md border border-box-border">
      <div className="relative h-44 bg-white border-b border-box-border overflow-hidden">
        <img
          src={img}
          alt={auction.title}
          onError={(e) => {
            (e.target as HTMLImageElement).src = defaultImg;
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2.5 left-2.5">
          <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-ivory text-black border border-box-border flex items-center gap-1 shadow-sm">
            <Tag className="w-3 h-3 text-cherry" />
            {auction.category}
          </span>
        </div>
        <div className="absolute top-2.5 right-2.5">
          {isLive && (
            <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-cherry text-ivory flex items-center gap-1.5 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-ivory animate-pulse"></span>
              Live
            </span>
          )}
          {isClosed && (
            <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-ivory border border-box-border text-neutral-700">
              Closed
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4 text-black">
        <div>
          <h3 className="font-bold text-base text-black line-clamp-1 mb-1">
            {auction.title}
          </h3>
          <p className="text-xs text-neutral-700 line-clamp-2">
            {auction.description}
          </p>
        </div>

        <div className="space-y-3 pt-3 border-t border-box-border text-black">
          <div className="flex items-center justify-between text-xs text-neutral-800">
            <div className="flex items-center gap-1 font-mono">
              <Clock className="w-3.5 h-3.5 text-cherry" />
              <span>Ends: {new Date(auction.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center gap-1 font-mono font-medium">
              <TrendingUp className="w-3.5 h-3.5 text-cherry" />
              <span>{auction.bidCount ?? 0} bids</span>
            </div>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-neutral-600 font-semibold block">
                {auction.currentHighestBid ? 'Current Bid' : 'Starting Price'}
              </span>
              <span className="text-xl font-bold font-mono text-black">
                ${currentPrice.toFixed(2)}
              </span>
            </div>

            <Link
              to={`/auctions/${auction.id}`}
              className="px-4 py-2 rounded-md text-xs font-semibold bg-cherry text-ivory hover:bg-cherry-hover transition-colors shadow-sm"
            >
              View Auction
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
