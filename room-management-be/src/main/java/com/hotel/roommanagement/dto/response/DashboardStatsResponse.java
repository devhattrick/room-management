package com.hotel.roommanagement.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;

@Data
@Builder
public class DashboardStatsResponse {
    private double occupancyRate;
    private long totalRooms;
    private long occupiedRooms;
    private long vacantRooms;
    private long reservedRooms;
    private long dirtyRooms;
    private long maintenanceRooms;
    private BigDecimal todayRevenue;
    private BigDecimal monthRevenue;
    private long todayCheckIns;
    private long todayCheckOuts;
}
