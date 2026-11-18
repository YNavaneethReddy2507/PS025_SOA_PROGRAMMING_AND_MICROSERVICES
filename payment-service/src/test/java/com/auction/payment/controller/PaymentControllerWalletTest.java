package com.auction.payment.controller;

import com.auction.payment.dto.TransactionResponse;
import com.auction.payment.dto.WalletResponse;
import com.auction.payment.entity.PaymentStatus;
import com.auction.payment.entity.TransactionType;
import com.auction.payment.service.PaymentService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class PaymentControllerWalletTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PaymentService paymentService;

    @Test
    @DisplayName("POST /api/payments/wallet/init initializes user wallet")
    void testInitializeWallet() throws Exception {
        WalletResponse response = WalletResponse.builder()
                .id(1L)
                .userId(10L)
                .balance(BigDecimal.ZERO)
                .lockedBalance(BigDecimal.ZERO)
                .totalBalance(BigDecimal.ZERO)
                .updatedAt(LocalDateTime.now())
                .build();

        when(paymentService.initializeWallet(10L)).thenReturn(response);

        mockMvc.perform(post("/api/payments/wallet/init")
                        .header("X-User-Id", 10L))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.userId").value(10))
                .andExpect(jsonPath("$.balance").value(0));
    }

    @Test
    @DisplayName("GET /api/payments/transactions/me returns transaction history for authenticated user")
    void testGetMyTransactions() throws Exception {
        TransactionResponse tx = TransactionResponse.builder()
                .id(1L)
                .transactionId("tx-12345")
                .buyerId(10L)
                .amount(new BigDecimal("250.00"))
                .type(TransactionType.DEPOSIT)
                .status(PaymentStatus.COMPLETED)
                .createdAt(LocalDateTime.now())
                .build();

        when(paymentService.getTransactionsByUserId(10L)).thenReturn(List.of(tx));

        mockMvc.perform(get("/api/payments/transactions/me")
                        .header("X-User-Id", 10L))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].transactionId").value("tx-12345"))
                .andExpect(jsonPath("$[0].buyerId").value(10))
                .andExpect(jsonPath("$[0].amount").value(250.00));
    }
}
