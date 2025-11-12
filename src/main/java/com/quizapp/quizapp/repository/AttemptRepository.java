package com.quizapp.quizapp.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.quizapp.quizapp.model.Attempt;

@Repository
public interface AttemptRepository extends MongoRepository<Attempt, String> {

    List<Attempt> findByStudentId(String studentId);

    List<Attempt> findByQuizId(String quizId);

    Optional<Attempt> findByQuizIdAndStudentIdAndIsSubmittedFalse(String quizId, String studentId);

    List<Attempt> findByQuizIdAndStudentIdAndIsSubmittedTrue(String quizId, String studentId);
}
