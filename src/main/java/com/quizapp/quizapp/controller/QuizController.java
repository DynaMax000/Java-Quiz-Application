package com.quizapp.quizapp.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.dto.ImportBankItemsRequest;
import com.quizapp.quizapp.dto.QuizRequest;
import com.quizapp.quizapp.dto.RandomImportRequest;
import com.quizapp.quizapp.model.Quiz;
import com.quizapp.quizapp.service.QuizService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Quiz> createQuiz(@Valid @RequestBody QuizRequest request, Authentication auth) {
        String teacherId = (String) auth.getPrincipal();
        return ResponseEntity.ok(quizService.createQuiz(request, teacherId));
    }

    @GetMapping
    public ResponseEntity<List<Quiz>> getAllQuizzes(
            @RequestParam(required = false) String teacherId,
            Authentication auth) {

        if (teacherId != null) {
            return ResponseEntity.ok(quizService.getQuizzesByTeacher(teacherId));
        }
        return ResponseEntity.ok(quizService.getAllQuizzes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Quiz> getQuizById(@PathVariable String id) {
        return ResponseEntity.ok(quizService.getQuizById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Quiz> updateQuiz(
            @PathVariable String id,
            @Valid @RequestBody QuizRequest request,
            Authentication auth) {
        String teacherId = (String) auth.getPrincipal();
        return ResponseEntity.ok(quizService.updateQuiz(id, request, teacherId));
    }

    @PostMapping("/{id}/import-bank")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Quiz> importFromBank(
            @PathVariable String id,
            @Valid @RequestBody ImportBankItemsRequest request,
            Authentication auth) {
        String teacherId = (String) auth.getPrincipal();
        return ResponseEntity.ok(quizService.importBankItems(id, request.getItemIds(), teacherId));
    }

    @PostMapping("/{id}/import-bank-random")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Quiz> importRandomFromBank(
            @PathVariable String id,
            @Valid @RequestBody RandomImportRequest request,
            Authentication auth) {
        String teacherId = (String) auth.getPrincipal();
        return ResponseEntity.ok(quizService.importRandomFromBank(id, request.getCount(), teacherId, request.getType()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<Void> deleteQuiz(@PathVariable String id, Authentication auth) {
        String teacherId = (String) auth.getPrincipal();
        quizService.deleteQuiz(id, teacherId);
        return ResponseEntity.noContent().build();
    }
}
