package com.hotel.roommanagement.repository;

import com.hotel.roommanagement.entity.Room;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {

    Optional<Room> findByRoomNumber(String roomNumber);

    List<Room> findByIsActiveTrue();

    List<Room> findByStatusAndIsActiveTrue(Room.RoomStatus status);

    List<Room> findByRoomTypeAndIsActiveTrue(Room.RoomType roomType);

    List<Room> findByStatusAndRoomTypeAndIsActiveTrue(Room.RoomStatus status, Room.RoomType roomType);

    @Query("""
        SELECT r FROM Room r
        WHERE r.isActive = true
        AND r.id NOT IN (
            SELECT b.room.id FROM Booking b
            WHERE b.room IS NOT NULL
            AND b.status IN ('CONFIRMED', 'CHECKED_IN')
            AND b.checkInDate < :checkOut
            AND b.checkOutDate > :checkIn
        )
        """)
    List<Room> findAvailableRooms(@Param("checkIn") LocalDate checkIn, @Param("checkOut") LocalDate checkOut);

    @Query("""
        SELECT r FROM Room r
        WHERE r.isActive = true
        AND r.roomType = :roomType
        AND r.id NOT IN (
            SELECT b.room.id FROM Booking b
            WHERE b.room IS NOT NULL
            AND b.status IN ('CONFIRMED', 'CHECKED_IN')
            AND b.checkInDate < :checkOut
            AND b.checkOutDate > :checkIn
        )
        """)
    List<Room> findAvailableRoomsByType(
        @Param("checkIn") LocalDate checkIn,
        @Param("checkOut") LocalDate checkOut,
        @Param("roomType") Room.RoomType roomType
    );

    long countByStatus(Room.RoomStatus status);
    long countByIsActiveTrue();
}
