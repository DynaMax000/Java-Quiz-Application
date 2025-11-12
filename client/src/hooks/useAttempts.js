import { useState, useEffect } from 'react';
import { attemptAPI } from '../api/api';
import { notify } from '../components/Notification';

export function useAttempts() {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadAttempts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await attemptAPI.getMyAttempts();
      setAttempts(response.data);
    } catch (err) {
      setError(err);
      notify.error('Failed to load attempts');
    } finally {
      setLoading(false);
    }
  };

  const startQuiz = async (quizId) => {
    try {
      const response = await attemptAPI.startQuiz(quizId);
      return response.data;
    } catch (err) {
      notify.error(err.response?.data?.error || 'Failed to start quiz');
      throw err;
    }
  };

  const submitQuiz = async (quizId, answers) => {
    try {
      const response = await attemptAPI.submitQuiz(quizId, answers);
      notify.success('Quiz submitted successfully!');
      return response.data;
    } catch (err) {
      notify.error('Failed to submit quiz');
      throw err;
    }
  };

  const autosaveAnswers = async (quizId, answers) => {
    try {
      await attemptAPI.autosave(quizId, answers);
    } catch (err) {
      // Silent fail for autosave
      console.error('Autosave failed:', err);
    }
  };

  useEffect(() => {
    loadAttempts();
  }, []);

  return {
    attempts,
    loading,
    error,
    loadAttempts,
    startQuiz,
    submitQuiz,
    autosaveAnswers,
  };
}
