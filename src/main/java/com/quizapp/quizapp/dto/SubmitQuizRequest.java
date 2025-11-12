package com.quizapp.quizapp.dto;

import java.util.Map;

public class SubmitQuizRequest {
    private Map<String, String> answers; // questionText -> studentAnswer

    public Map<String, String> getAnswers() {
        return answers;
    }

    public void setAnswers(Map<String, String> answers) {
        this.answers = answers;
    }
}
