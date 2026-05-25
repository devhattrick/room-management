package com.hotel.roommanagement.controller;

import com.hotel.roommanagement.dto.response.DashboardStatsResponse;
import com.hotel.roommanagement.service.DashboardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/stats")
    public ResponseEntity<DashboardStatsResponse> getStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/revenue")
    public ResponseEntity<List<Map<String, Object>>> getRevenueData(
        @RequestParam(defaultValue = "30") int days
    ) {
        return ResponseEntity.ok(dashboardService.getRevenueData(days));
    }

    @GetMapping("/payment-breakdown")
    public ResponseEntity<List<Map<String, Object>>> getPaymentBreakdown(
        @RequestParam(required = false) String month
    ) {
        return ResponseEntity.ok(dashboardService.getPaymentBreakdown(month));
    }
}
