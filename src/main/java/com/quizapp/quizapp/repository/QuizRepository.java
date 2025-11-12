package com.quizapp.quizapp.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.quizapp.quizapp.model.Quiz;

@Repository
public interface QuizRepository extends MongoRepository<Quiz, String> {
    List<Quiz> findByTeacherId(String teacherId);
}
