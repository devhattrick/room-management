package com.hotel.roommanagement.service;

import com.hotel.roommanagement.dto.request.UserRequest;
import com.hotel.roommanagement.dto.response.UserResponse;
import com.hotel.roommanagement.entity.User;
import com.hotel.roommanagement.exception.BusinessException;
import com.hotel.roommanagement.exception.ResourceNotFoundException;
import com.hotel.roommanagement.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UserResponse> getAll(User.UserRole role, Boolean isActive) {
        List<User> users;
        if (role != null) {
            users = userRepository.findByRole(role);
        } else if (Boolean.TRUE.equals(isActive)) {
            users = userRepository.findByIsActiveTrue();
        } else {
            users = userRepository.findAll();
        }
        return users.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public UserResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public UserResponse create(UserRequest req) {
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new BusinessException("Username already exists: " + req.getUsername());
        }
        if (req.getPassword() == null || req.getPassword().isBlank()) {
            throw new BusinessException("Password is required");
        }
        User user = User.builder()
            .name(req.getName())
            .username(req.getUsername())
            .password(passwordEncoder.encode(req.getPassword()))
            .email(req.getEmail())
            .role(req.getRole())
            .isActive(true)
            .build();
        return toResponse(userRepository.save(user));
    }

    public UserResponse update(Long id, UserRequest req) {
        User user = findById(id);
        user.setName(req.getName());
        user.setEmail(req.getEmail());
        user.setRole(req.getRole());
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        return toResponse(userRepository.save(user));
    }

    public UserResponse toggleActive(Long id) {
        User user = findById(id);
        user.setIsActive(!user.getIsActive());
        return toResponse(userRepository.save(user));
    }

    private User findById(Long id) {
        return userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("User", id));
    }

    private UserResponse toResponse(User user) {
        UserResponse res = new UserResponse();
        res.setId(user.getId());
        res.setName(user.getName());
        res.setUsername(user.getUsername());
        res.setEmail(user.getEmail());
        res.setRole(user.getRole());
        res.setIsActive(user.getIsActive());
        res.setCreatedAt(user.getCreatedAt());
        return res;
    }
}
