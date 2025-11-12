package com.quizapp.quizapp.service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.quizapp.quizapp.dto.SubmitQuizRequest;
import com.quizapp.quizapp.model.Answer;
import com.quizapp.quizapp.model.Attempt;
import com.quizapp.quizapp.model.Question;
import com.quizapp.quizapp.model.QuestionType;
import com.quizapp.quizapp.model.Quiz;
import com.quizapp.quizapp.model.User;
import com.quizapp.quizapp.repository.AttemptRepository;
import com.quizapp.quizapp.repository.UserRepository;

@Service
public class AttemptService {

    private final AttemptRepository attemptRepository;
    private final QuizService quizService;
    private final UserRepository userRepository;

    public AttemptService(AttemptRepository attemptRepository, QuizService quizService, UserRepository userRepository) {
        this.attemptRepository = attemptRepository;
        this.quizService = quizService;
        this.userRepository = userRepository;
    }

    public Attempt startQuiz(String quizId, String studentId) {
        Quiz quiz = quizService.getQuizById(quizId);

        // Check if student already has an active (unsubmitted) attempt
        var existingAttempt = attemptRepository.findByQuizIdAndStudentIdAndIsSubmittedFalse(quizId, studentId);
        if (existingAttempt.isPresent()) {
            return existingAttempt.get();
        }

        // Check if student has already submitted this quiz and reattempt is not allowed
        var submittedAttempts = attemptRepository.findByQuizIdAndStudentIdAndIsSubmittedTrue(quizId, studentId);
        if (!submittedAttempts.isEmpty() && !quiz.isAllowReattempt()) {
            throw new RuntimeException("You have already attempted this quiz. Reattempts are not allowed.");
        }

        Quiz randomizedQuiz = quizService.getRandomizedQuiz(quizId);
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        Attempt attempt = new Attempt();
        attempt.setQuizId(quizId);
        attempt.setStudentId(studentId);
        attempt.setStudentName(student.getName());
        attempt.setQuizTitle(randomizedQuiz.getTitle());
        attempt.setMaxScore(randomizedQuiz.getQuestions().stream().mapToInt(Question::getMarks).sum());

        return attemptRepository.save(attempt);
    }

    public Attempt submitQuiz(String quizId, String studentId, SubmitQuizRequest request) {
        Attempt attempt = attemptRepository.findByQuizIdAndStudentIdAndIsSubmittedFalse(quizId, studentId)
                .orElseThrow(() -> new RuntimeException("No active attempt found"));

        Quiz quiz = quizService.getQuizById(quizId);

        // Validate time limit
        if (quiz.getDurationMinutes() > 0) {
            long minutesElapsed = Duration.between(attempt.getStartedAt(), Instant.now()).toMinutes();
            if (minutesElapsed > quiz.getDurationMinutes() + 5) { // 5-minute grace period
                throw new RuntimeException("Time limit exceeded");
            }
        }

        // Auto-grade answers
        List<Answer> answers = new ArrayList<>();
        int totalScore = 0;

        Map<String, String> studentAnswers = request.getAnswers();

        for (Question question : quiz.getQuestions()) {
            Answer answer = new Answer();
            answer.setQuestionText(question.getText());
            answer.setCorrectAnswer(question.getCorrectAnswer());

            String studentAnswer = studentAnswers.getOrDefault(question.getText(), "");
            answer.setStudentAnswer(studentAnswer);

            // Auto-grade objective questions
            boolean isCorrect = false;
            if (question.getType() == QuestionType.MULTIPLE_CHOICE || question.getType() == QuestionType.TRUE_FALSE) {
                isCorrect = studentAnswer.trim().equalsIgnoreCase(question.getCorrectAnswer().trim());
            }

            answer.setCorrect(isCorrect);
            answer.setMarksAwarded(isCorrect ? question.getMarks() : 0);
            totalScore += answer.getMarksAwarded();

            answers.add(answer);
        }

        attempt.setAnswers(answers);
        attempt.setTotalScore(totalScore);
        attempt.setSubmittedAt(Instant.now());
        attempt.setSubmitted(true);

        return attemptRepository.save(attempt);
    }

    public List<Attempt> getStudentAttempts(String studentId) {
        return attemptRepository.findByStudentId(studentId);
    }

    public Attempt getAttemptById(String id) {
        return attemptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attempt not found"));
    }

    public List<Attempt> getQuizAttempts(String quizId, String userId) {
        // Get the quiz to verify it exists
        Quiz quiz = quizService.getQuizById(quizId);

        // Verify that the user is the teacher who owns this quiz
        if (quiz.getTeacherId() != null && !quiz.getTeacherId().equals(userId)) {
            throw new RuntimeException("Unauthorized: You can only view attempts for your own quizzes");
        }

        return attemptRepository.findByQuizId(quizId);
    }

    public Attempt autosaveAnswers(String quizId, String studentId, Map<String, String> answers) {
        Attempt attempt = attemptRepository.findByQuizIdAndStudentIdAndIsSubmittedFalse(quizId, studentId)
                .orElseThrow(() -> new RuntimeException("No active attempt found"));

        Quiz quiz = quizService.getQuizById(quizId);
        List<Answer> savedAnswers = new ArrayList<>();

        for (Question question : quiz.getQuestions()) {
            Answer answer = new Answer();
            answer.setQuestionText(question.getText());
            answer.setStudentAnswer(answers.getOrDefault(question.getText(), ""));
            savedAnswers.add(answer);
        }

        attempt.setAnswers(savedAnswers);
        return attemptRepository.save(attempt);
    }
}
