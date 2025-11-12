package com.quizapp.quizapp.dto;

import com.quizapp.quizapp.model.QuestionType;

import jakarta.validation.constraints.Min;

public class RandomImportRequest {

    @Min(1)
    private int count;

    // Optional filter: restrict to a specific question type
    private QuestionType type;

    public int getCount() {
        return count;
    }

    public void setCount(int count) {
        this.count = count;
    }

    public QuestionType getType() {
        return type;
    }

    public void setType(QuestionType type) {
        this.type = type;
    }
}
