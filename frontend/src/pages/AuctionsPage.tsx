import React, { useState, useEffect } from 'react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { Search, Filter, RefreshCw, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, Skeleton, Card } from '../components/ui';

export const AuctionsPage: React.FC = () => {
  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');

  const categories = ['ALL', 'Luxury', 'Watches', 'Fashion', 'Electronics', 'Vehicles', 'Art', 'Other'];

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
    <main className="min-h-[calc(100vh-3.5rem)] bg-cherry text-ivory">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-ivory/20">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-ivory">Explore Auctions</h1>
            <p className="text-sm text-ivory/90 mt-1 leading-relaxed">
              Discover, bid, and win from active listings in our distributed marketplace.
            </p>
          </div>
          <Button
            variant="ivory"
            size="sm"
            onClick={fetchAuctions}
            isLoading={loading}
            className="self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-black" aria-hidden="true" />
            Refresh
          </Button>
        </div>

        {/* Filter and Search Bar: #FCF6F5 box with black text */}
        <Card className="bg-ivory text-black p-5 border border-box-border rounded-lg shadow-md space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by title, description, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-white border border-box-border text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-cherry"
              />
            </div>

            <div className="w-full md:w-auto">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full md:w-auto px-4 py-2.5 rounded-lg bg-white border border-box-border text-black text-sm focus:outline-none focus:border-cherry font-medium"
              >
                <option value="ALL">All Statuses</option>
                <option value="ACTIVE">Live Only</option>
                <option value="CLOSED">Closed Only</option>
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-black font-bold flex items-center gap-1 shrink-0">
              <Filter className="w-3.5 h-3.5 text-cherry" aria-hidden="true" /> Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md shrink-0 font-semibold border transition-colors ${
                  category === cat
                    ? 'bg-cherry text-ivory border-cherry'
                    : 'bg-white hover:bg-ivory text-black border-box-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </Card>

        {/* Loading Skeleton States */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-ivory rounded-lg p-5 space-y-4 shadow-md border border-box-border">
                <Skeleton className="h-44 w-full rounded-md bg-neutral-300" />
                <Skeleton className="h-4 w-3/4 bg-neutral-300" />
                <Skeleton className="h-3 w-1/2 bg-neutral-300" />
                <div className="flex justify-between items-center pt-2">
                  <Skeleton className="h-6 w-20 bg-neutral-300" />
                  <Skeleton className="h-8 w-24 rounded-md bg-neutral-300" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          /* Empty State: #FCF6F5 box with black text */
          <Card className="bg-ivory text-black p-16 text-center space-y-4 border border-box-border rounded-lg shadow-md">
            <h3 className="text-black text-lg font-bold">No auctions listed at the moment.</h3>
            <p className="text-sm text-neutral-700 max-w-sm mx-auto">
              Backend data has been cleaned. Publish the first auction listing to start competitive real-time bidding.
            </p>
            <div className="pt-2">
              <Link to="/create-auction" tabIndex={-1}>
                <Button variant="primary" size="md" className="gap-2">
                  <Plus className="w-4 h-4 text-ivory" aria-hidden="true" />
                  Create Auction Listing
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          /* Auctions Grid: #FCF6F5 boxes with black text */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAuctions.map((item) => (
              <AuctionCard key={item.id} auction={item} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
