package com.hotel.roommanagement.dto.response;

import com.hotel.roommanagement.entity.Room;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class RoomResponse {
    private Long id;
    private String roomNumber;
    private Room.RoomType roomType;
    private BigDecimal pricePerNight;
    private BigDecimal weekendPrice;
    private Room.RoomStatus status;
    private Integer maxGuests;
    private Integer floor;
    private String description;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
