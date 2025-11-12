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

import com.quizapp.quizapp.model.Question;
import com.quizapp.quizapp.model.QuestionBankItem;
import com.quizapp.quizapp.model.QuestionType;
import com.quizapp.quizapp.service.QuestionBankService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/question-bank")
@PreAuthorize("hasRole('TEACHER')")
public class QuestionBankController {

    private final QuestionBankService service;

    public QuestionBankController(QuestionBankService service) {
        this.service = service;
    }

    @GetMapping("/items")
    public ResponseEntity<List<QuestionBankItem>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) QuestionType type,
            Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return ResponseEntity.status(401).build();
        }
        String teacherId = (String) auth.getPrincipal();
        if (q != null || type != null) {
            return ResponseEntity.ok(service.searchByTeacher(teacherId, q, type));
        }
        return ResponseEntity.ok(service.listByTeacher(teacherId));
    }

    @PostMapping("/items")
    public ResponseEntity<QuestionBankItem> create(@Valid @RequestBody Question question, Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return ResponseEntity.status(401).build();
        }
        String teacherId = (String) auth.getPrincipal();
        // Defensive defaults if payload incomplete
        if (question.getMarks() <= 0) {
            question.setMarks(1);
        }
        if (question.getType() == null) {
            question.setType(QuestionType.MULTIPLE_CHOICE);
        }
        return ResponseEntity.ok(service.create(teacherId, question));
    }

    @PutMapping("/items/{id}")
    public ResponseEntity<QuestionBankItem> update(@PathVariable String id, @Valid @RequestBody Question question, Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return ResponseEntity.status(401).build();
        }
        String teacherId = (String) auth.getPrincipal();
        if (question.getMarks() <= 0) {
            question.setMarks(1);
        }
        if (question.getType() == null) {
            question.setType(QuestionType.MULTIPLE_CHOICE);
        }
        return ResponseEntity.ok(service.update(id, teacherId, question));
    }

    @DeleteMapping("/items/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id, Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return ResponseEntity.status(401).build();
        }
        String teacherId = (String) auth.getPrincipal();
        service.delete(id, teacherId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/random")
    public ResponseEntity<List<QuestionBankItem>> getRandom(
            @RequestParam int count,
            @RequestParam(required = false) QuestionType type,
            Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) {
            return ResponseEntity.status(401).build();
        }
        String teacherId = (String) auth.getPrincipal();
        return ResponseEntity.ok(service.randomByTeacher(teacherId, count, type));
    }
}
