package com.quizapp.quizapp.model;

import java.time.Instant;
import java.util.List;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Document(collection = "quizzes")
public class Quiz {

    @Id
    private String id;

    @NotBlank
    private String title;

    private String description;

    @NotNull
    private String teacherId; // User ID of creator

    @NotNull
    private List<Question> questions;

    private int durationMinutes; // 0 means no time limit

    private String difficulty; // EASY, MEDIUM, HARD

    private boolean randomizeQuestions;
    private boolean randomizeOptions;
    private boolean allowReattempt;

    private Instant createdAt;
    private Instant updatedAt;

    public Quiz() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
        this.randomizeQuestions = false;
        this.randomizeOptions = false;
        this.allowReattempt = false;
    }

    // Getters and setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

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

    public String getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(String teacherId) {
        this.teacherId = teacherId;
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

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }
}
