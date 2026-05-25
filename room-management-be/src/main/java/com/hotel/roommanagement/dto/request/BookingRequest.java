package com.hotel.roommanagement.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class BookingRequest {

    @NotBlank(message = "Customer name is required")
    private String customerName;

    @NotBlank(message = "Phone number is required")
    private String customerPhone;

    private String customerEmail;
    private String idCardNumber;

    @NotNull @Min(1) @Max(20)
    private Integer guestCount;

    @NotNull(message = "Check-in date is required")
    @FutureOrPresent
    private LocalDate checkInDate;

    @NotNull(message = "Check-out date is required")
    private LocalDate checkOutDate;

    private Long roomId;
    private String notes;
}
