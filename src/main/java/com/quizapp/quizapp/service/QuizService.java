package com.quizapp.quizapp.service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.quizapp.quizapp.dto.QuizRequest;
import com.quizapp.quizapp.exception.QuizNotFoundException;
import com.quizapp.quizapp.exception.UnauthorizedException;
import com.quizapp.quizapp.model.Question;
import com.quizapp.quizapp.model.QuestionBankItem;
import com.quizapp.quizapp.model.QuestionType;
import com.quizapp.quizapp.model.Quiz;
import com.quizapp.quizapp.repository.QuestionBankRepository;
import com.quizapp.quizapp.repository.QuizRepository;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionBankRepository questionBankRepository;

    public QuizService(QuizRepository quizRepository, QuestionBankRepository questionBankRepository) {
        this.quizRepository = quizRepository;
        this.questionBankRepository = questionBankRepository;
    }

    public Quiz createQuiz(QuizRequest request, String teacherId) {
        Quiz quiz = new Quiz();
        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setTeacherId(teacherId);
        quiz.setQuestions(request.getQuestions());
        quiz.setDurationMinutes(request.getDurationMinutes());
        quiz.setDifficulty(request.getDifficulty());
        quiz.setRandomizeQuestions(request.isRandomizeQuestions());
        quiz.setRandomizeOptions(request.isRandomizeOptions());
        quiz.setAllowReattempt(request.isAllowReattempt());

        return quizRepository.save(quiz);
    }

    public List<Quiz> getAllQuizzes() {
        return quizRepository.findAll();
    }

    public List<Quiz> getQuizzesByTeacher(String teacherId) {
        return quizRepository.findByTeacherId(teacherId);
    }

    public Quiz getQuizById(String id) {
        return quizRepository.findById(id)
                .orElseThrow(() -> new QuizNotFoundException("Quiz with ID '" + id + "' not found"));
    }

    public Quiz updateQuiz(String id, QuizRequest request, String teacherId) {
        Quiz quiz = getQuizById(id);

        if (!quiz.getTeacherId().equals(teacherId)) {
            throw new UnauthorizedException("You are not authorized to update this quiz");
        }

        quiz.setTitle(request.getTitle());
        quiz.setDescription(request.getDescription());
        quiz.setQuestions(request.getQuestions());
        quiz.setDurationMinutes(request.getDurationMinutes());
        quiz.setDifficulty(request.getDifficulty());
        quiz.setRandomizeQuestions(request.isRandomizeQuestions());
        quiz.setRandomizeOptions(request.isRandomizeOptions());
        quiz.setAllowReattempt(request.isAllowReattempt());
        quiz.setUpdatedAt(Instant.now());

        return quizRepository.save(quiz);
    }

    public void deleteQuiz(String id, String teacherId) {
        Quiz quiz = getQuizById(id);

        if (!quiz.getTeacherId().equals(teacherId)) {
            throw new UnauthorizedException("You are not authorized to delete this quiz");
        }

        quizRepository.deleteById(id);
    }

    public Quiz getRandomizedQuiz(String id) {
        Quiz quiz = getQuizById(id);

        if (quiz.isRandomizeQuestions()) {
            Collections.shuffle(quiz.getQuestions());
        }

        if (quiz.isRandomizeOptions()) {
            quiz.getQuestions().forEach(q -> {
                if (q.getOptions() != null) {
                    Collections.shuffle(q.getOptions());
                }
            });
        }

        return quiz;
    }

    /**
     * Import questions from the question bank into an existing quiz. Returns
     * updated quiz.
     */
    public Quiz importBankItems(String quizId, List<String> itemIds, String teacherId) {
        Quiz quiz = getQuizById(quizId);
        if (!quiz.getTeacherId().equals(teacherId)) {
            throw new UnauthorizedException("You are not authorized to modify this quiz");
        }

        // Fetch items and filter by teacher ownership for safety
        List<QuestionBankItem> items = itemIds.stream()
                .map(id -> questionBankRepository.findById(id)
                .orElseThrow(() -> new QuizNotFoundException("Bank item " + id + " not found")))
                .filter(item -> item.getTeacherId().equals(teacherId))
                .collect(Collectors.toList());

        List<Question> existing = quiz.getQuestions() == null ? new ArrayList<>() : new ArrayList<>(quiz.getQuestions());
        for (QuestionBankItem item : items) {
            Question src = item.getQuestion();
            Question copy = new Question();
            copy.setText(src.getText());
            copy.setType(src.getType());
            copy.setOptions(src.getOptions() == null ? null : new ArrayList<>(src.getOptions()));
            copy.setCorrectAnswer(src.getCorrectAnswer());
            copy.setMarks(src.getMarks());
            existing.add(copy);
        }
        quiz.setQuestions(existing);
        quiz.setUpdatedAt(Instant.now());
        return quizRepository.save(quiz);
    }

    /**
     * Randomly import N questions from the teacher's question bank into the
     * quiz. Optionally filter by QuestionType.
     */
    public Quiz importRandomFromBank(String quizId, int count, String teacherId, QuestionType type) {
        Quiz quiz = getQuizById(quizId);
        if (!quiz.getTeacherId().equals(teacherId)) {
            throw new UnauthorizedException("You are not authorized to modify this quiz");
        }

        List<QuestionBankItem> pool = questionBankRepository.findByTeacherId(teacherId);
        if (type != null) {
            pool = pool.stream()
                    .filter(i -> i.getQuestion() != null && type.equals(i.getQuestion().getType()))
                    .collect(Collectors.toList());
        }

        if (pool.isEmpty()) {
            return quiz; // nothing to import
        }

        Collections.shuffle(pool);
        int limit = Math.min(count, pool.size());

        List<Question> existing = quiz.getQuestions() == null ? new ArrayList<>() : new ArrayList<>(quiz.getQuestions());
        for (int i = 0; i < limit; i++) {
            Question src = pool.get(i).getQuestion();
            if (src == null) {
                continue;
            }
            Question copy = new Question();
            copy.setText(src.getText());
            copy.setType(src.getType());
            copy.setOptions(src.getOptions() == null ? null : new ArrayList<>(src.getOptions()));
            copy.setCorrectAnswer(src.getCorrectAnswer());
            copy.setMarks(src.getMarks());
            existing.add(copy);
        }

        quiz.setQuestions(existing);
        quiz.setUpdatedAt(Instant.now());
        return quizRepository.save(quiz);
    }
}
