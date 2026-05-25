package com.hotel.roommanagement.service;

import com.hotel.roommanagement.dto.request.RoomRequest;
import com.hotel.roommanagement.dto.response.RoomResponse;
import com.hotel.roommanagement.entity.Room;
import com.hotel.roommanagement.exception.BusinessException;
import com.hotel.roommanagement.exception.ResourceNotFoundException;
import com.hotel.roommanagement.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class RoomService {

    private final RoomRepository roomRepository;

    @Transactional(readOnly = true)
    public List<RoomResponse> getAll(Room.RoomStatus status, Room.RoomType type, Boolean isActive) {
        List<Room> rooms;
        if (status != null && type != null) {
            rooms = roomRepository.findByStatusAndRoomTypeAndIsActiveTrue(status, type);
        } else if (status != null) {
            rooms = roomRepository.findByStatusAndIsActiveTrue(status);
        } else if (type != null) {
            rooms = roomRepository.findByRoomTypeAndIsActiveTrue(type);
        } else if (Boolean.TRUE.equals(isActive)) {
            rooms = roomRepository.findByIsActiveTrue();
        } else {
            rooms = roomRepository.findAll();
        }
        return rooms.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RoomResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public RoomResponse create(RoomRequest req) {
        if (roomRepository.findByRoomNumber(req.getRoomNumber()).isPresent()) {
            throw new BusinessException("Room number already exists: " + req.getRoomNumber());
        }
        Room room = Room.builder()
            .roomNumber(req.getRoomNumber())
            .roomType(req.getRoomType())
            .pricePerNight(req.getPricePerNight())
            .weekendPrice(req.getWeekendPrice())
            .maxGuests(req.getMaxGuests())
            .floor(req.getFloor())
            .description(req.getDescription())
            .status(Room.RoomStatus.VACANT)
            .isActive(true)
            .build();
        return toResponse(roomRepository.save(room));
    }

    public RoomResponse update(Long id, RoomRequest req) {
        Room room = findById(id);
        if (!room.getRoomNumber().equals(req.getRoomNumber()) &&
            roomRepository.findByRoomNumber(req.getRoomNumber()).isPresent()) {
            throw new BusinessException("Room number already exists: " + req.getRoomNumber());
        }
        room.setRoomNumber(req.getRoomNumber());
        room.setRoomType(req.getRoomType());
        room.setPricePerNight(req.getPricePerNight());
        room.setWeekendPrice(req.getWeekendPrice());
        room.setMaxGuests(req.getMaxGuests());
        room.setFloor(req.getFloor());
        room.setDescription(req.getDescription());
        return toResponse(roomRepository.save(room));
    }

    public RoomResponse updateStatus(Long id, Room.RoomStatus status) {
        Room room = findById(id);
        room.setStatus(status);
        return toResponse(roomRepository.save(room));
    }

    public RoomResponse toggleActive(Long id) {
        Room room = findById(id);
        room.setIsActive(!room.getIsActive());
        return toResponse(roomRepository.save(room));
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> getAvailable(LocalDate checkIn, LocalDate checkOut, Room.RoomType type) {
        if (checkIn.isAfter(checkOut) || checkIn.equals(checkOut)) {
            throw new BusinessException("Check-out date must be after check-in date");
        }
        List<Room> rooms = type != null
            ? roomRepository.findAvailableRoomsByType(checkIn, checkOut, type)
            : roomRepository.findAvailableRooms(checkIn, checkOut);
        return rooms.stream().map(this::toResponse).toList();
    }

    public Room findById(Long id) {
        return roomRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Room", id));
    }

    private RoomResponse toResponse(Room room) {
        RoomResponse res = new RoomResponse();
        res.setId(room.getId());
        res.setRoomNumber(room.getRoomNumber());
        res.setRoomType(room.getRoomType());
        res.setPricePerNight(room.getPricePerNight());
        res.setWeekendPrice(room.getWeekendPrice());
        res.setStatus(room.getStatus());
        res.setMaxGuests(room.getMaxGuests());
        res.setFloor(room.getFloor());
        res.setDescription(room.getDescription());
        res.setIsActive(room.getIsActive());
        res.setCreatedAt(room.getCreatedAt());
        res.setUpdatedAt(room.getUpdatedAt());
        return res;
    }
}
