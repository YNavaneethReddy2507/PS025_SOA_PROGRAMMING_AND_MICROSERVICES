import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Upload, AlertCircle, CheckCircle, ArrowRight, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';

export const CreateAuctionPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Luxury');
  const [startingPrice, setStartingPrice] = useState('100.00');
  const [minIncrement, setMinIncrement] = useState('5.00');
  const [durationMinutes, setDurationMinutes] = useState('60');
  
  // Mandatory Image Input state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [imageInputMode, setImageInputMode] = useState<'upload' | 'url'>('upload');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Handle local file selection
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
      setError("Please sign in to publish an auction listing.");
      return;
    }

    // Strict validation: Image is required
    const finalImage = imageInputMode === 'upload' ? imagePreview : imageUrl.trim();
    if (!finalImage) {
      setError("An item image is strictly required to create an auction listing.");
      return;
    }

    const start = new Date();
    const end = new Date(start.getTime() + parseInt(durationMinutes) * 60 * 1000);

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
      const msg = err.response?.data?.message || err.response?.data || "Failed to create auction listing";
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-16 px-6">
      <div className="max-w-2xl mx-auto">
        
        {/* Navigation Link */}
        <div className="mb-8">
          <Link
            to="/auctions"
            className="inline-flex items-center gap-2 text-sm text-muted hover:text-cherry transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to listings
          </Link>
        </div>

        {/* Card Container */}
        <div className="bg-surface border border-border rounded-md p-8 shadow-sm">
          
          <div className="mb-8 pb-6 border-b border-border">
            <h1 className="text-2xl font-bold text-foreground">Create Auction Listing</h1>
            <p className="text-sm text-muted mt-1">
              Publish an item with verified metadata and mandatory item photography.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-md bg-cherry-50 border border-cherry-100 text-cherry text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2.5">
              <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Listing created successfully. Navigating to auction page...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Item Title <span className="text-cherry">*</span>
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cartier Tank Must Leather Watch"
                className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Description <span className="text-cherry">*</span>
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include specifications, condition, provenance, and included certificates..."
                className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
              />
            </div>

            {/* Mandatory Item Image Upload Feature */}
            <div className="p-5 rounded-md bg-background border border-border space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-cherry" />
                    Item Image <span className="text-cherry">*</span>
                  </span>
                  <span className="text-xs text-muted block mt-0.5">
                    Clear project/item photography is required for clearance.
                  </span>
                </div>
                
                {/* Switch between file upload and URL */}
                <div className="flex border border-border rounded-md text-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setImageInputMode('upload')}
                    className={`px-3 py-1 font-medium transition-colors ${
                      imageInputMode === 'upload' ? 'bg-cherry text-ivory font-semibold' : 'text-muted hover:text-foreground bg-surface'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageInputMode('url')}
                    className={`px-3 py-1 font-medium transition-colors ${
                      imageInputMode === 'url' ? 'bg-cherry text-ivory font-semibold' : 'text-muted hover:text-foreground bg-surface'
                    }`}
                  >
                    Image URL
                  </button>
                </div>
              </div>

              {/* Mode 1: File Upload */}
              {imageInputMode === 'upload' ? (
                <div>
                  {imagePreview ? (
                    <div className="relative border border-border rounded-md overflow-hidden bg-surface p-2 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-16 h-16 object-cover rounded-md border border-border"
                        />
                        <div className="text-xs">
                          <span className="font-medium text-foreground block">Image Attached</span>
                          <span className="text-muted">Ready for publication</span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearImage}
                        className="p-1.5 rounded-md border border-border text-muted hover:text-cherry transition-colors"
                        title="Remove image"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border border-dashed border-border rounded-md p-6 flex flex-col items-center justify-center cursor-pointer hover:border-cherry transition-colors bg-surface">
                      <Upload className="w-6 h-6 text-cherry mb-2" />
                      <span className="text-sm font-medium text-foreground">Click to upload item image</span>
                      <span className="text-xs text-muted mt-1">PNG, JPG, or WebP up to 5MB</span>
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
                /* Mode 2: Direct URL */
                <div>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => {
                      setImageUrl(e.target.value);
                      setImagePreview(e.target.value);
                    }}
                    placeholder="https://example.com/item-photo.jpg"
                    className="w-full px-3.5 py-2.5 rounded-md bg-surface border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
                  />
                  {imagePreview && (
                    <div className="mt-3 flex items-center gap-3 p-2 rounded-md border border-border bg-surface">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-12 h-12 object-cover rounded-md border border-border"
                        onError={() => setImagePreview(null)}
                      />
                      <span className="text-xs text-muted">Preview loaded from URL</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Category & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
                >
                  <option value="Luxury">Luxury & Jewelry</option>
                  <option value="Watches">Timepieces</option>
                  <option value="Fashion">Haute Couture</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Vehicles">Automotive</option>
                  <option value="Art">Art & Antiques</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Duration</label>
                <select
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry"
                >
                  <option value="15">15 Minutes (Fast Test)</option>
                  <option value="60">1 Hour</option>
                  <option value="1440">24 Hours</option>
                  <option value="4320">3 Days</option>
                  <option value="10080">7 Days</option>
                </select>
              </div>
            </div>

            {/* Starting Price & Minimum Increment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Starting Price ($) <span className="text-cherry">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry font-mono"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground block mb-2">
                  Minimum Bid Increment ($) <span className="text-cherry">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md bg-background border border-border text-foreground text-sm focus:outline-none focus:border-cherry font-mono"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="pt-4 border-t border-border">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-md bg-cherry text-ivory font-medium text-sm hover:bg-cherry-hover disabled:opacity-50 transition-colors flex items-center justify-center gap-2 shadow-sm"
              >
                {loading ? 'Publishing Listing...' : 'Publish Auction Listing'}
                <ArrowRight className="w-4 h-4 text-ivory" />
              </button>
            </div>

          </form>

        </div>
      </div>
    </div>
  );
};
