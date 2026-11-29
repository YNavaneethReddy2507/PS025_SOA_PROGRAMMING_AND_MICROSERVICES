package com.auction.payment.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class WalletDepositRequest {

    @NotNull(message = "Deposit amount cannot be null")
    @DecimalMin(value = "0.01", message = "Deposit amount must be at least ₹0.01")
    @DecimalMax(value = "10000000.00", message = "Deposit amount cannot exceed ₹1,00,00,000")
    @Digits(integer = 15, fraction = 4, message = "Invalid deposit amount precision")
    private BigDecimal amount;

    @Size(max = 120, message = "Payment reference must not exceed 120 characters")
    private String paymentReference;

    @Size(max = 255, message = "Note must not exceed 255 characters")
    private String note;

    public WalletDepositRequest() {
    }

    public WalletDepositRequest(BigDecimal amount) {
        this.amount = amount;
    }

    public static WalletDepositRequestBuilder builder() {
        return new WalletDepositRequestBuilder();
    }

    public BigDecimal getAmount() {
        return amount;
    }

    public void setAmount(BigDecimal amount) {
        this.amount = amount;
    }

    public String getPaymentReference() {
        return paymentReference;
    }

    public void setPaymentReference(String paymentReference) {
        this.paymentReference = paymentReference;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public static class WalletDepositRequestBuilder {
        private BigDecimal amount;
        private String paymentReference;
        private String note;

        public WalletDepositRequestBuilder amount(BigDecimal amount) {
            this.amount = amount;
            return this;
        }

        public WalletDepositRequestBuilder paymentReference(String paymentReference) {
            this.paymentReference = paymentReference;
            return this;
        }

        public WalletDepositRequestBuilder note(String note) {
            this.note = note;
            return this;
        }

        public WalletDepositRequest build() {
            WalletDepositRequest req = new WalletDepositRequest(amount);
            req.setPaymentReference(paymentReference);
            req.setNote(note);
            return req;
        }
    }
}
