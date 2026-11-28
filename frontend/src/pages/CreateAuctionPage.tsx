import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { PlusCircle, AlertCircle, CheckCircle, ArrowRight } from 'lucide-react';

export const CreateAuctionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [startingPrice, setStartingPrice] = useState('100.00');
  const [minIncrement, setMinIncrement] = useState('5.00');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [imageUrl, setImageUrl] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("Please login to create an auction.");
      return;
    }

    const start = new Date();
    const end = new Date(start.getTime() + parseInt(durationMinutes) * 60 * 1000);

    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/auctions', {
        title,
        description,
        category,
        startingPrice: parseFloat(startingPrice),
        minIncrement: parseFloat(minIncrement),
        sellerId: user.id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        imageUrl: imageUrl || undefined,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/auctions/${res.data.id}`);
      }, 1500);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to create auction";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-navy-800 rounded-3xl border border-navy-700/80 p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-electric-500/20 text-electric-500 flex items-center justify-center">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">Create New Auction Listing</h1>
            <p className="text-xs text-slate-400">Publish an item to the distributed real-time marketplace</p>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-6 p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>Auction created successfully! Navigating to listing...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1.5">Item Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1.5">Description</label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe condition, specifications, warranty, etc..."
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
              >
                <option value="Electronics">Electronics</option>
                <option value="Vehicles">Vehicles</option>
                <option value="Fashion">Fashion</option>
                <option value="Collectibles">Collectibles</option>
                <option value="Art">Art</option>
                <option value="Furniture">Furniture</option>
                <option value="Sports">Sports</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1.5">Duration</label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
              >
                <option value="15">15 Minutes (Fast Test)</option>
                <option value="60">1 Hour</option>
                <option value="1440">24 Hours</option>
                <option value="4320">3 Days</option>
                <option value="10080">7 Days</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1.5">Starting Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-semibold block mb-1.5">Minimum Bid Increment ($)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={minIncrement}
                onChange={(e) => setMinIncrement(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 font-semibold block mb-1.5">Image URL (Optional)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full px-4 py-3 rounded-xl bg-navy-900 border border-navy-700 text-white text-sm focus:outline-none focus:border-electric-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-electric-500 hover:bg-electric-600 disabled:opacity-50 text-white font-bold text-sm shadow-xl shadow-electric-500/25 transition flex items-center justify-center gap-2"
          >
            {loading ? 'Publishing Listing...' : 'Publish Auction'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
