import React, { useState, useEffect } from 'react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { Search, Filter, RefreshCw } from 'lucide-react';

export const AuctionsPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const categories = ['ALL', 'Electronics', 'Vehicles', 'Fashion', 'Collectibles', 'Art', 'Furniture', 'Sports', 'Other'];

  const fetchAuctions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auctions');
      if (Array.isArray(res.data)) {
        setAuctions(res.data);
      } else if (res.data?.content) {
        setAuctions(res.data.content);
      }
    } catch (err) {
      console.error("Error loading auctions", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  const filteredAuctions = auctions.filter((item) => {
    const matchesSearch = item.title?.toLowerCase().includes(search.toLowerCase()) ||
                          item.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'ALL' || item.category?.toLowerCase() === category.toLowerCase();
    const matchesStatus = status === 'ALL' || item.status === status;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-white">Explore Auctions</h1>
          <p className="text-sm text-slate-400 mt-1">Discover, bid, and win from active listings in our distributed marketplace.</p>
        </div>
        <button
          onClick={fetchAuctions}
          className="self-start md:self-auto flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-800 hover:bg-navy-700 border border-navy-700 text-xs font-semibold text-slate-200 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Listings
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-navy-800/80 border border-navy-700/80 rounded-2xl p-4 mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by title, description, or keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-navy-900 border border-navy-700 text-slate-200 text-sm focus:outline-none focus:border-electric-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Live Only</option>
              <option value="CLOSED">Closed Only</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-semibold flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg shrink-0 font-medium transition ${
                category === cat
                  ? 'bg-electric-500 text-white shadow-md shadow-electric-500/25'
                  : 'bg-navy-900/60 hover:bg-navy-700 text-slate-300 border border-navy-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Auctions Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-navy-800 animate-pulse"></div>
          ))}
        </div>
      ) : filteredAuctions.length === 0 ? (
        <div className="p-16 text-center rounded-2xl bg-navy-800/30 border border-navy-800">
          <p className="text-slate-400 text-lg font-medium">No auctions match your search or filter.</p>
          <button
            onClick={() => { setSearch(''); setCategory('ALL'); setStatus('ALL'); }}
            className="mt-4 px-4 py-2 rounded-xl bg-electric-500 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAuctions.map((item) => (
            <AuctionCard key={item.id} auction={item} />
          ))}
        </div>
      )}
    </div>
  );
};
