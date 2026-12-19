package com.helacare.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final JdbcTemplate jdbc;

    public NotificationController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @GetMapping
    public List<Map<String, Object>> list(Authentication auth) {
        return jdbc.queryForList(
            "SELECT n.id, n.message_en AS \"messageEn\", n.message_am AS \"messageAm\", "
            + "n.is_read AS \"read\", to_char(n.created_at AT TIME ZONE 'Africa/Addis_Ababa', "
            + "'YYYY-MM-DD HH24:MI') AS \"createdAt\" FROM notifications n "
            + "JOIN users u ON u.id = n.user_id WHERE u.email = ? ORDER BY n.id DESC LIMIT 50",
            auth.getName());
    }

    @PatchMapping("/{id}/read")
    public Map<String, Object> markRead(Authentication auth, @PathVariable Long id) {
        int n = jdbc.update("UPDATE notifications SET is_read = TRUE WHERE id = ? "
            + "AND user_id = (SELECT id FROM users WHERE email = ?)", id, auth.getName());
        if (n == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found");
        }
        return Map.of("id", id, "read", true);
    }
}
