package com.quizapp.quizapp.repository;

import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.quizapp.quizapp.model.QuestionBankItem;

@Repository
public interface QuestionBankRepository extends MongoRepository<QuestionBankItem, String> {

    List<QuestionBankItem> findByTeacherId(String teacherId);
}
