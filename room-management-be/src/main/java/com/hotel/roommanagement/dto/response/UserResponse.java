package com.hotel.roommanagement.dto.response;

import com.hotel.roommanagement.entity.User;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class UserResponse {
    private Long id;
    private String name;
    private String username;
    private String email;
    private User.UserRole role;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
