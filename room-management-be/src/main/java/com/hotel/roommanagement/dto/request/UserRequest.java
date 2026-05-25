package com.hotel.roommanagement.dto.request;

import com.hotel.roommanagement.entity.User;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class UserRequest {

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Size(min = 3, max = 50)
    private String username;

    private String email;

    private String password;

    @NotNull
    private User.UserRole role;
}
