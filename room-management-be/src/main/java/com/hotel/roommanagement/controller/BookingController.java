package com.hotel.roommanagement.controller;

import com.hotel.roommanagement.dto.request.BookingRequest;
import com.hotel.roommanagement.dto.request.WalkInRequest;
import com.hotel.roommanagement.dto.response.BookingResponse;
import com.hotel.roommanagement.entity.Booking;
import com.hotel.roommanagement.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
@Tag(name = "Booking Management")
public class BookingController {

    private final BookingService bookingService;

    @GetMapping
    public ResponseEntity<Page<BookingResponse>> getAll(
        @RequestParam(required = false) Booking.BookingStatus status,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(bookingService.getAll(status, search, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getById(id));
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<BookingResponse> getByCode(@PathVariable String code) {
        return ResponseEntity.ok(bookingService.getByCode(code));
    }

    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BookingResponse> update(@PathVariable Long id, @Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(bookingService.update(id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<BookingResponse> updateStatus(
        @PathVariable Long id,
        @RequestBody Map<String, Booking.BookingStatus> body
    ) {
        return ResponseEntity.ok(bookingService.updateStatus(id, body.get("status")));
    }

    @PostMapping("/walk-in")
    @Operation(summary = "Walk-in check-in without prior booking")
    public ResponseEntity<BookingResponse> walkIn(@Valid @RequestBody WalkInRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.walkIn(request));
    }

    @PostMapping("/{id}/check-in")
    @Operation(summary = "Check-in a booking")
    public ResponseEntity<BookingResponse> checkIn(
        @PathVariable Long id,
        @RequestBody Map<String, Long> body
    ) {
        return ResponseEntity.ok(bookingService.checkIn(id, body.get("roomId")));
    }

    @PostMapping("/{id}/check-out")
    @Operation(summary = "Check-out a booking")
    public ResponseEntity<BookingResponse> checkOut(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.checkOut(id));
    }

    @GetMapping("/today-check-ins")
    public ResponseEntity<List<BookingResponse>> getTodayCheckIns() {
        return ResponseEntity.ok(bookingService.getTodayCheckIns());
    }

    @GetMapping("/today-check-outs")
    public ResponseEntity<List<BookingResponse>> getTodayCheckOuts() {
        return ResponseEntity.ok(bookingService.getTodayCheckOuts());
    }

    @GetMapping("/calendar")
    public ResponseEntity<List<BookingResponse>> getCalendarBookings(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end
    ) {
        return ResponseEntity.ok(bookingService.getCalendarBookings(start, end));
    }
}
