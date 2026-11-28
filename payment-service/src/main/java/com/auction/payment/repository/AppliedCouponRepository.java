package com.auction.payment.repository;

import com.auction.payment.entity.AppliedCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AppliedCouponRepository extends JpaRepository<AppliedCoupon, Long> {
    Optional<AppliedCoupon> findByAuctionIdAndBuyerId(Long auctionId, Long buyerId);
}
