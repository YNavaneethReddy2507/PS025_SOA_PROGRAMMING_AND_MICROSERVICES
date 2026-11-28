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
    <main className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Explore Auctions</h1>
            <p className="text-sm text-muted mt-1 leading-relaxed">
              Discover, bid, and win from active listings in our distributed marketplace.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={fetchAuctions}
            isLoading={loading}
            className="self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5 text-muted" aria-hidden="true" />
            Refresh
          </Button>
        </div>

        {/* Filter and Search Bar */}
        <Card className="p-4 shadow-none space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
              <input
                type="text"
                placeholder="Search by title, description, or keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-background border border-border text-foreground placeholder:text-muted text-sm focus:outline-none focus:border-cherry focus:ring-2 focus:ring-cherry/20 transition-colors"
              />
            </div>

            <div className="w-full md:w-auto">
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full md:w-auto px-3.5 py-2 rounded-lg bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry focus:ring-2 focus:ring-cherry/20 transition-colors"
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
              <Filter className="w-3.5 h-3.5" aria-hidden="true" /> Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-md shrink-0 font-medium border transition-colors ${
                  category === cat
                    ? 'bg-cherry text-ivory border-cherry font-semibold'
                    : 'bg-background hover:bg-surface text-muted border-border hover:text-foreground'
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
              <div key={i} className="border border-border rounded-lg p-4 space-y-4 bg-surface">
                <Skeleton className="h-44 w-full rounded-md" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
                <div className="flex justify-between items-center pt-2">
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-8 w-24 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAuctions.length === 0 ? (
          /* Empty State */
          <Card className="p-16 text-center space-y-3">
            <p className="text-foreground text-base font-medium">No auctions listed at the moment.</p>
            <p className="text-xs text-muted max-w-sm mx-auto">
              Backend data has been cleaned. Publish the first auction listing to start competitive real-time bidding.
            </p>
            <div className="pt-2">
              <Link to="/create-auction" tabIndex={-1}>
                <Button size="md" className="gap-2">
                  <Plus className="w-4 h-4 text-ivory" aria-hidden="true" />
                  Create Auction Listing
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          /* Auctions Grid */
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
