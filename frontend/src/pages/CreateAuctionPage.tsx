import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Upload, AlertCircle, CheckCircle, ArrowRight, ArrowLeft, Image as ImageIcon, X } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui';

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
    <main className="min-h-[calc(100vh-3.5rem)] bg-cherry text-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        
        {/* Navigation Link */}
        <div>
          <Link
            to="/auctions"
            className="inline-flex items-center gap-2 text-sm text-ivory/90 hover:text-ivory transition-colors font-medium"
          >
            <ArrowLeft className="w-4 h-4 text-ivory" aria-hidden="true" />
            Back to listings
          </Link>
        </div>

        {/* Card Container: #FCF6F5 box with black text */}
        <Card className="bg-ivory text-black border border-box-border rounded-lg p-8 shadow-md">
          
          <CardHeader className="border-b border-box-border text-black">
            <CardTitle className="text-black font-bold text-xl">Create Auction Listing</CardTitle>
            <CardDescription className="text-neutral-700">
              Publish an item with verified metadata and mandatory item photography.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6 text-black">

            {error && (
              <div className="p-3.5 rounded-md bg-red-100 border border-red-300 text-red-700 text-sm flex items-start gap-2.5 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="p-3.5 rounded-md bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm flex items-start gap-2.5 font-medium">
                <CheckCircle className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" aria-hidden="true" />
                <span>Listing created successfully. Navigating to auction page...</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 text-black">
              
              {/* Title */}
              <Input
                label="Item Title"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Cartier Tank Must Leather Watch"
              />

              {/* Description */}
              <div className="space-y-1.5 text-black">
                <label className="block text-xs font-semibold text-black">
                  Description <span className="text-cherry">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Include specifications, condition, provenance, and included certificates..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-box-border text-black text-sm placeholder:text-neutral-500 transition-colors focus:outline-none focus:border-cherry"
                />
              </div>

              {/* Mandatory Item Image Upload Feature */}
              <div className="p-5 rounded-lg bg-white border border-box-border space-y-4 text-black">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-black flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-cherry" aria-hidden="true" />
                      Item Photography <span className="text-cherry">*</span>
                    </span>
                    <span className="text-xs text-neutral-600 block mt-0.5 font-normal">
                      Clear item photograph is strictly required for verification.
                    </span>
                  </div>
                  
                  {/* Switch between file upload and URL */}
                  <div className="flex border border-box-border rounded-md text-xs overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setImageInputMode('upload')}
                      className={`px-3 py-1 font-semibold transition-colors ${
                        imageInputMode === 'upload' ? 'bg-cherry text-ivory' : 'text-black hover:bg-neutral-100 bg-white'
                      }`}
                    >
                      Upload File
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageInputMode('url')}
                      className={`px-3 py-1 font-semibold transition-colors ${
                        imageInputMode === 'url' ? 'bg-cherry text-ivory' : 'text-black hover:bg-neutral-100 bg-white'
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
                      <div className="relative border border-box-border rounded-lg overflow-hidden bg-ivory p-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img
                            src={imagePreview}
                            alt="Preview of item"
                            className="w-16 h-16 object-cover rounded-md border border-box-border"
                          />
                          <div className="text-xs">
                            <span className="font-bold text-black block">Image Attached</span>
                            <span className="text-neutral-700">Ready for publication</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={clearImage}
                          className="p-1.5 rounded-md border border-box-border text-black hover:bg-white transition-colors"
                          aria-label="Remove uploaded image"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <label className="border border-dashed border-box-border rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer hover:border-cherry transition-colors bg-ivory">
                        <Upload className="w-6 h-6 text-cherry mb-2" aria-hidden="true" />
                        <span className="text-sm font-semibold text-black">Click to upload item image</span>
                        <span className="text-xs text-neutral-600 mt-1">PNG, JPG, or WebP up to 5MB</span>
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
                    <Input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => {
                        setImageUrl(e.target.value);
                        setImagePreview(e.target.value);
                      }}
                      placeholder="https://example.com/item-photo.jpg"
                    />
                    {imagePreview && (
                      <div className="mt-3 flex items-center gap-3 p-2.5 rounded-lg border border-box-border bg-ivory">
                        <img
                          src={imagePreview}
                          alt="Preview from URL"
                          className="w-12 h-12 object-cover rounded-md border border-box-border"
                          onError={() => setImagePreview(null)}
                        />
                        <span className="text-xs text-neutral-800 font-medium">Preview verified from URL</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Category & Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-black">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-black">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-box-border text-black text-sm focus:outline-none focus:border-cherry font-medium"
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

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-black">Duration</label>
                  <select
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-box-border text-black text-sm focus:outline-none focus:border-cherry font-medium"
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
                <Input
                  label="Starting Price ($)"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="font-mono"
                />

                <Input
                  label="Minimum Bid Increment ($)"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={minIncrement}
                  onChange={(e) => setMinIncrement(e.target.value)}
                  className="font-mono"
                />
              </div>

              {/* Submit Button: #990011 button with #FCF6F5 text */}
              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  isLoading={loading}
                  className="w-full gap-2 text-ivory font-bold"
                >
                  Publish Auction Listing
                  <ArrowRight className="w-4 h-4 text-ivory" aria-hidden="true" />
                </Button>
              </div>

            </form>

          </CardContent>

        </Card>
      </div>
    </main>
  );
};
