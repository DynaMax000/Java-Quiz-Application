import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { attemptAPI, quizAPI } from '../api/api';

export default function QuizResults() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [quizId]);

  const loadData = async () => {
    try {
      const [quizRes, attemptsRes] = await Promise.all([
        quizAPI.getById(quizId),
        attemptAPI.getQuizAttempts(quizId),
      ]);
      setQuiz(quizRes.data);
      setAttempts(attemptsRes.data.filter(a => a.isSubmitted));
    } catch (error) {
      alert('Failed to load results');
      navigate('/teacher/dashboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  const stats = {
    total: attempts.length,
    avgScore: attempts.length > 0
      ? (attempts.reduce((sum, a) => sum + a.totalScore, 0) / attempts.length).toFixed(1)
      : 0,
    maxScore: quiz.questions.reduce((sum, q) => sum + q.marks, 0),
    passRate: attempts.length > 0
      ? ((attempts.filter(a => (a.totalScore / a.maxScore) >= 0.7).length / attempts.length) * 100).toFixed(1)
      : 0,
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800">{quiz.title} - Results</h1>
            <button
              onClick={() => navigate('/teacher/dashboard')}
              className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
            >
              Back to Dashboard
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-blue-50 p-6 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Attempts</div>
              <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Average Score</div>
              <div className="text-3xl font-bold text-green-600">
                {stats.avgScore}/{stats.maxScore}
              </div>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Pass Rate</div>
              <div className="text-3xl font-bold text-purple-600">{stats.passRate}%</div>
            </div>
            <div className="bg-orange-50 p-6 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Completion</div>
              <div className="text-3xl font-bold text-orange-600">100%</div>
            </div>
          </div>

          {attempts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No submissions yet</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Percentage</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Submitted</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Time Taken</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {attempts.map((attempt) => {
                    const percentage = (attempt.totalScore / attempt.maxScore) * 100;
                    const timeTaken = Math.round(
                      (new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 60000
                    );

                    return (
                      <tr key={attempt.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">{attempt.studentName}</td>
                        <td className="px-6 py-4 font-medium">
                          {attempt.totalScore}/{attempt.maxScore}
                        </td>
                        <td className="px-6 py-4">{percentage.toFixed(1)}%</td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            percentage >= 70 
                              ? 'bg-green-100 text-green-800' 
                              : percentage >= 50 
                              ? 'bg-yellow-100 text-yellow-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {percentage >= 70 ? 'Pass' : percentage >= 50 ? 'Fair' : 'Fail'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">
                          {new Date(attempt.submittedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600">{timeTaken} min</td>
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
