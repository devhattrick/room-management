package com.hotel.roommanagement.dto.request;

import com.hotel.roommanagement.entity.FolioItem;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class FolioItemRequest {

    @NotNull
    private FolioItem.ItemType type;

    @NotBlank
    private String description;

    @NotNull @Min(1)
    private Integer quantity;

    @NotNull @DecimalMin("0.01")
    private BigDecimal unitPrice;
}
