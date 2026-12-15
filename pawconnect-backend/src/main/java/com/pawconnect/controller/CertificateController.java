package com.pawconnect.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;

@RestController
@RequestMapping("/api/certificates")
@CrossOrigin(origins = "${app.cors.allowed-origins:http://localhost:5173}")
public class CertificateController {

    @GetMapping
    public ResponseEntity<?> getCertificates() {
        return ResponseEntity.ok(Collections.emptyList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCertificateById(@PathVariable String id) {
        return ResponseEntity.notFound().build();
    }
}