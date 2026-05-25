package com.hotel.roommanagement.dto.request;

import com.hotel.roommanagement.entity.Payment;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentRequest {

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    @NotNull
    private Payment.PaymentMethod paymentMethod;

    private String referenceNumber;
    private String notes;
}
