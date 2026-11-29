import type { AuctionItem } from '../types';

export const FALLBACK_AUCTION_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%230D131F'/%3E%3Crect x='24' y='24' width='752' height='552' fill='none' stroke='%23C5A880' stroke-opacity='0.35' stroke-width='2'/%3E%3Ctext x='400' y='290' text-anchor='middle' fill='%23C5A880' font-family='Georgia, serif' font-size='28' letter-spacing='6'%3EBIDVELOCITY%3C/text%3E%3Ctext x='400' y='330' text-anchor='middle' fill='%23F7F4EE' fill-opacity='0.65' font-family='sans-serif' font-size='13' letter-spacing='3'%3ECURATED LOT ARCHIVE%3C/text%3E%3C/svg%3E";

export const formatINR = (amount: number | undefined | null, decimals = 0): string => {
  const val = typeof amount === 'number' && !Number.isNaN(amount) ? amount : 0;
  return `₹${val.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
};

export const formatBidDateTime = (raw?: string | null): string => {
  if (!raw) return '—';
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
};

export const toLocalISOString = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

export const formatCountdown = (endTime: string, nowMs: number = Date.now(), includeSeconds = true): string => {
  const total = Date.parse(endTime) - nowMs;
  if (Number.isNaN(total)) return '—';
  if (total <= 0) return 'Ended';
  const days = Math.floor(total / (1000 * 60 * 60 * 24));
  const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((total / 1000 / 60) % 60);
  const seconds = Math.floor((total / 1000) % 60);
  if (includeSeconds) {
    return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${days}d ${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m`;
};

export const getEffectiveAuctionPrice = (auction?: AuctionItem | null): number => {
  if (!auction) return 0;
  if (auction.currentHighestBid && auction.currentHighestBid > 0) return auction.currentHighestBid;
  if (auction.currentPrice && auction.currentPrice > 0) return auction.currentPrice;
  return auction.startingPrice ?? 0;
};

export const getEffectiveMinIncrement = (auction?: AuctionItem | null): number => {
  if (!auction) return 1;
  return auction.minIncrement ?? auction.minBidIncrement ?? auction.minimumIncrement ?? 1;
};

export const extractApiErrorMessage = (err: unknown, fallback = 'Request failed'): string => {
  const axErr = err as { response?: { data?: { message?: string } | string } };
  const data = axErr?.response?.data;
  if (typeof data === 'string' && data.trim()) return data;
  if (data && typeof data === 'object' && typeof data.message === 'string' && data.message.trim()) {
    return data.message;
  }
  return fallback;
};
