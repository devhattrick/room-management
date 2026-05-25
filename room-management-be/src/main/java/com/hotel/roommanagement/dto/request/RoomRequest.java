package com.hotel.roommanagement.dto.request;

import com.hotel.roommanagement.entity.Room;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class RoomRequest {

    @NotBlank(message = "Room number is required")
    @Size(max = 20)
    private String roomNumber;

    @NotNull(message = "Room type is required")
    private Room.RoomType roomType;

    @NotNull(message = "Price per night is required")
    @DecimalMin(value = "0.01")
    private BigDecimal pricePerNight;

    @DecimalMin(value = "0.01")
    private BigDecimal weekendPrice;

    @NotNull
    @Min(1) @Max(10)
    private Integer maxGuests;

    @Min(1) @Max(99)
    private Integer floor;

    private String description;
}
