package com.hotel.roommanagement.dto.response;

import com.hotel.roommanagement.entity.Booking;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class BookingResponse {
    private Long id;
    private String bookingCode;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String idCardNumber;
    private Integer guestCount;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private Long roomId;
    private RoomResponse room;
    private Booking.BookingStatus status;
    private BigDecimal totalAmount;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
