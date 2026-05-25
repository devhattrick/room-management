package com.hotel.roommanagement.service;

import com.hotel.roommanagement.dto.request.FolioItemRequest;
import com.hotel.roommanagement.dto.request.PaymentRequest;
import com.hotel.roommanagement.dto.response.FolioResponse;
import com.hotel.roommanagement.entity.Folio;
import com.hotel.roommanagement.entity.FolioItem;
import com.hotel.roommanagement.entity.Payment;
import com.hotel.roommanagement.exception.BusinessException;
import com.hotel.roommanagement.exception.ResourceNotFoundException;
import com.hotel.roommanagement.repository.FolioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class FolioService {

    private final FolioRepository folioRepository;

    @Transactional(readOnly = true)
    public FolioResponse getByBookingId(Long bookingId) {
        Folio folio = folioRepository.findByBookingIdWithDetails(bookingId)
            .orElseThrow(() -> new ResourceNotFoundException("Folio not found for booking: " + bookingId));
        return toResponse(folio);
    }

    @Transactional(readOnly = true)
    public FolioResponse getById(Long id) {
        Folio folio = folioRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Folio", id));
        return toResponse(folio);
    }

    public FolioResponse addItem(Long folioId, FolioItemRequest req) {
        Folio folio = findFolioById(folioId);
        if (folio.getStatus() == Folio.FolioStatus.CLOSED) {
            throw new BusinessException("Folio is closed");
        }
        FolioItem item = FolioItem.builder()
            .folio(folio)
            .type(req.getType())
            .description(req.getDescription())
            .quantity(req.getQuantity())
            .unitPrice(req.getUnitPrice())
            .amount(req.getUnitPrice().multiply(java.math.BigDecimal.valueOf(req.getQuantity())))
            .build();
        folio.getItems().add(item);
        folio.recalculateTotal();
        return toResponse(folioRepository.save(folio));
    }

    public FolioResponse removeItem(Long folioId, Long itemId) {
        Folio folio = findFolioById(folioId);
        if (folio.getStatus() == Folio.FolioStatus.CLOSED) {
            throw new BusinessException("Folio is closed");
        }
        folio.getItems().removeIf(i -> i.getId().equals(itemId));
        folio.recalculateTotal();
        return toResponse(folioRepository.save(folio));
    }

    public FolioResponse addPayment(Long folioId, PaymentRequest req) {
        Folio folio = findFolioById(folioId);
        Payment payment = Payment.builder()
            .folio(folio)
            .amount(req.getAmount())
            .paymentMethod(req.getPaymentMethod())
            .referenceNumber(req.getReferenceNumber())
            .notes(req.getNotes())
            .build();
        folio.getPayments().add(payment);
        return toResponse(folioRepository.save(folio));
    }

    public FolioResponse close(Long id) {
        Folio folio = findFolioById(id);
        folio.setStatus(Folio.FolioStatus.CLOSED);
        return toResponse(folioRepository.save(folio));
    }

    private Folio findFolioById(Long id) {
        return folioRepository.findByIdWithDetails(id)
            .orElseThrow(() -> new ResourceNotFoundException("Folio", id));
    }

    private FolioResponse toResponse(Folio folio) {
        FolioResponse res = new FolioResponse();
        res.setId(folio.getId());
        res.setBookingId(folio.getBooking() != null ? folio.getBooking().getId() : null);
        res.setStatus(folio.getStatus());
        res.setTotalAmount(folio.getTotalAmount());
        res.setCreatedAt(folio.getCreatedAt());
        res.setUpdatedAt(folio.getUpdatedAt());
        res.setItems(folio.getItems().stream().map(item -> {
            FolioResponse.FolioItemDto dto = new FolioResponse.FolioItemDto();
            dto.setId(item.getId());
            dto.setType(item.getType());
            dto.setDescription(item.getDescription());
            dto.setQuantity(item.getQuantity());
            dto.setUnitPrice(item.getUnitPrice());
            dto.setAmount(item.getAmount());
            dto.setCreatedAt(item.getCreatedAt());
            return dto;
        }).collect(Collectors.toList()));
        res.setPayments(folio.getPayments().stream().map(p -> {
            FolioResponse.PaymentDto dto = new FolioResponse.PaymentDto();
            dto.setId(p.getId());
            dto.setAmount(p.getAmount());
            dto.setPaymentMethod(p.getPaymentMethod());
            dto.setReferenceNumber(p.getReferenceNumber());
            dto.setNotes(p.getNotes());
            dto.setPaidAt(p.getPaidAt());
            return dto;
        }).collect(Collectors.toList()));
        return res;
    }
}
