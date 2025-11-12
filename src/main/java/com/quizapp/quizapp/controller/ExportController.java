package com.quizapp.quizapp.controller;

import java.util.List;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.model.Attempt;
import com.quizapp.quizapp.service.AttemptService;
import com.quizapp.quizapp.service.ExportService;

@RestController
@RequestMapping("/api/quizzes")
public class ExportController {

    private final AttemptService attemptService;
    private final ExportService exportService;

    public ExportController(AttemptService attemptService, ExportService exportService) {
        this.attemptService = attemptService;
        this.exportService = exportService;
    }

    @GetMapping("/{quizId}/export")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<byte[]> exportQuizResults(@PathVariable String quizId, org.springframework.security.core.Authentication auth) {
        String userId = (String) auth.getPrincipal();
        List<Attempt> attempts = attemptService.getQuizAttempts(quizId, userId);
        String csv = exportService.exportAttemptsToCSV(attempts);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv"));
        headers.setContentDispositionFormData("attachment", "quiz_results_" + quizId + ".csv");

        return ResponseEntity.ok()
                .headers(headers)
                .body(csv.getBytes());
    }
}
