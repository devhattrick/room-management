package com.hotel.roommanagement.repository;

import com.hotel.roommanagement.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    List<Payment> findByFolioId(Long folioId);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE DATE(p.paidAt) = :date")
    BigDecimal sumByDate(@Param("date") LocalDate date);

    @Query("""
        SELECT p.paymentMethod, SUM(p.amount), COUNT(p)
        FROM Payment p
        WHERE YEAR(p.paidAt) = :year AND MONTH(p.paidAt) = :month
        GROUP BY p.paymentMethod
        """)
    List<Object[]> getPaymentBreakdownByMonth(@Param("year") int year, @Param("month") int month);
}
