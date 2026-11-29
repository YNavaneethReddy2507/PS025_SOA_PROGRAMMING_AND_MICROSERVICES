import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { toLocalISOString, formatBidDateTime } from '../utils/format';
import { Upload, AlertCircle, CheckCircle, ArrowLeft, Image as ImageIcon, X, Clock } from 'lucide-react';

export const CreateAuctionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Watches');
  const [startingPrice, setStartingPrice] = useState('5000.00');
  const [minIncrement, setMinIncrement] = useState('100.00');

  // Time precision & predefined durations (in minutes) or custom exact end time
  const [timingMode, setTimingMode] = useState<'preset' | 'custom'>('preset');
  const [durationMinutes, setDurationMinutes] = useState('60');
  const [customEndTime, setCustomEndTime] = useState<string>(() => {
    const d = new Date(Date.now() + 60 * 60 * 1000);
    return toLocalISOString(d).slice(0, 16);
  });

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

    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      setError('Please select a PNG, JPG, or WebP image file (SVG files are blocked for security).');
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

  const computeStartAndEnd = (): { start: Date; end: Date } => {
    const start = new Date();
    if (timingMode === 'custom' && customEndTime) {
      return { start, end: new Date(customEndTime) };
    }
    const mins = Math.max(1, parseInt(durationMinutes, 10) || 60);
    return { start, end: new Date(start.getTime() + mins * 60 * 1000) };
  };

  const { start: previewStart, end: previewEnd } = computeStartAndEnd();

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

    const { start, end } = computeStartAndEnd();
    if (Number.isNaN(end.getTime()) || end.getTime() <= start.getTime()) {
      setError("Closing time must be strictly in the future.");
      return;
    }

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
        startTime: toLocalISOString(start),
        endTime: toLocalISOString(end),
        imageUrl: finalImage,
      });

      setSuccess(true);
      setTimeout(() => {
        navigate(`/auctions/${res.data.id}`);
      }, 1000);
    } catch (err: any) {
      const msg = err.response?.data?.message || err.response?.data || "Failed to create auction lot";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream text-black py-12 sm:py-16 px-4 sm:px-8">
      <div className="max-w-3xl mx-auto space-y-8">

        <div>
          <Link
            to="/auctions"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-white border border-cream-border text-xs uppercase tracking-wider font-bold text-black hover:bg-gold transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4 text-black" /> Back to Catalog
          </Link>
        </div>

        <div className="bg-white border border-cream-border rounded-sm p-8 sm:p-10 shadow-sm space-y-8">

          <div className="border-b border-cream-border pb-6">
            <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-gold-dark block mb-1">
              Consignment Desk
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-black">
              List an Item for Auction
            </h1>
            <p className="text-xs text-neutral-700 mt-2 font-sans">
              Consign luxury lots with verified provenance, INR pricing, precise closing schedule, and mandatory item photography.
            </p>
          </div>

          {error && (
            <div className="p-4 rounded-sm bg-red-50 border border-red-300 text-red-800 text-xs flex items-center gap-2.5 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-4 rounded-sm bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs flex items-center gap-2.5 font-semibold">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>Lot created successfully! Redirecting to live auction page...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-black">
                Item Title <span className="text-gold-dark">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Royal Oak Offshore Chronograph 42mm"
                className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            {/* Category & Schedule Mode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-black">
                  Category <span className="text-gold-dark">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-xs uppercase tracking-wider font-semibold focus:outline-none focus:border-gold"
                >
                  <option value="Watches">Watches</option>
                  <option value="Automotive">Automotive</option>
                  <option value="Design">Design</option>
                  <option value="Art & Collectibles">Art &amp; Collectibles</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="block text-xs uppercase tracking-wider font-bold text-black">
                    End Schedule <span className="text-gold-dark">*</span>
                  </label>
                  <div className="flex border border-cream-border rounded-sm text-[10px] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setTimingMode('preset')}
                      className={`px-2 py-0.5 font-bold uppercase ${
                        timingMode === 'preset' ? 'bg-gold text-black' : 'bg-white text-black'
                      }`}
                    >
                      Predefined
                    </button>
                    <button
                      type="button"
                      onClick={() => setTimingMode('custom')}
                      className={`px-2 py-0.5 font-bold uppercase ${
                        timingMode === 'custom' ? 'bg-gold text-black' : 'bg-white text-black'
                      }`}
                    >
                      Exact Time
                    </button>
                  </div>
                </div>

                {timingMode === 'preset' ? (
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-xs font-mono font-bold focus:outline-none focus:border-gold"
                  >
                    <option value="5">5 Minutes (Rapid Sale)</option>
                    <option value="15">15 Minutes</option>
                    <option value="30">30 Minutes</option>
                    <option value="60">1 Hour (Default)</option>
                    <option value="360">6 Hours</option>
                    <option value="720">12 Hours</option>
                    <option value="1440">24 Hours (1 Day)</option>
                    <option value="2880">48 Hours (2 Days)</option>
                    <option value="4320">72 Hours (3 Days)</option>
                    <option value="10080">7 Days (1 Week)</option>
                  </select>
                ) : (
                  <input
                    type="datetime-local"
                    value={customEndTime}
                    onChange={(e) => setCustomEndTime(e.target.value)}
                    required
                    className="w-full px-4 py-2.5 rounded-sm bg-cream border border-neutral-300 text-black text-xs font-mono font-bold focus:outline-none focus:border-gold"
                  />
                )}
              </div>
            </div>

            {/* Precision Preview Banner */}
            <div className="px-4 py-3 rounded-sm bg-cream border border-cream-border flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="inline-flex items-center gap-1.5 text-black font-bold">
                <Clock className="w-3.5 h-3.5 text-gold-dark" />
                Starts Now (IST): {formatBidDateTime(toLocalISOString(previewStart))}
              </span>
              <span className="text-black font-bold">
                Exact End: {formatBidDateTime(toLocalISOString(previewEnd))}
              </span>
            </div>

            {/* Starting Price & Minimum Increment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-black">
                  Starting Price (₹) <span className="text-gold-dark">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold text-sm focus:outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider font-bold text-black">
                  Min Bid Increment (₹) <span className="text-gold-dark">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black font-mono font-bold text-sm focus:outline-none focus:border-gold"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs uppercase tracking-wider font-bold text-black">
                Lot Provenance &amp; Description <span className="text-gold-dark">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include specifications, provenance, condition grade, serial reference, and included paperwork..."
                className="w-full px-4 py-3 rounded-sm bg-cream border border-neutral-300 text-black text-sm focus:outline-none focus:border-gold transition-colors"
              />
            </div>

            {/* Mandatory Item Image Upload Feature */}
            <div className="p-6 rounded-sm bg-cream border border-cream-border space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs uppercase tracking-wider font-bold text-black flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-gold-dark" />
                    Item Photography <span className="text-gold-dark">*</span>
                  </span>
                  <span className="text-xs text-neutral-700 block mt-0.5">
                    High-resolution imagery is mandatory for catalogue publication.
                  </span>
                </div>

                <div className="flex border border-cream-border rounded-sm text-xs overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setImageInputMode('upload');
                      clearImage();
                    }}
                    className={`px-3 py-1.5 font-bold transition-colors ${
                      imageInputMode === 'upload' ? 'bg-gold text-black border-r border-gold-dark' : 'text-black bg-white hover:bg-cream'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImageInputMode('url');
                      clearImage();
                    }}
                    className={`px-3 py-1.5 font-bold transition-colors ${
                      imageInputMode === 'url' ? 'bg-gold text-black' : 'text-black bg-white hover:bg-cream'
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
                          <span className="font-bold text-black block">Photograph Attached</span>
                          <span className="text-neutral-700">Ready for auction verification</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearImage}
                        className="p-2 rounded-sm border border-neutral-300 text-black hover:text-red-600 transition-colors"
                        aria-label="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-neutral-400 rounded-sm p-8 flex flex-col items-center justify-center cursor-pointer hover:border-gold transition-colors bg-white focus-within:ring-2 focus-within:ring-gold">
                      <Upload className="w-6 h-6 text-gold-dark mb-2" />
                      <span className="text-xs uppercase tracking-wider font-bold text-black">Click to upload item image</span>
                      <span className="text-[11px] text-neutral-600 mt-1">PNG, JPG, or WebP up to 5MB</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageFileChange}
                        className="sr-only"
                      />
                    </label>
                  )}
                </div>
              ) : (
                <div>
                  <label htmlFor="auction-image-url" className="sr-only">Item Image URL</label>
                  <input
                    id="auction-image-url"
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/... or direct image link"
                    className="w-full px-4 py-3 rounded-sm bg-white border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-gold"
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
                className="w-full py-4 bg-gold hover:bg-gold-hover text-black border border-gold-dark text-xs uppercase tracking-[0.2em] font-bold rounded-sm transition-all shadow-md"
              >
                {loading ? 'Publishing Lot to Catalog...' : 'Publish Auction Lot'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
