export interface User {
  id: number;
  username: string;
  email: string;
  role: 'BUYER' | 'SELLER' | 'ADMIN';
  token?: string;
}

export interface AuctionItem {
  id: number;
  title: string;
  description: string;
  category: string;
  startingPrice: number;
  currentHighestBid?: number;
  currentPrice?: number;
  currentHighestBidderId?: number;
  currentHighestBidderName?: string;
  minIncrement?: number;
  minBidIncrement?: number;
  minimumIncrement?: number;
  sellerId: number;
  sellerName?: string;
  status: 'UPCOMING' | 'ACTIVE' | 'CLOSED' | 'CANCELLED';
  startTime: string;
  endTime: string;
  winnerId?: number;
  winningBidAmount?: number;
  imageUrl?: string;
  bidCount?: number;
}

export interface BidRecord {
  id: number;
  auctionId: number;
  bidderId: number;
  bidderName?: string;
  bidAmount: number;
  amount?: number;
  bidTime?: string;
  bidTimestamp?: string;
  acceptedAt?: string;
  status?: string;
}

export interface Wallet {
  userId: number;
  balance: number;
  frozenBalance?: number;
}

export interface PaymentTransaction {
  id: number;
  auctionId: number;
  buyerId: number;
  sellerId: number;
  amount: number;
  status: string;
  createdAt: string;
}
