import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Plus, Edit, Trash2, Download, BarChart3, Clock, FileText, GraduationCap, BookOpen, Shuffle, Search, X, Copy, RotateCcw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { quizAPI } from '../api/api';
import { notify } from '../components/Notification';
import LoadingSkeleton from '../components/LoadingSkeleton';
import ConfirmDialog from '../components/ConfirmDialog';
import { useDebounce } from '../hooks';
import { useDocumentTitle, SkipToContent } from '../utils/accessibility';

export default function TeacherDashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, quiz: null });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  
  const debouncedSearchTerm = useDebounce(searchTerm, 300);

  useDocumentTitle('Teacher Dashboard');

  useEffect(() => {
    loadQuizzes();
  }, [user]);

  const loadQuizzes = async () => {
    try {
      const response = await quizAPI.getAll(user.userId);
      setQuizzes(response.data.filter(q => q.teacherId === user.userId));
    } catch (error) {
      console.error('Failed to load quizzes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await quizAPI.delete(id);
      setQuizzes(quizzes.filter((q) => q.id !== id));
      notify.success('Quiz deleted successfully');
    } catch (error) {
      notify.error('Failed to delete quiz. Please try again.');
    }
  };

  const openDeleteDialog = (quiz) => {
    setConfirmDialog({ isOpen: true, quiz });
  };

  const closeDeleteDialog = () => {
    setConfirmDialog({ isOpen: false, quiz: null });
  };

  const confirmDelete = () => {
    if (confirmDialog.quiz) {
      handleDelete(confirmDialog.quiz.id);
    }
  };

  const handleExport = async (id, title) => {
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
    } catch (error) {
      notify.error('Failed to export results. Please try again.');
    }
  };

  const handleDuplicate = async (quiz) => {
    try {
      const duplicatedQuiz = {
        ...quiz,
        id: undefined,
        title: `${quiz.title} (Copy)`,
        createdAt: undefined,
        updatedAt: undefined,
      };
      
      const response = await quizAPI.create(duplicatedQuiz);
      setQuizzes([response.data, ...quizzes]);
      notify.success('Quiz duplicated successfully');
    } catch (error) {
      notify.error('Failed to duplicate quiz. Please try again.');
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

  // Filter, search, and sort quizzes (latest posted first)
  const filteredQuizzes = useMemo(() => {
    const filtered = quizzes.filter(quiz => {
      const matchesSearch = quiz.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
                           quiz.description.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      const matchesDifficulty = filterDifficulty === 'ALL' || quiz.difficulty === filterDifficulty;
      return matchesSearch && matchesDifficulty;
    });
    const getTime = (q) => new Date(q.updatedAt || q.createdAt || 0).getTime();
    return filtered.sort((a, b) => getTime(b) - getTime(a));
  }, [quizzes, debouncedSearchTerm, filterDifficulty]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SkipToContent />
        <nav className="bg-white border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="bg-linear-to-br from-indigo-500 to-purple-600 p-2 rounded-lg">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div className="h-8 bg-gray-200 rounded w-32 animate-pulse"></div>
              </div>
              <div className="h-10 bg-gray-200 rounded w-32 animate-pulse"></div>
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
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                <h1 className="text-xl font-bold text-gray-800">Teacher Portal</h1>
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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
                <p className="text-sm font-medium text-gray-600">Total Questions</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">
                  {quizzes.reduce((sum, q) => sum + (q.questions?.length || 0), 0)}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <FileText className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Quizzes</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{quizzes.length}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Header with Create Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Quizzes</h2>
          <div className="flex gap-3">
            <button
              onClick={() => navigate('/teacher/question-bank')}
              className="flex items-center gap-2 bg-white border-2 border-indigo-200 text-indigo-700 px-6 py-3 rounded-lg hover:bg-indigo-50 transition-all font-semibold"
            >
              <FileText className="w-5 h-5" />
              Question Bank
            </button>
            <button
              onClick={() => navigate('/teacher/quiz/create')}
              className="flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl font-semibold"
            >
              <Plus className="w-5 h-5" />
              Create New Quiz
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        {quizzes.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search Bar */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search quizzes by title or description..."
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
                <option value="ALL">All Difficulties</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>

            {/* Results Count */}
            {(searchTerm || filterDifficulty !== 'ALL') && (
              <div className="mt-3 text-sm text-gray-600">
                Found <span className="font-semibold text-indigo-600">{filteredQuizzes.length}</span> quiz{filteredQuizzes.length !== 1 ? 'es' : ''}
                {searchTerm && <span> matching "{searchTerm}"</span>}
                {filterDifficulty !== 'ALL' && <span> ({filterDifficulty})</span>}
              </div>
            )}
          </div>
        )}

        {/* Quizzes List */}
        {quizzes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
            <div className="bg-indigo-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <BookOpen className="w-10 h-10 text-indigo-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Quizzes Yet</h3>
            <p className="text-gray-500 mb-6">Create your first quiz to get started with assessments</p>
            <button
              onClick={() => navigate('/teacher/quiz/create')}
              className="inline-flex items-center gap-2 bg-linear-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all font-semibold shadow-lg"
            >
              <Plus className="w-5 h-5" />
              Create Your First Quiz
            </button>
          </div>
        ) : filteredQuizzes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center border border-gray-200">
            <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">No Quizzes Found</h3>
            <p className="text-gray-500 mb-4">
              No quizzes match your search criteria
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setFilterDifficulty('ALL');
              }}
              className="text-indigo-600 hover:text-indigo-700 font-semibold"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredQuizzes.map((quiz) => (
              <div key={quiz.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-start gap-3 mb-3">
                      <h3 className="text-xl font-bold text-gray-800 flex-1">{quiz.title}</h3>
                      {quiz.difficulty && (
                        <span className={`px-3 py-1 text-xs font-semibold rounded-lg border ${getDifficultyColor(quiz.difficulty)}`}>
                          {quiz.difficulty}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-600 mb-4">{quiz.description}</p>
                    
                    <div className="flex flex-wrap gap-4 text-sm">
                      <div className="flex items-center gap-2 text-gray-600">
                        <FileText className="w-4 h-4 text-indigo-500" />
                        <span className="font-medium">{quiz.questions?.length || 0} Questions</span>
                      </div>
                      
                      {quiz.durationMinutes > 0 && (
                        <div className="flex items-center gap-2 text-gray-600">
                          <Clock className="w-4 h-4 text-indigo-500" />
                          <span className="font-medium">{quiz.durationMinutes} Minutes</span>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-2 text-gray-600">
                        <BarChart3 className="w-4 h-4 text-indigo-500" />
                        <span className="font-medium">
                          Max Score: {quiz.questions?.reduce((sum, q) => sum + (q.marks || 0), 0) || 0}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <RotateCcw className={`w-4 h-4 ${quiz.allowReattempt ? 'text-green-600' : 'text-gray-400'}`} />
                        <span className="font-medium">
                          {quiz.allowReattempt ? 'Reattempts On' : 'Reattempts Off'}
                        </span>
                      </div>
                      
                      {quiz.randomizeQuestions && (
                        <div className="flex items-center gap-2 text-indigo-600">
                          <Shuffle className="w-4 h-4" />
                          <span className="font-medium">Randomized</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    <button
                      onClick={() => navigate(`/teacher/quiz/edit/${quiz.id}`)}
                      className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-lg transition-colors font-medium"
                    >
                      <Edit className="w-4 h-4" />
                      Edit
                    </button>
                    
                    <button
                      onClick={() => navigate(`/teacher/quiz/${quiz.id}/results`)}
                      className="flex items-center gap-2 bg-green-50 hover:bg-green-100 text-green-600 px-4 py-2 rounded-lg transition-colors font-medium"
                    >
                      <BarChart3 className="w-4 h-4" />
                      Results
                    </button>

                    <button
                      onClick={() => handleDuplicate(quiz)}
                      className="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-4 py-2 rounded-lg transition-colors font-medium"
                      title="Duplicate quiz"
                    >
                      <Copy className="w-4 h-4" />
                      Duplicate
                    </button>
                    
                    <button
                      onClick={() => handleExport(quiz.id, quiz.title)}
                      className="flex items-center gap-2 bg-purple-50 hover:bg-purple-100 text-purple-600 px-4 py-2 rounded-lg transition-colors font-medium"
                    >
                      <Download className="w-4 h-4" />
                      Export
                    </button>
                    {/* Removed non-functional Reattempts button */}
                    
                    <button
                      onClick={() => openDeleteDialog(quiz)}
                      className="flex items-center gap-2 bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg transition-colors font-medium"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        onClose={closeDeleteDialog}
        onConfirm={confirmDelete}
        title="Delete Quiz?"
        message={`Are you sure you want to delete "${confirmDialog.quiz?.title}"? This action cannot be undone and all associated attempts will be lost.`}
        confirmText="Delete Quiz"
        cancelText="Cancel"
        type="danger"
      />
    </div>
  );
}
