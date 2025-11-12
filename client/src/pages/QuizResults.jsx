import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Eye, Calendar, User, Award, Clock } from 'lucide-react';
import { quizAPI, attemptAPI } from '../api/api';
import { notify } from '../components/Notification';
import QuizStats from '../components/QuizStats';
import QuestionAnalytics from '../components/QuestionAnalytics';
import PerformanceTrends from '../components/PerformanceTrends';
import LoadingSkeleton from '../components/LoadingSkeleton';

export default function QuizResults() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'questions', 'attempts'

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quizId]);

  const loadData = async () => {
    try {
      const [quizRes, attemptsRes] = await Promise.all([
        quizAPI.getById(quizId),
        attemptAPI.getQuizAttempts(quizId),
      ]);
      setQuiz(quizRes.data);
      setAttempts(attemptsRes.data);
    } catch (error) {
      console.error('Failed to load quiz results:', error);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      
      if (error.response?.status === 401 || error.response?.status === 403) {
        notify.error('Authentication failed. Redirecting to login...');
        // The interceptor will handle the redirect
      } else {
        notify.error('Failed to load quiz results. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    try {
      const response = await quizAPI.export(quizId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${quiz.title.replace(/\s+/g, '_')}_results.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      notify.success('Results exported successfully');
    } catch (error) {
      notify.error('Failed to export results');
    }
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600 bg-green-50';
    if (percentage >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-7xl mx-auto">
          <div className="h-8 bg-gray-200 rounded w-48 mb-6 animate-pulse"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-5 border border-gray-100 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!quiz || !attempts) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No quiz data available</p>
          <button
            onClick={() => navigate('/teacher/dashboard')}
            className="mt-4 text-indigo-600 hover:text-indigo-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const completedAttempts = attempts.filter(a => a.isSubmitted);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate('/teacher/dashboard')}
                className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                aria-label="Back to dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-xl font-bold text-gray-800">{quiz?.title}</h1>
                <p className="text-sm text-gray-500">Quiz Results & Analytics</p>
              </div>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors font-medium"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Performance Analytics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Performance Overview</h2>
          <QuizStats attempts={completedAttempts} />
        </div>

        {/* Question-Level Analytics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Question Analysis</h2>
          <QuestionAnalytics quiz={quiz} attempts={completedAttempts} />
        </div>

        {/* Performance Trends */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Class Performance Trends</h2>
          <PerformanceTrends attempts={attempts} />
        </div>

        {/* Attempts Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Student Attempts</h2>
            <p className="text-sm text-gray-500 mt-1">
              {completedAttempts.length} completed • {attempts.length - completedAttempts.length} in progress
            </p>
          </div>

          {attempts.length === 0 ? (
            <div className="p-12 text-center">
              <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">No attempts yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Started
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {attempts.map((attempt) => {
                    const percentage = attempt.isSubmitted
                      ? Math.round((attempt.totalScore / attempt.maxScore) * 100)
                      : 0;
                    const timeTaken = attempt.submittedAt
                      ? Math.round((new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 1000 / 60)
                      : null;

                    return (
                      <tr key={attempt.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-indigo-600" />
                            </div>
                            <span className="font-medium text-gray-800">{attempt.studentName || 'Student'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <Calendar className="w-4 h-4" />
                            {new Date(attempt.startedAt).toLocaleDateString()}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {attempt.isSubmitted ? (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                              Completed
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-semibold rounded-full">
                              In Progress
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {attempt.isSubmitted ? (
                            <div className="flex items-center gap-2">
                              <Award className="w-4 h-4 text-gray-400" />
                              <span className={`font-bold px-2 py-1 rounded ${getScoreColor(percentage)}`}>
                                {percentage}%
                              </span>
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {timeTaken !== null ? (
                            <div className="flex items-center gap-1 text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              {timeTaken} min
                            </div>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => navigate(`/teacher/attempt/${attempt.id}`)}
                            className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 font-medium text-sm"
                          >
                            <Eye className="w-4 h-4" />
                            View Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
