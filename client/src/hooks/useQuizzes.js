import { useState, useEffect } from 'react';
import { quizAPI } from '../api/api';
import { notify } from '../components/Notification';

export function useQuizzes(teacherId = null) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadQuizzes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await quizAPI.getAll(teacherId);
      
      if (teacherId) {
        setQuizzes(response.data.filter(q => q.teacherId === teacherId));
      } else {
        setQuizzes(response.data);
      }
    } catch (err) {
      setError(err);
      notify.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const createQuiz = async (quizData) => {
    try {
      const response = await quizAPI.create(quizData);
      setQuizzes([...quizzes, response.data]);
      notify.success('Quiz created successfully');
      return response.data;
    } catch (err) {
      notify.error('Failed to create quiz');
      throw err;
    }
  };

  const updateQuiz = async (id, quizData) => {
    try {
      const response = await quizAPI.update(id, quizData);
      setQuizzes(quizzes.map(q => q.id === id ? response.data : q));
      notify.success('Quiz updated successfully');
      return response.data;
    } catch (err) {
      notify.error('Failed to update quiz');
      throw err;
    }
  };

  const deleteQuiz = async (id) => {
    try {
      await quizAPI.delete(id);
      setQuizzes(quizzes.filter(q => q.id !== id));
      notify.success('Quiz deleted successfully');
    } catch (err) {
      notify.error('Failed to delete quiz');
      throw err;
    }
  };

  const exportQuiz = async (id, title) => {
    try {
      const response = await quizAPI.export(id);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${title.replace(/\s+/g, '_')}_results.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify.success('Quiz results exported successfully');
    } catch (err) {
      notify.error('Failed to export results');
      throw err;
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, [teacherId]);

  return {
    quizzes,
    loading,
    error,
    loadQuizzes,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    exportQuiz,
  };
}
