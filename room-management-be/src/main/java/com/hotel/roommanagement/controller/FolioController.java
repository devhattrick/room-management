package com.hotel.roommanagement.controller;

import com.hotel.roommanagement.dto.request.FolioItemRequest;
import com.hotel.roommanagement.dto.request.PaymentRequest;
import com.hotel.roommanagement.dto.response.FolioResponse;
import com.hotel.roommanagement.service.FolioService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/folios")
@RequiredArgsConstructor
@Tag(name = "Folio Management")
public class FolioController {

    private final FolioService folioService;

    @GetMapping("/{id}")
    public ResponseEntity<FolioResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(folioService.getById(id));
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<FolioResponse> getByBookingId(@PathVariable Long bookingId) {
        return ResponseEntity.ok(folioService.getByBookingId(bookingId));
    }

    @PostMapping("/{id}/items")
    public ResponseEntity<FolioResponse> addItem(
        @PathVariable Long id,
        @Valid @RequestBody FolioItemRequest request
    ) {
        return ResponseEntity.ok(folioService.addItem(id, request));
    }

    @DeleteMapping("/{id}/items/{itemId}")
    public ResponseEntity<FolioResponse> removeItem(@PathVariable Long id, @PathVariable Long itemId) {
        return ResponseEntity.ok(folioService.removeItem(id, itemId));
    }

    @PostMapping("/{id}/payments")
    public ResponseEntity<FolioResponse> addPayment(
        @PathVariable Long id,
        @Valid @RequestBody PaymentRequest request
    ) {
        return ResponseEntity.ok(folioService.addPayment(id, request));
    }

    @PatchMapping("/{id}/close")
    public ResponseEntity<FolioResponse> close(@PathVariable Long id) {
        return ResponseEntity.ok(folioService.close(id));
    }

    @GetMapping("/{id}/receipt")
    public ResponseEntity<byte[]> generateReceipt(@PathVariable Long id) {
        // Placeholder - integrate with PDF library
        return ResponseEntity.ok(new byte[0]);
    }
}
