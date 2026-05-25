package com.hotel.roommanagement.repository;

import com.hotel.roommanagement.entity.Booking;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByBookingCode(String bookingCode);

    @Query(value = """
        SELECT b FROM Booking b LEFT JOIN FETCH b.room
        WHERE (:status IS NULL OR b.status = :status)
        AND (:search IS NULL OR (
            LOWER(b.customerName) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%'))
            OR LOWER(b.bookingCode) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%'))
            OR b.customerPhone LIKE CONCAT('%', CAST(:search AS String), '%')
        ))
        """,
        countQuery = """
        SELECT COUNT(b) FROM Booking b
        WHERE (:status IS NULL OR b.status = :status)
        AND (:search IS NULL OR (
            LOWER(b.customerName) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%'))
            OR LOWER(b.bookingCode) LIKE LOWER(CONCAT('%', CAST(:search AS String), '%'))
            OR b.customerPhone LIKE CONCAT('%', CAST(:search AS String), '%')
        ))
        """)
    Page<Booking> findAllWithFilter(
        @Param("status") Booking.BookingStatus status,
        @Param("search") String search,
        Pageable pageable
    );

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.room WHERE b.checkInDate = :date AND b.status = 'CONFIRMED'")
    List<Booking> findTodayCheckIns(@Param("date") LocalDate date);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.room WHERE b.checkOutDate = :date AND b.status = 'CHECKED_IN'")
    List<Booking> findTodayCheckOuts(@Param("date") LocalDate date);

    @Query("SELECT b FROM Booking b LEFT JOIN FETCH b.room WHERE b.status = :status")
    List<Booking> findByStatus(@Param("status") Booking.BookingStatus status);

    @Query("""
        SELECT b FROM Booking b LEFT JOIN FETCH b.room
        WHERE b.checkInDate <= :end AND b.checkOutDate >= :start
        AND b.status NOT IN ('CANCELLED', 'NO_SHOW')
        """)
    List<Booking> findCalendarBookings(@Param("start") LocalDate start, @Param("end") LocalDate end);

    @Query("SELECT SUM(b.totalAmount) FROM Booking b WHERE b.checkOutDate = :date AND b.status = 'CHECKED_OUT'")
    java.math.BigDecimal sumRevenueByDate(@Param("date") LocalDate date);

    @Query("SELECT SUM(b.totalAmount) FROM Booking b WHERE YEAR(b.checkOutDate) = :year AND MONTH(b.checkOutDate) = :month AND b.status = 'CHECKED_OUT'")
    java.math.BigDecimal sumRevenueByMonth(@Param("year") int year, @Param("month") int month);
}
