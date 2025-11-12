import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Award, TrendingUp, CheckCircle2, XCircle, Home, AlertCircle, RotateCcw } from 'lucide-react';
import { attemptAPI, quizAPI } from '../api/api';
import { notify } from '../components/Notification';
import ConfirmDialog from '../components/ConfirmDialog';
import { useDocumentTitle } from '../utils/accessibility';

export default function QuizResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState(null);
  const [confirmRetake, setConfirmRetake] = useState(false);

  useDocumentTitle(attempt?.quizTitle ? `Results: ${attempt.quizTitle}` : 'Quiz Results');

  // Normalize True/False answer display for consistency
  const normalizeAnswer = (answer) => {
    if (!answer) return answer;
    const answerStr = String(answer).trim();
    // Check if it's a True/False answer (case-insensitive)
    if (answerStr.toLowerCase() === 'true') return 'True';
    if (answerStr.toLowerCase() === 'false') return 'False';
    return answer; // Return original for other answer types
  };

  useEffect(() => {
    loadAttempt();
  }, [attemptId]);

  const loadAttempt = async () => {
    try {
      const response = await attemptAPI.getAttemptById(attemptId);
      setAttempt(response.data);
      // Try to fetch quiz metadata (e.g., allowReattempt)
      if (response?.data?.quizId) {
        try {
          const q = await quizAPI.getById(response.data.quizId);
          setQuiz(q.data);
        } catch (e) {
          // Non-fatal: quiz details are optional here
        }
      }
    } catch (error) {
      notify.error('Failed to load results');
      navigate('/student/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading results...</p>
        </div>
      </div>
    );
  }

  if (!attempt.isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 text-center max-w-md">
          <div className="bg-yellow-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Quiz Not Submitted</h2>
          <p className="text-gray-600 mb-6">This quiz attempt has not been submitted yet.</p>
          <button
            onClick={() => navigate('/student/dashboard')}
            className="bg-linear-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const percentage = (attempt.totalScore / attempt.maxScore) * 100;
  const passed = percentage >= 70;
  // Derive correctness from marks awarded to avoid inconsistencies
  const correctAnswers = attempt.answers?.filter(a => (a?.marksAwarded ?? 0) > 0).length || 0;
  const totalQuestions = attempt.answers?.length || 0;
  // Show retake by default unless the quiz explicitly disallows it
  const canRetake = quiz?.allowReattempt !== false;
  const timeTakenMs = attempt?.submittedAt && attempt?.startedAt
    ? (new Date(attempt.submittedAt) - new Date(attempt.startedAt))
    : null;
  const formatDuration = (ms) => {
    if (ms == null) return '—';
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}m ${s}s`;
  };

  const startRetake = async () => {
    try {
      const res = await attemptAPI.startQuiz(attempt.quizId);
      navigate(`/student/quiz/${attempt.quizId}`, { state: { attemptId: res.data.id, startedAt: res.data.startedAt } });
    } catch (err) {
      notify.error(err?.response?.data?.error || 'Unable to start a new attempt.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-4xl mx-auto px-4">
        {/* Hero Section with Results */}
        <div className={`rounded-xl shadow-lg p-6 mb-6 text-white ${
          passed 
            ? 'bg-linear-to-br from-green-500 to-emerald-600' 
            : percentage >= 50
            ? 'bg-linear-to-br from-yellow-500 to-orange-600'
            : 'bg-linear-to-br from-red-500 to-pink-600'
        }`}>
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 rounded-full mb-3">
              <Award className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold mb-1">{attempt.quizTitle}</h1>
            <p className="text-white/90 text-sm">Quiz Results</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <div className="text-xs text-white/80 mb-1">Your Score</div>
              <div className="text-3xl font-bold mb-0.5">
                {attempt.totalScore}/{attempt.maxScore}
              </div>
              <div className="text-xs text-white/80">{correctAnswers} of {totalQuestions} correct</div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <div className="text-xs text-white/80 mb-1">Percentage</div>
              <div className="text-3xl font-bold mb-0.5">{percentage.toFixed(1)}%</div>
              <div className="flex items-center justify-center gap-1 text-xs text-white/80">
                <TrendingUp className="w-3 h-3" />
                Performance
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <div className="text-xs text-white/80 mb-1">Time Taken</div>
              <div className="text-3xl font-bold mb-0.5">{formatDuration(timeTakenMs)}</div>
              <div className="text-xs text-white/80">from start to submission</div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 text-center">
              <div className="text-xs text-white/80 mb-1">Status</div>
              <div className="text-2xl font-bold mb-0.5">
                {passed ? '✓ Pass' : percentage >= 50 ? 'Fair' : 'Retry'}
              </div>
              <div className="text-xs text-white/80">
                {passed ? 'Great job!' : percentage >= 50 ? 'Good effort' : 'Keep practicing'}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {canRetake && (
              <button
                onClick={() => setConfirmRetake(true)}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors font-semibold"
                aria-label="Retake quiz"
              >
                <RotateCcw className="w-4 h-4" /> Retake Quiz
              </button>
            )}
          </div>
        </div>

        {/* Answer Review Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-indigo-600" />
            Answer Review
          </h2>
          
          <div className="space-y-4">
            {attempt.answers?.map((answer, index) => {
              const isCorrect = (answer?.marksAwarded ?? 0) > 0;
              return (
              <div 
                key={index} 
                className={`rounded-lg p-4 border-2 transition-all ${
                  isCorrect 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-2 flex-1">
                    <div className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold ${
                      isCorrect 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-800 text-sm mb-1">{answer.questionText}</h3>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600" />
                    )}
                    <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${
                      isCorrect 
                        ? 'bg-green-200 text-green-800' 
                        : 'bg-red-200 text-red-800'
                    }`}>
                      {isCorrect ? `+${answer.marksAwarded} marks` : '0 marks'}
                    </span>
                  </div>
                </div>
                
                <div className="ml-9 space-y-2">
                  <div className={`p-3 rounded-md text-sm ${
                    isCorrect ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <span className="font-semibold text-gray-700">Your Answer: </span>
                    <span className={`font-medium ${
                      isCorrect ? 'text-green-700' : 'text-red-700'
                    }`}>
                      {normalizeAnswer(answer.studentAnswer) || 'Not answered'}
                    </span>
                  </div>
                  
                  {!isCorrect && (
                    <div className="p-3 bg-green-100 rounded-md border border-green-200 text-sm">
                      <span className="font-semibold text-gray-700">Correct Answer: </span>
                      <span className="font-medium text-green-700">{normalizeAnswer(answer.correctAnswer)}</span>
                    </div>
                  )}
                </div>
              </div>
            );})}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200 flex justify-center">
            <button
              onClick={() => navigate('/student/dashboard')}
              className="flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-md hover:shadow-lg text-sm"
            >
              <Home className="w-4 h-4" />
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
      {/* Retake confirmation */}
      <ConfirmDialog
        isOpen={confirmRetake}
        onClose={() => setConfirmRetake(false)}
        onConfirm={startRetake}
        title="Start a new attempt?"
        message={`This will begin a new attempt for "${attempt.quizTitle}". Your previous results are saved.`}
        confirmText="Start"
        cancelText="Cancel"
        type="info"
      />
    </div>
  );
}
