package com.pawconnect.service;

import com.pawconnect.dto.NotificationRequest;
import com.pawconnect.dto.NotificationResponse;
import com.pawconnect.entity.Notification;
import com.pawconnect.entity.User;
import com.pawconnect.exception.BadRequestException;
import com.pawconnect.exception.ResourceNotFoundException;
import com.pawconnect.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserService userService;

    @Transactional
    public NotificationResponse createNotification(NotificationRequest request) {
        if (request == null || request.getRecipientId() == null) {
            throw new BadRequestException("recipientId is required");
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new BadRequestException("title is required");
        }
        if (request.getMessage() == null || request.getMessage().isBlank()) {
            throw new BadRequestException("message is required");
        }
        return createNotification(
                request.getRecipientId(),
                request.getTitle().trim(),
                request.getMessage().trim(),
                request.getType()
        );
    }

    @Transactional
    public NotificationResponse createNotification(Long recipientId, String title, String message, String type) {
        User recipient = userService.findUserById(recipientId);

        Notification notification = Notification.builder()
                .recipient(recipient)
                .title(title)
                .message(message)
                .type(type != null && !type.isBlank() ? type.trim().toUpperCase() : "GENERAL")
                .read(false)
                .build();

        return toResponse(notificationRepository.save(notification));
    }

    public List<NotificationResponse> getMyNotifications(String userEmail) {
        User user = userService.findUserByEmail(userEmail);
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(user.getId()).stream()
                .map(n -> toResponse(n))
                .toList();
    }

    public List<NotificationResponse> getMyUnreadNotifications(String userEmail) {
        User user = userService.findUserByEmail(userEmail);
        return notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(user.getId()).stream()
                .map(n -> toResponse(n))
                .toList();
    }

    public long getMyUnreadCount(String userEmail) {
        User user = userService.findUserByEmail(userEmail);
        return notificationRepository.countByRecipientIdAndReadFalse(user.getId());
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId, String userEmail) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found with id: " + notificationId));

        User user = userService.findUserByEmail(userEmail);
        if (!notification.getRecipient().getId().equals(user.getId())) {
            throw new AccessDeniedException("You do not own this notification");
        }

        notification.setRead(true);
        return toResponse(notificationRepository.save(notification));
    }

    @Transactional
    public void markAllAsRead(String userEmail) {
        User user = userService.findUserByEmail(userEmail);
        List<Notification> unread = notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(user.getId());
        for (Notification notification : unread) {
            notification.setRead(true);
        }
        notificationRepository.saveAll(unread);
    }

    public NotificationResponse toResponse(Notification notification) {
        User recipient = notification.getRecipient();
        return NotificationResponse.builder()
                .id(notification.getId())
                .recipientId(recipient != null ? recipient.getId() : null)
                .recipientName(recipient != null ? recipient.getFullName() : null)
                .title(notification.getTitle())
                .message(notification.getMessage())
                .type(notification.getType())
                .read(notification.getRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }
}