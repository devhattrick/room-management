package com.hotel.roommanagement.service;

import com.hotel.roommanagement.dto.request.BookingRequest;
import com.hotel.roommanagement.dto.request.WalkInRequest;
import com.hotel.roommanagement.dto.response.BookingResponse;
import com.hotel.roommanagement.dto.response.RoomResponse;
import com.hotel.roommanagement.entity.Booking;
import com.hotel.roommanagement.entity.Folio;
import com.hotel.roommanagement.entity.FolioItem;
import com.hotel.roommanagement.entity.Room;
import com.hotel.roommanagement.exception.BusinessException;
import com.hotel.roommanagement.exception.ResourceNotFoundException;
import com.hotel.roommanagement.repository.BookingRepository;
import com.hotel.roommanagement.repository.FolioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final FolioRepository folioRepository;
    private final RoomService roomService;

    private static final AtomicLong SEQ = new AtomicLong(1000);

    @Transactional(readOnly = true)
    public Page<BookingResponse> getAll(Booking.BookingStatus status, String search, int page, int size) {
        var pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return bookingRepository.findAllWithFilter(status, search, pageable)
            .map(this::toResponse);
    }

    @Transactional(readOnly = true)
    public BookingResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional(readOnly = true)
    public BookingResponse getByCode(String code) {
        return toResponse(bookingRepository.findByBookingCode(code)
            .orElseThrow(() -> new ResourceNotFoundException("Booking not found: " + code)));
    }

    public BookingResponse create(BookingRequest req) {
        if (!req.getCheckOutDate().isAfter(req.getCheckInDate())) {
            throw new BusinessException("Check-out must be after check-in");
        }

        Room room = null;
        if (req.getRoomId() != null) {
            room = roomService.findById(req.getRoomId());
            List<Room> available = roomService.getAvailable(req.getCheckInDate(), req.getCheckOutDate(), null)
                .stream().map(r -> roomService.findById(r.getId())).toList();
            if (available.stream().noneMatch(r -> r.getId().equals(req.getRoomId()))) {
                throw new BusinessException("Room is not available for selected dates");
            }
        }

        String code = "BK" + LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd")) +
            String.format("%04d", SEQ.incrementAndGet() % 10000);

        BigDecimal totalAmount = room != null
            ? calcTotalAmount(room, req.getCheckInDate(), req.getCheckOutDate())
            : BigDecimal.ZERO;

        Booking booking = Booking.builder()
            .bookingCode(code)
            .customerName(req.getCustomerName())
            .customerPhone(req.getCustomerPhone())
            .customerEmail(req.getCustomerEmail())
            .idCardNumber(req.getIdCardNumber())
            .guestCount(req.getGuestCount())
            .checkInDate(req.getCheckInDate())
            .checkOutDate(req.getCheckOutDate())
            .room(room)
            .status(Booking.BookingStatus.CONFIRMED)
            .totalAmount(totalAmount)
            .notes(req.getNotes())
            .build();

        if (room != null) {
            room.setStatus(Room.RoomStatus.RESERVED);
        }

        return toResponse(bookingRepository.save(booking));
    }

    public BookingResponse update(Long id, BookingRequest req) {
        Booking booking = findById(id);
        if (!booking.getStatus().equals(Booking.BookingStatus.PENDING) &&
            !booking.getStatus().equals(Booking.BookingStatus.CONFIRMED)) {
            throw new BusinessException("Cannot edit booking with status: " + booking.getStatus());
        }
        booking.setCustomerName(req.getCustomerName());
        booking.setCustomerPhone(req.getCustomerPhone());
        booking.setCustomerEmail(req.getCustomerEmail());
        booking.setIdCardNumber(req.getIdCardNumber());
        booking.setGuestCount(req.getGuestCount());
        booking.setNotes(req.getNotes());
        return toResponse(bookingRepository.save(booking));
    }

    public BookingResponse updateStatus(Long id, Booking.BookingStatus status) {
        Booking booking = findById(id);
        if (status == Booking.BookingStatus.CANCELLED && booking.getRoom() != null) {
            booking.getRoom().setStatus(Room.RoomStatus.VACANT);
        }
        booking.setStatus(status);
        return toResponse(bookingRepository.save(booking));
    }

    public BookingResponse checkIn(Long id, Long roomId) {
        Booking booking = findById(id);
        if (booking.getStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new BusinessException("Booking must be CONFIRMED to check in");
        }

        Room room = roomService.findById(roomId);
        if (room.getStatus() != Room.RoomStatus.VACANT && room.getStatus() != Room.RoomStatus.CLEAN) {
            throw new BusinessException("Room is not available for check-in");
        }

        booking.setRoom(room);
        booking.setStatus(Booking.BookingStatus.CHECKED_IN);
        room.setStatus(Room.RoomStatus.OCCUPIED);

        BigDecimal total = calcTotalAmount(room, booking.getCheckInDate(), booking.getCheckOutDate());
        booking.setTotalAmount(total);

        Booking saved = bookingRepository.save(booking);

        // Create folio
        Folio folio = Folio.builder().booking(saved).status(Folio.FolioStatus.OPEN).build();
        long nights = ChronoUnit.DAYS.between(booking.getCheckInDate(), booking.getCheckOutDate());
        FolioItem roomCharge = FolioItem.builder()
            .folio(folio)
            .type(FolioItem.ItemType.ROOM)
            .description("ค่าห้องพัก " + room.getRoomNumber() + " x " + nights + " คืน")
            .quantity((int) nights)
            .unitPrice(room.getPricePerNight())
            .amount(room.getPricePerNight().multiply(BigDecimal.valueOf(nights)))
            .build();
        folio.getItems().add(roomCharge);
        folio.recalculateTotal();
        folioRepository.save(folio);

        return toResponse(saved);
    }

    public BookingResponse walkIn(WalkInRequest req) {
        LocalDate today = LocalDate.now();
        if (!req.getCheckOutDate().isAfter(today)) {
            throw new BusinessException("Check-out must be after today");
        }

        Room room = roomService.findById(req.getRoomId());
        if (room.getStatus() != Room.RoomStatus.VACANT && room.getStatus() != Room.RoomStatus.CLEAN) {
            throw new BusinessException("Room is not available for walk-in (must be VACANT or CLEAN)");
        }

        String code = "WI" + today.format(DateTimeFormatter.ofPattern("yyyyMMdd")) +
            String.format("%04d", SEQ.incrementAndGet() % 10000);

        BigDecimal total = calcTotalAmount(room, today, req.getCheckOutDate());

        Booking booking = Booking.builder()
            .bookingCode(code)
            .customerName(req.getCustomerName())
            .customerPhone(req.getCustomerPhone())
            .customerEmail(req.getCustomerEmail())
            .idCardNumber(req.getIdCardNumber())
            .guestCount(req.getGuestCount())
            .checkInDate(today)
            .checkOutDate(req.getCheckOutDate())
            .room(room)
            .status(Booking.BookingStatus.CHECKED_IN)
            .totalAmount(total)
            .notes(req.getNotes())
            .build();

        room.setStatus(Room.RoomStatus.OCCUPIED);
        Booking saved = bookingRepository.save(booking);

        // Create folio with room charge
        Folio folio = Folio.builder().booking(saved).status(Folio.FolioStatus.OPEN).build();
        long nights = ChronoUnit.DAYS.between(today, req.getCheckOutDate());
        FolioItem roomCharge = FolioItem.builder()
            .folio(folio)
            .type(FolioItem.ItemType.ROOM)
            .description("ค่าห้องพัก " + room.getRoomNumber() + " x " + nights + " คืน")
            .quantity((int) nights)
            .unitPrice(room.getPricePerNight())
            .amount(room.getPricePerNight().multiply(BigDecimal.valueOf(nights)))
            .build();
        folio.getItems().add(roomCharge);
        folio.recalculateTotal();
        folioRepository.save(folio);

        return toResponse(saved);
    }

    public BookingResponse checkOut(Long id) {
        Booking booking = findById(id);
        if (booking.getStatus() != Booking.BookingStatus.CHECKED_IN) {
            throw new BusinessException("Guest is not checked in");
        }
        booking.setStatus(Booking.BookingStatus.CHECKED_OUT);
        if (booking.getRoom() != null) {
            booking.getRoom().setStatus(Room.RoomStatus.DIRTY);
        }
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getTodayCheckIns() {
        return bookingRepository.findTodayCheckIns(LocalDate.now())
            .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getTodayCheckOuts() {
        return bookingRepository.findTodayCheckOuts(LocalDate.now())
            .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getCalendarBookings(LocalDate start, LocalDate end) {
        return bookingRepository.findCalendarBookings(start, end)
            .stream().map(this::toResponse).toList();
    }

    private BigDecimal calcTotalAmount(Room room, LocalDate checkIn, LocalDate checkOut) {
        BigDecimal total = BigDecimal.ZERO;
        LocalDate date = checkIn;
        while (date.isBefore(checkOut)) {
            boolean isWeekend = date.getDayOfWeek() == DayOfWeek.SATURDAY
                || date.getDayOfWeek() == DayOfWeek.SUNDAY;
            BigDecimal price = (isWeekend && room.getWeekendPrice() != null)
                ? room.getWeekendPrice()
                : room.getPricePerNight();
            total = total.add(price);
            date = date.plusDays(1);
        }
        return total;
    }

    public Booking findById(Long id) {
        return bookingRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Booking", id));
    }

    private BookingResponse toResponse(Booking b) {
        BookingResponse res = new BookingResponse();
        res.setId(b.getId());
        res.setBookingCode(b.getBookingCode());
        res.setCustomerName(b.getCustomerName());
        res.setCustomerPhone(b.getCustomerPhone());
        res.setCustomerEmail(b.getCustomerEmail());
        res.setIdCardNumber(b.getIdCardNumber());
        res.setGuestCount(b.getGuestCount());
        res.setCheckInDate(b.getCheckInDate());
        res.setCheckOutDate(b.getCheckOutDate());
        res.setStatus(b.getStatus());
        res.setTotalAmount(b.getTotalAmount());
        res.setNotes(b.getNotes());
        res.setCreatedAt(b.getCreatedAt());
        res.setUpdatedAt(b.getUpdatedAt());
        if (b.getRoom() != null) {
            res.setRoomId(b.getRoom().getId());
            RoomResponse rr = new RoomResponse();
            rr.setId(b.getRoom().getId());
            rr.setRoomNumber(b.getRoom().getRoomNumber());
            rr.setRoomType(b.getRoom().getRoomType());
            rr.setPricePerNight(b.getRoom().getPricePerNight());
            rr.setStatus(b.getRoom().getStatus());
            res.setRoom(rr);
        }
        return res;
    }
}
