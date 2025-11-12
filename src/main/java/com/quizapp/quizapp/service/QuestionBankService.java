package com.quizapp.quizapp.service;

import java.time.Instant;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.quizapp.quizapp.model.Question;
import com.quizapp.quizapp.model.QuestionBankItem;
import com.quizapp.quizapp.model.QuestionType;
import com.quizapp.quizapp.repository.QuestionBankRepository;

@Service
public class QuestionBankService {

    private final QuestionBankRepository repository;

    public QuestionBankService(QuestionBankRepository repository) {
        this.repository = repository;
    }

    public List<QuestionBankItem> listByTeacher(String teacherId) {
        return repository.findByTeacherId(teacherId);
    }

    public List<QuestionBankItem> searchByTeacher(String teacherId, String q, QuestionType type) {
        List<QuestionBankItem> all = repository.findByTeacherId(teacherId);
        return all.stream()
                .filter(item -> {
                    boolean ok = true;
                    if (q != null && !q.isBlank()) {
                        String text = item.getQuestion() != null && item.getQuestion().getText() != null
                                ? item.getQuestion().getText().toLowerCase() : "";
                        ok &= text.contains(q.toLowerCase());
                    }
                    if (type != null) {
                        ok &= item.getQuestion() != null && type.equals(item.getQuestion().getType());
                    }
                    return ok;
                })
                .collect(Collectors.toList());
    }

    public QuestionBankItem create(String teacherId, Question question) {
        QuestionBankItem item = new QuestionBankItem();
        item.setTeacherId(teacherId);
        item.setQuestion(question);
        return repository.save(item);
    }

    public QuestionBankItem update(String id, String teacherId, Question question) {
        QuestionBankItem existing = repository.findById(id).orElseThrow(() -> new RuntimeException("Question not found"));
        if (!existing.getTeacherId().equals(teacherId)) {
            throw new RuntimeException("Unauthorized");
        }
        existing.setQuestion(question);
        existing.setUpdatedAt(Instant.now());
        return repository.save(existing);
    }

    public void delete(String id, String teacherId) {
        QuestionBankItem existing = repository.findById(id).orElseThrow(() -> new RuntimeException("Question not found"));
        if (!existing.getTeacherId().equals(teacherId)) {
            throw new RuntimeException("Unauthorized");
        }
        repository.deleteById(id);
    }

    public List<QuestionBankItem> randomByTeacher(String teacherId, int count, QuestionType type) {
        List<QuestionBankItem> pool = repository.findByTeacherId(teacherId);
        if (type != null) {
            pool = pool.stream()
                    .filter(i -> i.getQuestion() != null && type.equals(i.getQuestion().getType()))
                    .collect(Collectors.toList());
        }
        if (pool.isEmpty()) {
            return pool;
        }
        Collections.shuffle(pool);
        int limit = Math.min(Math.max(count, 0), pool.size());
        return pool.subList(0, limit);
    }
}
