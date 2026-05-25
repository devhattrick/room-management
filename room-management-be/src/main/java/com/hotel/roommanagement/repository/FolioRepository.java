package com.hotel.roommanagement.repository;

import com.hotel.roommanagement.entity.Folio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FolioRepository extends JpaRepository<Folio, Long> {

    @Query("SELECT f FROM Folio f LEFT JOIN FETCH f.items LEFT JOIN FETCH f.payments WHERE f.booking.id = :bookingId")
    Optional<Folio> findByBookingIdWithDetails(@Param("bookingId") Long bookingId);

    @Query("SELECT f FROM Folio f LEFT JOIN FETCH f.items LEFT JOIN FETCH f.payments WHERE f.id = :id")
    Optional<Folio> findByIdWithDetails(@Param("id") Long id);
}
