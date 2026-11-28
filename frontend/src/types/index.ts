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
  status: 'UPCOMING' | 'SCHEDULED' | 'ACTIVE' | 'CLOSED' | 'CANCELLED';
  startTime: string;
  endTime: string;
  winnerId?: number;
  winnerName?: string;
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
  transactionId?: string;
  auctionId?: number;
  buyerId?: number;
  sellerId?: number;
  amount: number;
  platformFee?: number;
  netSellerPayout?: number;
  status: string;
  type?: 'SETTLEMENT' | 'DEPOSIT' | 'WITHDRAWAL' | 'REFUND';
  remarks?: string;
  createdAt: string;
}

export interface Coupon {
  id: number;
  code: string;
  description?: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number | null;
  maxUses?: number | null;
  usedCount: number;
  active: boolean;
  expiresAt?: string | null;
  createdAt?: string;
}

export interface CouponApplication {
  valid: boolean;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  originalAmount: number;
  discountAmount: number;
  finalAmount: number;
  message: string;
}
