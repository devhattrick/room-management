package com.hotel.roommanagement.controller;

import com.hotel.roommanagement.dto.request.RoomRequest;
import com.hotel.roommanagement.dto.response.RoomResponse;
import com.hotel.roommanagement.entity.Room;
import com.hotel.roommanagement.service.RoomService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rooms")
@RequiredArgsConstructor
@Tag(name = "Room Management")
public class RoomController {

    private final RoomService roomService;

    @GetMapping
    @Operation(summary = "Get all rooms with optional filters")
    public ResponseEntity<List<RoomResponse>> getAll(
        @RequestParam(required = false) Room.RoomStatus status,
        @RequestParam(required = false) Room.RoomType type,
        @RequestParam(required = false) Boolean isActive
    ) {
        return ResponseEntity.ok(roomService.getAll(status, type, isActive));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RoomResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.getById(id));
    }

    @PostMapping
    public ResponseEntity<RoomResponse> create(@Valid @RequestBody RoomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(roomService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RoomResponse> update(@PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(roomService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<RoomResponse> updateStatus(
        @PathVariable Long id,
        @RequestBody Map<String, Room.RoomStatus> body
    ) {
        return ResponseEntity.ok(roomService.updateStatus(id, body.get("status")));
    }

    @PatchMapping("/{id}/toggle-active")
    public ResponseEntity<RoomResponse> toggleActive(@PathVariable Long id) {
        return ResponseEntity.ok(roomService.toggleActive(id));
    }

    @GetMapping("/available")
    @Operation(summary = "Get available rooms for a date range")
    public ResponseEntity<List<RoomResponse>> getAvailable(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkIn,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate checkOut,
        @RequestParam(required = false) Room.RoomType type
    ) {
        return ResponseEntity.ok(roomService.getAvailable(checkIn, checkOut, type));
    }
}
