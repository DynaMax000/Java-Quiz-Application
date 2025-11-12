package com.quizapp.quizapp.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.quizapp.quizapp.model.Attempt;

@Service
public class ExportService {

    public String exportAttemptsToCSV(List<Attempt> attempts) {
        StringBuilder csv = new StringBuilder();
        
        // Header
        csv.append("Student Name,Quiz Title,Score,Max Score,Percentage,Started At,Submitted At\n");
        
        // Data rows
        for (Attempt attempt : attempts) {
            if (attempt.isSubmitted()) {
                double percentage = attempt.getMaxScore() > 0 
                    ? (attempt.getTotalScore() * 100.0 / attempt.getMaxScore()) 
                    : 0;
                
                csv.append(String.format("%s,%s,%d,%d,%.2f%%,%s,%s\n",
                    escapeCsv(attempt.getStudentName()),
                    escapeCsv(attempt.getQuizTitle()),
                    attempt.getTotalScore(),
                    attempt.getMaxScore(),
                    percentage,
                    attempt.getStartedAt(),
                    attempt.getSubmittedAt()
                ));
            }
        }
        
        return csv.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
