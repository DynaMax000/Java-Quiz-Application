package com.quizapp.quizapp.dto;

import java.util.List;

import com.quizapp.quizapp.model.Question;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class QuizRequest {

    @NotBlank
    private String title;

    private String description;

    @NotNull
    private List<Question> questions;

    private int durationMinutes;

    private String difficulty;

    private boolean randomizeQuestions;

    private boolean randomizeOptions;

    private boolean allowReattempt;

    // Getters and setters
    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<Question> getQuestions() {
        return questions;
    }

    public void setQuestions(List<Question> questions) {
        this.questions = questions;
    }

    public int getDurationMinutes() {
        return durationMinutes;
    }

    public void setDurationMinutes(int durationMinutes) {
        this.durationMinutes = durationMinutes;
    }

    public String getDifficulty() {
        return difficulty;
    }

    public void setDifficulty(String difficulty) {
        this.difficulty = difficulty;
    }

    public boolean isRandomizeQuestions() {
        return randomizeQuestions;
    }

    public void setRandomizeQuestions(boolean randomizeQuestions) {
        this.randomizeQuestions = randomizeQuestions;
    }

    public boolean isRandomizeOptions() {
        return randomizeOptions;
    }

    public void setRandomizeOptions(boolean randomizeOptions) {
        this.randomizeOptions = randomizeOptions;
    }

    public boolean isAllowReattempt() {
        return allowReattempt;
    }

    public void setAllowReattempt(boolean allowReattempt) {
        this.allowReattempt = allowReattempt;
    }
}
