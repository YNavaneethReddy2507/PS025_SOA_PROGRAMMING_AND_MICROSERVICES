import React, { useState, useEffect } from 'react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { Search, Filter, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AuctionsPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const categories = ['ALL', 'Electronics', 'Vehicles', 'Hardware', 'Watches', 'Art', 'Other'];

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
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-border">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Explore Auctions</h1>
            <p className="text-sm text-muted mt-1">Discover, bid, and win from active listings in our distributed marketplace.</p>
          </div>
          <button
            onClick={fetchAuctions}
            className="self-start md:self-auto flex items-center gap-2 px-3.5 py-2 rounded-md bg-surface border border-border text-xs font-medium text-foreground hover:bg-background transition-opacity"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Listings
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-surface border border-border rounded-md p-4 mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                placeholder="Search by title, description, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md bg-background border border-border text-foreground placeholder-muted text-sm focus:outline-none focus:border-foreground"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="px-3 py-2 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-foreground"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Live Only</option>
                <option value="CLOSED">Closed Only</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-muted font-medium flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5" /> Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-md shrink-0 font-medium border transition-opacity ${
                  category === cat
                    ? 'bg-foreground text-background border-foreground font-semibold'
                    : 'bg-background hover:bg-surface text-muted border-border'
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
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-64 rounded-md bg-surface border border-border animate-pulse"></div>
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="p-16 text-center rounded-md bg-surface border border-border">
            <p className="text-muted text-base font-medium">No auctions listed at the moment.</p>
            <p className="text-xs text-muted mt-1">Backend data has been cleaned. Create the first listing!</p>
            <Link
              to="/create-auction"
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-accent text-white text-xs font-medium hover:opacity-90 transition-opacity"
            >
              Create Auction Listing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAuctions.map((item) => (
              <AuctionCard key={item.id} auction={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
