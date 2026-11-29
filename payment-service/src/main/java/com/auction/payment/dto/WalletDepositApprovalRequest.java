package com.auction.payment.dto;

import jakarta.validation.constraints.Size;

public class WalletDepositApprovalRequest {

    @Size(max = 255, message = "Remarks must not exceed 255 characters")
    private String remarks;

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
