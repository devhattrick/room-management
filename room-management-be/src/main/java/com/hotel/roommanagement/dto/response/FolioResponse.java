package com.hotel.roommanagement.dto.response;

import com.hotel.roommanagement.entity.Folio;
import com.hotel.roommanagement.entity.FolioItem;
import com.hotel.roommanagement.entity.Payment;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class FolioResponse {
    private Long id;
    private Long bookingId;
    private Folio.FolioStatus status;
    private BigDecimal totalAmount;
    private List<FolioItemDto> items;
    private List<PaymentDto> payments;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    public static class FolioItemDto {
        private Long id;
        private FolioItem.ItemType type;
        private String description;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal amount;
        private LocalDateTime createdAt;
    }

    @Data
    public static class PaymentDto {
        private Long id;
        private BigDecimal amount;
        private Payment.PaymentMethod paymentMethod;
        private String referenceNumber;
        private String notes;
        private LocalDateTime paidAt;
    }
}
