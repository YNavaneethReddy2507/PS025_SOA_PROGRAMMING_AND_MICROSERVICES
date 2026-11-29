import React, { useState, useEffect, useMemo } from 'react';
import api from '../api/client';
import type { AuctionItem } from '../types';
import { AuctionCard } from '../components/AuctionCard';
import { extractApiErrorMessage, getEffectiveAuctionPrice } from '../utils/format';
import { Search, Filter, RefreshCw, Plus, LayoutGrid, List, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

type SortOption = 'endingSoon' | 'highestBid' | 'lowestPrice' | 'newest';
const PAGE_SIZE = 12;

export const AuctionsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'ALL';

  const [auctions, setAuctions] = useState<AuctionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCat);
  const [status, setStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('endingSoon');
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');
  const [page, setPage] = useState(1);

  const categories = ['ALL', 'Watches', 'Automotive', 'Design', 'Art & Collectibles', 'Electronics', 'Luxury'];

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      if (paramCat.toLowerCase() === 'art') {
        setCategory('Art & Collectibles');
      } else {
        setCategory(paramCat);
      }
    } else {
      setCategory('ALL');
    }
    setPage(1);
  }, [searchParams]);

  const fetchAuctions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/auctions');
      if (Array.isArray(res.data)) {
        setAuctions(res.data);
      } else if (res.data?.content) {
        setAuctions(res.data.content);
      } else {
        setAuctions([]);
      }
    } catch (err: unknown) {
      setError(extractApiErrorMessage(err, 'Unable to load auctions right now. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuctions();
  }, []);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    setPage(1);
    if (cat === 'ALL') {
      searchParams.delete('category');
      setSearchParams(searchParams);
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filteredAuctions = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = auctions.filter((item) => {
      const matchesSearch =
        !query ||
        item.title?.toLowerCase().includes(query) ||
        item.description?.toLowerCase().includes(query);
      const matchesCategory =
        category === 'ALL' ||
        item.category?.toLowerCase() === category.toLowerCase() ||
        item.category?.toLowerCase().includes(category.toLowerCase());
      const matchesStatus = status === 'ALL' || item.status === status;
      return matchesSearch && matchesCategory && matchesStatus;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'highestBid') {
        return getEffectiveAuctionPrice(b) - getEffectiveAuctionPrice(a);
      }
      if (sortBy === 'lowestPrice') {
        return getEffectiveAuctionPrice(a) - getEffectiveAuctionPrice(b);
      }
      if (sortBy === 'newest') {
        return (b.id ?? 0) - (a.id ?? 0);
      }
      // endingSoon: prioritize LIVE auctions ending earliest
      const aActive = a.status === 'ACTIVE' ? 0 : 1;
      const bActive = b.status === 'ACTIVE' ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      const aEnd = Date.parse(a.endTime || '') || Number.MAX_SAFE_INTEGER;
      const bEnd = Date.parse(b.endTime || '') || Number.MAX_SAFE_INTEGER;
      return aEnd - bEnd;
    });
  }, [auctions, search, category, status, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAuctions.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedAuctions = filteredAuctions.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="min-h-screen bg-cream text-black py-12 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto space-y-10">

        {/* Header matching Canva Luxury Editorial Style */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-6 border-b border-cream-border">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
              Curated Lots
            </span>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold text-black tracking-tight">
              Explore Auctions
            </h1>
            <p className="text-sm text-neutral-800 mt-2 font-sans max-w-xl">
              Bid in real time across verified fine watches, automotive marvels, modern design, and rare collector editions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Layout Switcher Button */}
            <div
              className="inline-flex items-center rounded-sm border border-neutral-300 bg-white p-1 shadow-sm"
              role="group"
              aria-label="Catalog layout switcher"
            >
              <button
                type="button"
                onClick={() => setLayout('grid')}
                aria-pressed={layout === 'grid'}
                title="Grid Layout"
                className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all ${
                  layout === 'grid'
                    ? 'bg-gold text-black border border-gold-dark shadow-sm'
                    : 'text-black hover:bg-cream'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 text-black" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setLayout('list')}
                aria-pressed={layout === 'list'}
                title="List Layout"
                className={`px-3 py-1.5 rounded-sm text-xs uppercase tracking-wider font-bold flex items-center gap-1.5 transition-all ${
                  layout === 'list'
                    ? 'bg-gold text-black border border-gold-dark shadow-sm'
                    : 'text-black hover:bg-cream'
                }`}
              >
                <List className="w-3.5 h-3.5 text-black" />
                <span>List</span>
              </button>
            </div>

            <Link
              to="/create-auction"
              className="px-5 py-2.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold rounded-sm transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-black" /> List an Item
            </Link>

            <button
              onClick={fetchAuctions}
              disabled={loading}
              className="p-2.5 rounded-sm border border-neutral-300 hover:border-gold text-black bg-white transition-all shadow-sm"
              title="Refresh Listings"
              aria-label="Refresh Listings"
            >
              <RefreshCw className={`w-4 h-4 text-black ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filter and Search Bar: White card on cream backdrop */}
        <div className="bg-white border border-cream-border rounded-sm p-4 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="auction-search" className="sr-only">
                Search auction lots
              </label>
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-600" aria-hidden="true" />
              <input
                id="auction-search"
                type="text"
                placeholder="Search lots by keyword, brand, provenance, or specification..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full min-w-0 pl-10 pr-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black placeholder:text-neutral-500 text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
              <div className="w-full sm:w-auto">
                <label htmlFor="auction-status" className="sr-only">
                  Filter by status
                </label>
                <select
                  id="auction-status"
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-xs uppercase tracking-wider font-bold focus:outline-none focus:border-gold"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="ACTIVE">Live Only</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="CLOSED">Closed Lots</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>

              <div className="w-full sm:w-auto">
                <label htmlFor="auction-sort" className="sr-only">
                  Sort auctions
                </label>
                <select
                  id="auction-sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as SortOption);
                    setPage(1);
                  }}
                  className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-xs uppercase tracking-wider font-bold focus:outline-none focus:border-gold"
                >
                  <option value="endingSoon">Ending Soonest</option>
                  <option value="highestBid">Highest Price</option>
                  <option value="lowestPrice">Lowest Price</option>
                  <option value="newest">Newest Listed</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
            <span className="text-black font-bold uppercase tracking-wider text-[10px] flex items-center gap-1 shrink-0 mr-2">
              <Filter className="w-3 h-3 text-gold-dark" aria-hidden="true" /> Filter By:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3.5 py-1.5 rounded-sm text-xs uppercase tracking-wider font-bold transition-all shrink-0 ${
                  category.toLowerCase() === cat.toLowerCase()
                    ? 'bg-gold text-black border border-gold-dark shadow-sm'
                    : 'bg-cream text-black hover:bg-neutral-200 border border-cream-border'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Listings Error Banner */}
        {error && (
          <div className="bg-red-50 border border-red-300 text-red-900 rounded-sm p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={fetchAuctions}
              className="px-4 py-2 rounded-sm bg-white hover:bg-cream border border-red-300 text-red-900 text-xs uppercase tracking-wider font-bold"
            >
              Retry
            </button>
          </div>
        )}

        {/* Listings Grid or List */}
        {loading ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs uppercase tracking-widest text-black font-semibold">Connecting to distributed ledger...</p>
          </div>
        ) : filteredAuctions.length === 0 ? (
          <div className="bg-white border border-cream-border p-12 text-center rounded-sm space-y-3">
            <p className="font-serif text-xl font-bold text-black">No matching auction lots found.</p>
            <p className="text-xs text-neutral-700">Try adjusting your keyword filter or browse all categories.</p>
            <button
              type="button"
              onClick={() => { setSearch(''); handleCategoryChange('ALL'); setStatus('ALL'); setSortBy('endingSoon'); setPage(1); }}
              className="mt-2 px-5 py-2.5 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-wider font-bold rounded-sm transition-all"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between text-xs text-neutral-700 font-semibold">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredAuctions.length)} of {filteredAuctions.length} lots
              </span>
              {totalPages > 1 && (
                <span>
                  Page {safePage} of {totalPages}
                </span>
              )}
            </div>

            {layout === 'list' ? (
              <div className="flex flex-col gap-5">
                {paginatedAuctions.map((item) => (
                  <AuctionCard key={item.id} auction={item} theme="light" layout="list" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {paginatedAuctions.map((item) => (
                  <AuctionCard key={item.id} auction={item} theme="light" layout="grid" />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <nav className="flex items-center justify-center gap-3 pt-4" aria-label="Auction catalog pagination">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={safePage <= 1}
                  className="px-4 py-2 rounded-sm bg-white border border-neutral-300 text-xs uppercase tracking-wider font-bold text-black disabled:opacity-40 hover:border-gold flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>
                <span className="px-3 py-2 text-xs font-mono font-bold text-black bg-white border border-cream-border rounded-sm">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={safePage >= totalPages}
                  className="px-4 py-2 rounded-sm bg-white border border-neutral-300 text-xs uppercase tracking-wider font-bold text-black disabled:opacity-40 hover:border-gold flex items-center gap-1"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
