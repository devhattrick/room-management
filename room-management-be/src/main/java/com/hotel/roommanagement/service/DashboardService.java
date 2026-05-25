package com.hotel.roommanagement.service;

import com.hotel.roommanagement.dto.response.DashboardStatsResponse;
import com.hotel.roommanagement.entity.Booking;
import com.hotel.roommanagement.entity.Payment;
import com.hotel.roommanagement.entity.Room;
import com.hotel.roommanagement.repository.BookingRepository;
import com.hotel.roommanagement.repository.PaymentRepository;
import com.hotel.roommanagement.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public DashboardStatsResponse getStats() {
        long total = roomRepository.countByIsActiveTrue();
        long occupied = roomRepository.countByStatus(Room.RoomStatus.OCCUPIED);
        long vacant = roomRepository.countByStatus(Room.RoomStatus.VACANT);
        long reserved = roomRepository.countByStatus(Room.RoomStatus.RESERVED);
        long dirty = roomRepository.countByStatus(Room.RoomStatus.DIRTY);
        long maintenance = roomRepository.countByStatus(Room.RoomStatus.MAINTENANCE);

        double occupancyRate = total > 0 ? (double) occupied / total * 100 : 0;
        occupancyRate = Math.round(occupancyRate * 10.0) / 10.0;

        LocalDate today = LocalDate.now();
        BigDecimal todayRevenue = Optional.ofNullable(paymentRepository.sumByDate(today)).orElse(BigDecimal.ZERO);
        BigDecimal monthRevenue = Optional.ofNullable(
            bookingRepository.sumRevenueByMonth(today.getYear(), today.getMonthValue())
        ).orElse(BigDecimal.ZERO);

        long todayCheckIns = bookingRepository.findTodayCheckIns(today).size();
        long todayCheckOuts = bookingRepository.findTodayCheckOuts(today).size();

        return DashboardStatsResponse.builder()
            .occupancyRate(occupancyRate)
            .totalRooms(total)
            .occupiedRooms(occupied)
            .vacantRooms(vacant)
            .reservedRooms(reserved)
            .dirtyRooms(dirty)
            .maintenanceRooms(maintenance)
            .todayRevenue(todayRevenue)
            .monthRevenue(monthRevenue)
            .todayCheckIns(todayCheckIns)
            .todayCheckOuts(todayCheckOuts)
            .build();
    }

    public List<Map<String, Object>> getRevenueData(int days) {
        List<Map<String, Object>> result = new ArrayList<>();
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusDays(days - 1);
        LocalDate date = start;
        while (!date.isAfter(end)) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("date", date.toString());
            BigDecimal revenue = Optional.ofNullable(paymentRepository.sumByDate(date)).orElse(BigDecimal.ZERO);
            entry.put("revenue", revenue);
            entry.put("bookings", bookingRepository.findCalendarBookings(date, date.plusDays(1)).size());
            result.add(entry);
            date = date.plusDays(1);
        }
        return result;
    }

    public List<Map<String, Object>> getPaymentBreakdown(String month) {
        LocalDate ref = month != null ? LocalDate.parse(month + "-01") : LocalDate.now();
        List<Object[]> raw = paymentRepository.getPaymentBreakdownByMonth(ref.getYear(), ref.getMonthValue());
        return raw.stream().map(row -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("method", row[0].toString());
            m.put("amount", row[1]);
            m.put("count", row[2]);
            return m;
        }).toList();
    }
}
