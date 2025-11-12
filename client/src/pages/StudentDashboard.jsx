import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, Clock, BarChart3, Play, Eye, Award, FileText, GraduationCap, TrendingUp, Search, X, Filter, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { quizAPI, attemptAPI } from '../api/api';
import { notify } from '../components/Notification';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmDialog from '../components/ConfirmDialog';
import PerformanceTrends from '../components/PerformanceTrends';
import { useDebounce } from '../hooks';
import { useDocumentTitle, SkipToContent } from '../utils/accessibility';

export default function StudentDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available'); // 'available', 'attempts', 'progress'
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, quiz: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useDocumentTitle('Student Dashboard');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [quizzesRes, attemptsRes] = await Promise.all([
        quizAPI.getAll(),
        attemptAPI.getMyAttempts(),
      ]);
      setQuizzes(quizzesRes.data);
      setAttempts(attemptsRes.data);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartQuiz = async (quizId) => {
    try {
      const response = await attemptAPI.startQuiz(quizId);
      navigate(`/student/quiz/${quizId}`, { state: { attemptId: response.data.id, startedAt: response.data.startedAt } });
    } catch (error) {
      notify.error(error.response?.data?.error || 'Failed to start quiz. Please try again.');
    }
  };

  const openConfirmDialog = (quiz) => {
    setConfirmDialog({ isOpen: true, quiz });
  };

  const closeConfirmDialog = () => {
    setConfirmDialog({ isOpen: false, quiz: null });
  };

  const confirmStartQuiz = () => {
    if (confirmDialog.quiz) {
      handleStartQuiz(confirmDialog.quiz.id);
    }
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      EASY: 'bg-green-100 text-green-700 border-green-200',
      MEDIUM: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      HARD: 'bg-red-100 text-red-700 border-red-200',
    };
    return colors[difficulty] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  // Filter + sort quizzes based on search and difficulty (latest first)
  const filteredQuizzes = useMemo(() => {
    const byFilter = quizzes.filter(quiz => {
      const matchesSearch = quiz.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           quiz.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      const matchesDifficulty = filterDifficulty === 'ALL' || quiz.difficulty === filterDifficulty;
      return matchesSearch && matchesDifficulty;
    });
    const getTime = (q) => new Date(q.updatedAt || q.createdAt || 0).getTime();
    return byFilter.sort((a,b) => getTime(b) - getTime(a));
  }, [quizzes, debouncedSearchTerm, filterDifficulty]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-linear-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div className="h-8 bg-gray-200 rounded w-32 animate-pulse"></div>
              </div>
              <div className="h-10 bg-gray-200 rounded w-24 animate-pulse"></div>
            </div>
          </div>
        </nav>
        
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-24 mb-3"></div>
                <div className="h-8 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <LoadingSkeleton key={i} type="card" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SkipToContent />
      {/* Header */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-linear-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Student Portal</h1>
                <p className="text-sm text-gray-500">Welcome back, {user?.name}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg transition-colors font-medium"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8" id="main-content">
        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Quizzes</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{quizzes.length}</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-lg">
                <BookOpen className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {new Set(attempts.filter(a => a.isSubmitted).map(a => a.quizId)).size}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Score</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {attempts.filter(a => a.isSubmitted).length > 0
                    ? Math.round(
                        attempts
                          .filter(a => a.isSubmitted)
                          .reduce((acc, a) => acc + (a.totalScore / a.maxScore) * 100, 0) /
                          attempts.filter(a => a.isSubmitted).length
                      )
                    : 0}
                  %
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Upcoming</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {quizzes.filter(q => !attempts.some(a => a.quizId === q.id)).length}
                </p>
              </div>
              <div className="bg-orange-100 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Upcoming Quizzes Section */}
        {quizzes.filter(q => !attempts.some(a => a.quizId === q.id)).length > 0 && (
          <div className="bg-linear-to-r from-indigo-50 to-purple-50 rounded-xl shadow-sm border border-indigo-100 p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-indigo-100 p-2 rounded-lg">
                <Clock className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">Upcoming Quizzes</h2>
                <p className="text-sm text-gray-600">New quizzes you haven't attempted yet</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {quizzes
                .filter(q => !attempts.some(a => a.quizId === q.id))
                // Sort latest posted to oldest using updatedAt then createdAt
                .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
                .slice(0, 3)
                .map((quiz) => (
                  <div
                    key={quiz.id}
                    className="bg-white rounded-lg p-4 border border-indigo-200 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-sm font-bold text-gray-800 line-clamp-1 flex-1">{quiz.title}</h3>
                      {quiz.difficulty && (
                        <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border shrink-0 ml-2 ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-3 text-xs text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <FileText className="w-3 h-3" />
                        <span>{quiz.questions?.length || 0} Q's</span>
                      </div>
                      {quiz.durationMinutes > 0 && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{quiz.durationMinutes} min</span>
                        </div>
                      )}
                    </div>
                    
                    <button
                      onClick={() => openConfirmDialog(quiz)}
                      className="w-full bg-linear-to-r from-indigo-600 to-purple-600 text-white py-2 px-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold flex items-center justify-center gap-2 text-xs"
                    >
                      <Play className="w-3 h-3" />
                      Start Quiz
                    </button>
                  </div>
                ))}
            </div>
            
            {quizzes.filter(q => !attempts.some(a => a.quizId === q.id)).length > 3 && (
              <div className="mt-4 text-center">
                <button
                  onClick={() => setActiveTab('available')}
                  className="text-indigo-600 hover:text-indigo-700 font-semibold text-sm"
                >
                  View all {quizzes.filter(q => !attempts.some(a => a.quizId === q.id)).length} upcoming quizzes →
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('available')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'available'
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Play className="w-5 h-5" />
                Available Quizzes
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'history'
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <FileText className="w-5 h-5" />
                My Attempts ({attempts.length})
              </button>
              <button
                onClick={() => setActiveTab('progress')}
                className={`flex-1 px-6 py-4 font-semibold transition-colors flex items-center justify-center gap-2 ${
                  activeTab === 'progress'
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <TrendingUp className="w-5 h-5" />
                My Progress
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'available' && (
              <>
                {/* Search and Filter */}
                {quizzes.length > 0 && (
                  <div className="mb-6">
                    <div className="flex flex-col sm:flex-row gap-3">
                      {/* Search Bar */}
                      <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search quizzes..."
                          className="w-full pl-10 pr-10 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                        />
                        {searchTerm && (
                          <button
                            onClick={() => setSearchTerm('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label="Clear search"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        )}
                      </div>

                      {/* Difficulty Filter */}
                      <select
                        value={filterDifficulty}
                        onChange={(e) => setFilterDifficulty(e.target.value)}
                        className="px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-white font-medium text-gray-700"
                      >
                        <option value="ALL">All Levels</option>
                        <option value="EASY">Easy</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HARD">Hard</option>
                      </select>
                    </div>

                    {/* Results Count */}
                    {(searchTerm || filterDifficulty !== 'ALL') && (
                      <div className="mt-3 text-sm text-gray-600">
                        <Filter className="w-4 h-4 inline mr-1" />
                        Showing <span className="font-semibold text-indigo-600">{filteredQuizzes.length}</span> of {quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {quizzes.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                      <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 font-medium">No quizzes available at the moment</p>
                    </div>
                  ) : filteredQuizzes.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                      <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 font-medium">No quizzes match your search</p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setFilterDifficulty('ALL');
                        }}
                        className="mt-3 text-indigo-600 hover:text-indigo-700 font-semibold"
                      >
                        Clear Filters
                      </button>
                    </div>
                  ) : (
                    filteredQuizzes.map((quiz) => {
                      // Check if user has attempted this quiz
                      const userAttempts = attempts.filter(a => a.quizId === quiz.id);
                      const hasAttempted = userAttempts.length > 0;
                      // Sort attempts latest-first
                      const sortedAttempts = [...userAttempts].sort((a,b) => new Date(b.startedAt) - new Date(a.startedAt));
                      const lastAttempt = hasAttempted ? sortedAttempts[0] : null;
                      const activeAttempt = sortedAttempts.find(a => !a.isSubmitted);
                      const canResume = !!activeAttempt;
                      const canRetake = (!canResume) && (quiz.allowReattempt !== false);
                      
                      return (
                    <div
                      key={quiz.id}
                      className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow flex flex-col h-full"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <h3 className="text-base font-bold text-gray-800 line-clamp-2 flex-1 min-h-12">{quiz.title}</h3>
                        {quiz.difficulty && (
                          <span className={`px-2 py-0.5 text-xs font-semibold rounded-md border shrink-0 ml-2 ${getDifficultyColor(quiz.difficulty)}`}>
                            {quiz.difficulty}
                          </span>
                        )}
                      </div>
                      
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-10">{quiz.description}</p>
                      
                      <div className="space-y-1.5 mb-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <FileText className="w-4 h-4 text-indigo-500" />
                          <span>{quiz.questions?.length || 0} Questions</span>
                        </div>
                        {quiz.durationMinutes > 0 && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="w-4 h-4 text-indigo-500" />
                            <span>{quiz.durationMinutes} Minutes</span>
                        </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <BarChart3 className="w-4 h-4 text-indigo-500" />
                          <span>Max Score: {quiz.questions?.reduce((sum, q) => sum + (q.marks || 0), 0) || 0}</span>
                        </div>
                      </div>
                      
                      {/* Attempt Status */}
                      <div className="min-h-22 mb-3">
                        {hasAttempted && (
                        <div className={`p-2.5 rounded-lg text-sm ${
                          canRetake 
                            ? 'bg-blue-50 border border-blue-200' 
                            : 'bg-amber-50 border border-amber-200'
                        }`}>
                          <div className="flex items-start gap-2">
                            <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${
                              canRetake ? 'text-blue-600' : 'text-amber-600'
                            }`} />
                            <div className="flex-1 min-w-0">
                              <p className={`font-semibold ${
                                canRetake ? 'text-blue-800' : 'text-amber-800'
                              }`}>
                                {canRetake ? 'Previously Attempted' : 'Already Completed'}
                              </p>
                              <p className={`text-xs mt-0.5 ${
                                canRetake ? 'text-blue-700' : 'text-amber-700'
                              }`}>
                                {lastAttempt && (
                                  <>
                                    Last attempt: {new Date(lastAttempt.startedAt).toLocaleDateString()}
                                    {lastAttempt.isSubmitted && (
                                      <> • Score: {Math.round((lastAttempt.totalScore / lastAttempt.maxScore) * 100)}%</>
                                    )}
                                  </>
                                )}
                              </p>
                              {quiz.allowReattempt === false && (
                                <p className="text-xs mt-1 text-amber-700">
                                  Reattempts not allowed for this quiz
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                        )}
                      </div>
                      
                      <button
                        onClick={() => (canResume ? navigate(`/student/quiz/${quiz.id}`, { state: { attemptId: activeAttempt.id, startedAt: activeAttempt.startedAt } }) : openConfirmDialog(quiz))}
                        disabled={!canResume && !canRetake}
                        className={`mt-auto w-full py-2.5 px-4 rounded-lg transition-all font-semibold flex items-center justify-center gap-2 shadow-md text-sm ${
                          canResume || canRetake
                            ? 'bg-linear-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <Play className="w-4 h-4" />
                        {canResume ? 'Resume Quiz' : hasAttempted ? 'Retake Quiz' : 'Start Quiz'}
                      </button>
                    </div>
                    );
                  })
                )}
              </div>
              </>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                {attempts.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No quiz attempts yet</p>
                    <p className="text-sm text-gray-400 mt-2">Start a quiz to see your results here</p>
                  </div>
                ) : (
                  [...attempts].sort((a,b) => new Date(b.startedAt) - new Date(a.startedAt)).map((attempt) => {
                    const percentage = Math.round((attempt.totalScore / attempt.maxScore) * 100);
                    const timeTakenMs = attempt.isSubmitted && attempt.submittedAt && attempt.startedAt
                      ? (new Date(attempt.submittedAt) - new Date(attempt.startedAt))
                      : null;
                    const timeTakenText = timeTakenMs != null ? `${Math.floor(timeTakenMs/60000)}m ${Math.floor((timeTakenMs%60000)/1000)}s` : null;
                    return (
                      <div
                        key={attempt.id}
                        className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-bold text-gray-800 mb-1">{attempt.quizTitle}</h3>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                              <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                <span>{new Date(attempt.startedAt).toLocaleDateString()}</span>
                              </div>
                              {attempt.isSubmitted && (
                                <div className="flex items-center gap-1">
                                  <Award className="w-4 h-4" />
                                  <span className={`font-semibold ${getScoreColor(percentage)}`}>
                                    {attempt.totalScore}/{attempt.maxScore} ({percentage}%)
                                  </span>
                                  {timeTakenText && (
                                    <span className="ml-3 text-gray-500">• {timeTakenText}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {!attempt.isSubmitted && (
                              <>
                                <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm font-semibold rounded-lg">
                                  In Progress
                                </span>
                                <button
                                  onClick={() => navigate(`/student/quiz/${attempt.quizId}`, { state: { attemptId: attempt.id, startedAt: attempt.startedAt } })}
                                  className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-4 py-2 rounded-lg transition-colors font-medium"
                                >
                                  <Play className="w-4 h-4" /> Resume
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => navigate(`/student/result/${attempt.id}`)}
                              className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-4 py-2 rounded-lg transition-colors font-medium"
                            >
                              <Eye className="w-4 h-4" />
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* Progress Tab */}
            {activeTab === 'progress' && (
              <div>
                <PerformanceTrends attempts={attempts} studentId={user?.userId} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeConfirmDialog}
        onConfirm={confirmStartQuiz}
        title="Start Quiz?"
        message={`Are you sure you want to start "${confirmDialog.quiz?.title}"? ${
          confirmDialog.quiz?.durationMinutes > 0 
            ? `You will have ${confirmDialog.quiz.durationMinutes} minutes to complete it.` 
            : 'Make sure you have enough time to complete it.'
        }`}
        confirmText="Start Quiz"
        cancelText="Cancel"
        type="info"
      />
    </div>
  );
}
