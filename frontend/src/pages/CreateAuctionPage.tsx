import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Upload, AlertCircle, CheckCircle, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';

export const CreateAuctionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Watches');
  const [startingPrice, setStartingPrice] = useState('5000.00');
  const [minIncrement, setMinIncrement] = useState('100.00');
  const [durationHours, setDurationHours] = useState('24');
  
  // Mandatory Image Input state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('Image size exceeds maximum limit of 5MB.');
      return;
    }

    setError(null);
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      setImageUrl(result);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setImageUrl('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError("Please sign in to publish an auction lot.");
      return;
    }

    const finalImage = imageInputMode === 'upload' ? imagePreview : imageUrl.trim();
    if (!finalImage) {
      setError("An item photograph is strictly required for catalog verification.");
      return;
    }

    const start = new Date();
    const end = new Date(start.getTime() + parseInt(durationHours) * 60 * 60 * 1000);

    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/auctions', {
        title: title.trim(),
        description: description.trim(),
        category,
        startingPrice: parseFloat(startingPrice),
        minIncrement: parseFloat(minIncrement),
        sellerId: user.id,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        imageUrl: finalImage,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/auctions/${res.data.id}`);
      }, 1200);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to create auction lot";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-cream text-neutral-900 py-16 px-6 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Navigation Link */}
        <div>
          <Link
            to="/auctions"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-neutral-600 hover:text-gold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </Link>
        </div>

        {/* Card Container: White card on cream backdrop */}
        <div className="bg-white border border-cream-border rounded-sm p-8 sm:p-10 shadow-sm space-y-8">
          
          <div className="border-b border-cream-border pb-6">
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold block mb-1">
              Consignment Desk
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-neutral-900">
              List an Item for Auction
            </h1>
            <p className="text-xs text-neutral-600 mt-2 font-sans">
              Consign luxury lots with verified provenance, minimum increments, and mandatory item photography.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-sm bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2.5 font-medium">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>Lot created successfully! Redirecting to auction page...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title */}
            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                Item Title <span className="text-gold">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Oak Offshore Chronograph 42mm"
                className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            {/* Category & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                  Category <span className="text-gold">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-xs uppercase tracking-wider font-semibold focus:outline-none focus:border-gold"
                >
                  <option value="Watches">Watches</option>
                  <option value="Automotive">Automotive</option>
                  <option value="Design">Design</option>
                  <option value="Art & Collectibles">Art & Collectibles</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                  Auction Duration (Hours) <span className="text-gold">*</span>
                </label>
                <select
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-xs font-mono font-bold focus:outline-none focus:border-gold"
                >
                  <option value="12">12 Hours</option>
                  <option value="24">24 Hours (1 Day)</option>
                  <option value="48">48 Hours (2 Days)</option>
                  <option value="72">72 Hours (3 Days)</option>
                  <option value="168">168 Hours (7 Days)</option>
                </select>
              </div>
            </div>

            {/* Starting Price & Minimum Increment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                  Starting Price ($) <span className="text-gold">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 font-mono font-bold text-sm focus:outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                  Min Bid Increment ($) <span className="text-gold">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 font-mono font-bold text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-neutral-700">
                Lot Provenance & Description <span className="text-gold">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include specifications, provenance, condition grade, serial reference, and included paperwork..."
                className="w-full px-4 py-3 rounded-sm bg-cream-surface border border-neutral-300 text-neutral-900 text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            {/* Mandatory Item Image Upload Feature */}
            <div className="p-6 rounded-sm bg-cream border border-cream-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-neutral-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-gold" />
                    Item Photography <span className="text-gold">*</span>
                  </span>
                  <span className="text-xs text-neutral-500 block mt-0.5">
                    High-resolution imagery is mandatory for catalogue publication.
                  </span>
                </div>
                
                <div className="flex border border-cream-border rounded-sm text-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setImageInputMode('upload')}
                    className={`px-3 py-1 font-semibold transition-colors ${
                      imageInputMode === 'upload' ? 'bg-midnight text-white' : 'text-neutral-700 bg-white'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageInputMode('url')}
                    className={`px-3 py-1 font-semibold transition-colors ${
                      imageInputMode === 'url' ? 'bg-midnight text-white' : 'text-neutral-700 bg-white'
                    }`}
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {imageInputMode === 'upload' ? (
                <div>
                  {imagePreview ? (
                    <div className="relative border border-cream-border rounded-sm overflow-hidden bg-white p-3 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-20 h-20 object-cover rounded-sm border border-neutral-200"
                        />
                        <div className="text-xs">
                          <span className="font-bold text-neutral-900 block">Photograph Attached</span>
                          <span className="text-neutral-500">Ready for auction verification</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearImage}
                        className="p-2 rounded-sm border border-neutral-300 text-neutral-600 hover:text-red-500 transition-colors"
                        aria-label="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-neutral-300 rounded-sm p-8 flex flex-col items-center justify-center cursor-pointer hover:border-gold transition-colors bg-white">
                      <Upload className="w-6 h-6 text-gold mb-2" />
                      <span className="text-xs uppercase tracking-wider font-bold text-neutral-800">Click to upload item image</span>
                      <span className="text-[11px] text-neutral-400 mt-1">PNG, JPG, or WebP up to 5MB</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              ) : (
                <div>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/... or direct image link"
                    className="w-full px-4 py-3 rounded-sm bg-white border border-neutral-300 text-neutral-900 text-xs font-mono focus:outline-none focus:border-gold"
                  />
                  {imagePreview && (
                    <div className="mt-3 relative w-32 h-32 rounded-sm overflow-hidden border border-neutral-300">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-midnight hover:bg-gold hover:text-midnight text-white text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md"
              >
                {loading ? 'Publishing Lot to Catalog...' : 'Publish Auction Lot'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};
