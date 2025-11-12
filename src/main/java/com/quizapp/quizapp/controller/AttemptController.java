package com.quizapp.quizapp.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.dto.SubmitQuizRequest;
import com.quizapp.quizapp.model.Attempt;
import com.quizapp.quizapp.service.AttemptService;

@RestController
@RequestMapping("/api")
public class AttemptController {

    private final AttemptService attemptService;

    public AttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    @PostMapping("/quizzes/{quizId}/start")
    public ResponseEntity<Attempt> startQuiz(@PathVariable String quizId, Authentication auth) {
        String studentId = (String) auth.getPrincipal();
        return ResponseEntity.ok(attemptService.startQuiz(quizId, studentId));
    }

    @PostMapping("/quizzes/{quizId}/submit")
    public ResponseEntity<Attempt> submitQuiz(
            @PathVariable String quizId,
            @RequestBody SubmitQuizRequest request,
            Authentication auth) {
        String studentId = (String) auth.getPrincipal();
        return ResponseEntity.ok(attemptService.submitQuiz(quizId, studentId, request));
    }

    @PostMapping("/quizzes/{quizId}/autosave")
    public ResponseEntity<Attempt> autosaveAnswers(
            @PathVariable String quizId,
            @RequestBody Map<String, String> answers,
            Authentication auth) {
        String studentId = (String) auth.getPrincipal();
        return ResponseEntity.ok(attemptService.autosaveAnswers(quizId, studentId, answers));
    }

    @GetMapping("/attempts")
    public ResponseEntity<List<Attempt>> getMyAttempts(Authentication auth) {
        String studentId = (String) auth.getPrincipal();
        return ResponseEntity.ok(attemptService.getStudentAttempts(studentId));
    }

    @GetMapping("/attempts/{id}")
    public ResponseEntity<Attempt> getAttemptById(@PathVariable String id) {
        return ResponseEntity.ok(attemptService.getAttemptById(id));
    }

    @GetMapping("/quizzes/{quizId}/attempts")
    public ResponseEntity<List<Attempt>> getQuizAttempts(@PathVariable String quizId, Authentication auth) {
        // Authentication is required - user ID from JWT token
        String userId = (String) auth.getPrincipal();
        return ResponseEntity.ok(attemptService.getQuizAttempts(quizId, userId));
    }
}
