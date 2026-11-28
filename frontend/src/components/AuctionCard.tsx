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

  // Default images by category if none provided
  const getCategoryImage = (cat: string) => {
    switch (cat?.toLowerCase()) {
      case 'electronics':
        return 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=600&q=80';
      case 'vehicles':
        return 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=600&q=80';
      case 'fashion':
        return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80';
      case 'art':
      case 'collectibles':
        return 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80';
      default:
        return 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80';
    }
  };

  const img = auction.imageUrl || getCategoryImage(auction.category);

  return (
    <div className="bg-navy-800/80 rounded-2xl border border-navy-700/80 overflow-hidden shadow-xl hover:border-electric-500/50 hover:shadow-electric-500/10 transition flex flex-col group">
      <div className="relative h-48 overflow-hidden bg-navy-900">
        <img
          src={img}
          alt={auction.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-navy-900/80 backdrop-blur border border-navy-700 text-slate-200 flex items-center gap-1">
            <Tag className="w-3 h-3 text-electric-500" />
            {auction.category}
          </span>
        </div>
        <div className="absolute top-3 right-3">
          {isLive && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center gap-1.5 backdrop-blur animate-pulse">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              LIVE
            </span>
          )}
          {isClosed && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800/80 border border-slate-700 text-slate-400 backdrop-blur">
              CLOSED
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-lg text-white group-hover:text-electric-500 transition line-clamp-1 mb-1">
            {auction.title}
          </h3>
          <p className="text-xs text-slate-400 line-clamp-2 mb-4">
            {auction.description}
          </p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 border-t border-navy-700/60 pt-3">
            <div className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-500" />
              <span>Ends: {new Date(auction.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex items-center gap-1 text-slate-300">
              <TrendingUp className="w-3.5 h-3.5 text-electric-500" />
              <span>{auction.bidCount ?? 0} bids</span>
            </div>
          </div>

          <div className="flex items-end justify-between pt-1">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold block">
                {auction.currentHighestBid ? 'Current Bid' : 'Starting Price'}
              </span>
              <span className="text-xl font-black text-white">
                ${currentPrice.toFixed(2)}
              </span>
            </div>

            <Link
              to={`/auctions/${auction.id}`}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-electric-500 hover:bg-electric-600 text-white shadow-lg shadow-electric-500/20 transition"
            >
              View Auction
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
