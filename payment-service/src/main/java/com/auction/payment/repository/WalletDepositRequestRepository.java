package com.auction.payment.repository;

import com.auction.payment.entity.DepositRequestStatus;
import com.auction.payment.entity.WalletDepositRequestEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface WalletDepositRequestRepository extends JpaRepository<WalletDepositRequestEntity, Long> {

    List<WalletDepositRequestEntity> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<WalletDepositRequestEntity> findByStatusOrderByCreatedAtDesc(DepositRequestStatus status);

    List<WalletDepositRequestEntity> findAllByOrderByCreatedAtDesc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM WalletDepositRequestEntity r WHERE r.id = :id")
    Optional<WalletDepositRequestEntity> findByIdForUpdate(@Param("id") Long id);
}
