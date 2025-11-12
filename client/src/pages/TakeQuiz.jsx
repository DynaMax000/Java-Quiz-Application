import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Clock, AlertTriangle, Save, Send, ArrowLeft, CheckCircle2, Circle, ChevronLeft, ChevronRight, Menu, X, CloudUpload, Keyboard } from 'lucide-react';
import { quizAPI, attemptAPI } from '../api/api';
import { notify } from '../components/Notification';
import { useLocalStorage, useKeyboardShortcuts } from '../hooks';
import { useDocumentTitle, useScreenReaderAnnouncement, useFocusTrap } from '../utils/accessibility';
import ConfirmDialog from '../components/ConfirmDialog';

export default function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [showNavPanel, setShowNavPanel] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [paused, setPaused] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const shortcutsModalRef = useRef(null);
  const submitHandlerRef = useRef(null);
  const autoSubmittedRef = useRef(false);
  const pausedRef = useRef(false);
  useEffect(() => { pausedRef.current = paused; }, [paused]);

  // Use local storage to persist answers in case of browser crash
  const [cachedAnswers, setCachedAnswers] = useLocalStorage(`quiz_${quizId}_answers`, {});
  
  // Accessibility
  const announce = useScreenReaderAnnouncement();
  useDocumentTitle(quiz?.title ? `Taking: ${quiz.title}` : 'Taking Quiz');
  useFocusTrap(showShortcuts, shortcutsModalRef);

  // Keyboard shortcuts
  useKeyboardShortcuts([
    {
      key: 'ArrowRight',
      callback: () => {
        if (currentQuestion < (quiz?.questions?.length || 0) - 1) {
          setCurrentQuestion(prev => prev + 1);
        }
      },
    },
    {
      key: 'ArrowLeft',
      callback: () => {
        if (currentQuestion > 0) {
          setCurrentQuestion(prev => prev - 1);
        }
      },
    },
    {
      key: 's',
      ctrl: true,
      callback: () => autoSave(),
    },
    {
      key: '?',
      shift: true,
      callback: () => setShowShortcuts(prev => !prev),
    },
  ]);

  // Close shortcuts modal on Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && showShortcuts) {
        setShowShortcuts(false);
        announce('Keyboard shortcuts dialog closed', 'polite');
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [showShortcuts]);

  // Load cached answers on mount
  useEffect(() => {
    if (Object.keys(cachedAnswers).length > 0) {
      setAnswers(cachedAnswers);
    }
  }, []);

  useEffect(() => {
    loadQuiz();
  }, [quizId]);

  // Initialize / resume timer based on existing attempt start time (if provided via location.state)
  useEffect(() => {
    if (!quiz) return;
    if (quiz.durationMinutes <= 0) return;
    const attemptStartedAt = location.state?.startedAt; // pass this when resuming
    if (attemptStartedAt) {
      const started = new Date(attemptStartedAt).getTime();
      const now = Date.now();
      const totalMs = quiz.durationMinutes * 60 * 1000;
      const elapsed = Math.max(0, now - started);
      const remaining = Math.max(0, Math.floor((totalMs - elapsed) / 1000));
      setTimeRemaining(remaining);
    } else {
      // Fresh attempt
      setTimeRemaining(quiz.durationMinutes * 60);
    }
  }, [quiz, location.state]);

  // Timer countdown
  useEffect(() => {
    if (paused) return;
    if (timeRemaining === null || timeRemaining <= 0) return;
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        // Do not tick down while paused (guards race between interval and pause toggle)
        if (pausedRef.current) return prev;
        if (prev <= 1) {
          if (submitHandlerRef.current && !autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            submitHandlerRef.current(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeRemaining, paused]);

  const togglePause = () => {
    autoSave();
    setPaused(p => !p);
  };

  // Auto-save function
  const autoSave = useCallback(async () => {
    if (quiz && Object.keys(answers).length > 0) {
      setIsSaving(true);
      try {
        await attemptAPI.autosave(quizId, answers);
        setLastSaved(new Date());
        setCachedAnswers(answers); // Save to localStorage too
        announce('Progress saved automatically', 'polite');
      } catch (error) {
        console.error('Autosave failed:', error);
      } finally {
        setIsSaving(false);
      }
    }
  }, [quiz, answers, quizId, setCachedAnswers]);

  // Auto-save every 30 seconds
  useEffect(() => {
    if (quiz && Object.keys(answers).length > 0) {
      const autoSaveInterval = setInterval(autoSave, 30000);
      return () => clearInterval(autoSaveInterval);
    }
  }, [quiz, answers, autoSave]);

  // Save answers to localStorage on every change
  useEffect(() => {
    if (Object.keys(answers).length > 0) {
      setCachedAnswers(answers);
    }
  }, [answers, setCachedAnswers]);

  const loadQuiz = async () => {
    try {
      const response = await quizAPI.getById(quizId);
      setQuiz(response.data);
    } catch (error) {
      notify.error('Failed to load quiz. Redirecting to dashboard...');
      setTimeout(() => navigate('/student/dashboard'), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionText, answer) => {
    setAnswers((prev) => ({
      ...prev,
      [questionText]: answer,
    }));
    announce(`Answer selected: ${answer}`, 'polite');
  };

  const handleSubmit = async (autoSubmit = false) => {
    if (submitting) return;
    // If triggered manually (not auto-submit), we assume confirmation dialog handled it

    setSubmitting(true);
    announce('Submitting quiz...', 'assertive');
    try {
      const response = await attemptAPI.submitQuiz(quizId, answers);
      notify.success('Quiz submitted successfully!');
      announce('Quiz submitted successfully! Redirecting to results...', 'assertive');
      navigate(`/student/result/${response.data.id}`);
    } catch (error) {
      notify.error(error.response?.data?.error || 'Failed to submit quiz. Please try again.');
      announce('Failed to submit quiz', 'assertive');
      setSubmitting(false);
    }
  };

  // Store handleSubmit in ref for timer access
  submitHandlerRef.current = handleSubmit;

  // If the quiz opens with 0 remaining (expired while away), auto-submit once
  useEffect(() => {
    if (quiz?.durationMinutes > 0 && timeRemaining === 0 && !autoSubmittedRef.current) {
      if (submitHandlerRef.current) {
        autoSubmittedRef.current = true;
        submitHandlerRef.current(true);
      }
    }
  }, [timeRemaining, quiz]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAnsweredCount = () => {
    return Object.keys(answers).filter(key => answers[key]).length;
  };

  const isAnswered = (questionText) => {
    return answers[questionText] !== undefined && answers[questionText] !== '';
  };

  const goToQuestion = (index) => {
    setCurrentQuestion(index);
    setShowNavPanel(false);
  };

  const nextQuestion = () => {
    if (currentQuestion < (quiz?.questions?.length || 0) - 1) {
      setCurrentQuestion(currentQuestion + 1);
      announce(`Question ${currentQuestion + 2} of ${quiz?.questions?.length || 0}`, 'polite');
    }
  };

  const prevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      announce(`Question ${currentQuestion} of ${quiz?.questions?.length || 0}`, 'polite');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-sm font-medium">Loading quiz...</p>
        </div>
      </div>
    );
  }

  const currentQ = quiz?.questions?.[currentQuestion];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowLeaveConfirm(true)}
                className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold text-gray-800">{quiz.title}</h1>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                  <span>{getAnsweredCount()} / {quiz.questions?.length || 0} answered</span>
                  {lastSaved && (
                    <span className="flex items-center gap-1 text-green-600">
                      <Save className="w-3 h-3" />
                      Saved {new Date(lastSaved).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowShortcuts(true)}
                className="hidden sm:flex items-center gap-1.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors text-sm"
                title="Keyboard Shortcuts (Shift + ?)"
              >
                <Keyboard className="w-4 h-4" />
                <span>Shortcuts</span>
              </button>
              <button
                onClick={() => setShowNavPanel(!showNavPanel)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
              {isSaving && (
                <div className="flex items-center gap-1.5 text-blue-600 text-sm">
                  <CloudUpload className="w-4 h-4 animate-pulse" />
                  <span className="hidden sm:inline">Saving...</span>
                </div>
              )}
              {timeRemaining !== null && timeRemaining >= 0 && (
                <div className="flex items-center gap-2">
                  <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-bold text-sm ${
                    timeRemaining < 60 
                      ? 'bg-red-100 text-red-600' 
                      : timeRemaining < 300
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-indigo-100 text-indigo-600'
                  }`}>
                    <Clock className="w-4 h-4" />
                    {formatTime(timeRemaining)}
                  </div>
                  {timeRemaining > 0 && (
                    <button
                      onClick={togglePause}
                      className={`px-3 py-1.5 rounded-lg font-semibold text-sm transition-colors ${paused ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'} hover:opacity-90`}
                      aria-pressed={paused}
                    >
                      {paused ? 'Resume' : 'Pause'}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {timeRemaining !== null && timeRemaining < 60 && timeRemaining > 0 && (
            <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-2 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 font-medium">
                Less than 1 minute remaining! The quiz will auto-submit when time expires.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Question Navigation Panel - Desktop */}
        <div className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-20 bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-3">Questions</h3>
            <div className="grid grid-cols-5 gap-2 mb-4">
              {quiz.questions?.map((q, index) => (
                <button
                  key={index}
                  onClick={() => goToQuestion(index)}
                  className={`aspect-square rounded-lg text-sm font-semibold transition-all ${
                    index === currentQuestion
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-300'
                      : isAnswered(q.text)
                      ? 'bg-green-100 text-green-700 hover:bg-green-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-indigo-600"></div>
                <span className="text-gray-600">Current</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-green-100"></div>
                <span className="text-gray-600">Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-gray-100"></div>
                <span className="text-gray-600">Not answered</span>
              </div>
            </div>
          </div>
        </div>

        {/* Question Navigation Panel - Mobile */}
        {showNavPanel && (
          <div className="lg:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setShowNavPanel(false)}>
            <div className="absolute right-0 top-0 h-full w-80 bg-white shadow-xl p-4" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Questions</h3>
                <button 
                  onClick={() => setShowNavPanel(false)} 
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Close navigation panel"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="grid grid-cols-5 gap-2 mb-4">
                {quiz.questions?.map((q, index) => (
                  <button
                    key={index}
                    onClick={() => goToQuestion(index)}
                    className={`aspect-square rounded-lg text-sm font-semibold transition-all ${
                      index === currentQuestion
                        ? 'bg-indigo-600 text-white ring-2 ring-indigo-300'
                        : isAnswered(q.text)
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {index + 1}
                  </button>
                ))}
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-indigo-600"></div>
                  <span className="text-gray-600">Current</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-green-100"></div>
                  <span className="text-gray-600">Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-gray-100"></div>
                  <span className="text-gray-600">Not answered</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Quiz Info Card */}
          <div className="bg-linear-to-r from-indigo-500 to-purple-600 rounded-lg shadow-sm p-4 mb-6 text-white">
            <h2 className="text-xl font-bold mb-1">{quiz.title}</h2>
            <p className="text-indigo-100 text-sm mb-3">{quiz.description}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-white/20 px-2.5 py-1 rounded-md">
                {quiz.questions?.length || 0} Questions
              </span>
              {quiz.durationMinutes > 0 && (
                <span className="bg-white/20 px-2.5 py-1 rounded-md">
                  {quiz.durationMinutes} Minutes
                </span>
              )}
              <span className="bg-white/20 px-2.5 py-1 rounded-md">
                Total: {quiz.questions?.reduce((sum, q) => sum + (q.marks || 0), 0) || 0} marks
              </span>
            </div>
          </div>

          {/* Current Question */}
          {currentQ && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-start gap-3 mb-4">
                <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                  isAnswered(currentQ.text)
                    ? 'bg-green-100 text-green-700'
                    : 'bg-indigo-100 text-indigo-700'
                }`}>
                  {currentQuestion + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-semibold text-gray-800">
                      {currentQ.text}
                    </h3>
                    <span className="inline-flex items-center bg-indigo-100 text-indigo-700 text-xs font-medium px-2.5 py-1 rounded-md">
                      {currentQ.marks} {currentQ.marks > 1 ? 'marks' : 'mark'}
                    </span>
                  </div>
                </div>
              </div>

              {currentQ.type === 'MULTIPLE_CHOICE' && (
                <div className="space-y-2.5 ml-11">
                  {currentQ.options?.map((option, optIndex) => {
                    const isSelected = answers[currentQ.text] === option;
                    return (
                      <label 
                        key={optIndex} 
                        className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="shrink-0">
                          {isSelected ? (
                            <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <input
                          type="radio"
                          name={`question-${currentQuestion}`}
                          value={option}
                          checked={isSelected}
                          onChange={(e) => handleAnswerChange(currentQ.text, e.target.value)}
                          className="sr-only"
                        />
                        <span className={`flex-1 text-sm ${isSelected ? 'text-indigo-900 font-medium' : 'text-gray-700'}`}>
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'TRUE_FALSE' && (
                <div className="space-y-2.5 ml-11">
                  {['True', 'False'].map((option) => {
                    const isSelected = answers[currentQ.text] === option;
                    return (
                      <label 
                        key={option} 
                        className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                        }`}
                      >
                        <div className="shrink-0">
                          {isSelected ? (
                            <CheckCircle2 className="w-5 h-5 text-indigo-600" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <input
                          type="radio"
                          name={`question-${currentQuestion}`}
                          value={option}
                          checked={isSelected}
                          onChange={(e) => handleAnswerChange(currentQ.text, e.target.value)}
                          className="sr-only"
                        />
                        <span className={`flex-1 text-sm ${isSelected ? 'text-indigo-900 font-medium' : 'text-gray-700'}`}>
                          {option}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}

              {currentQ.type === 'SHORT_ANSWER' && (
                <textarea
                  value={answers[currentQ.text] || ''}
                  onChange={(e) => handleAnswerChange(currentQ.text, e.target.value)}
                  className="w-full ml-11 px-3 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none text-sm"
                  rows="4"
                  placeholder="Type your answer here..."
                />
              )}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              onClick={prevQuestion}
              disabled={currentQuestion === 0}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            
            <div className="text-sm text-gray-600 font-medium">
              Question {currentQuestion + 1} of {quiz.questions?.length || 0}
            </div>

            {currentQuestion < (quiz.questions?.length || 0) - 1 ? (
              <button
                onClick={nextQuestion}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => setShowSubmitConfirm(true)}
                disabled={submitting}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors text-sm font-medium"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Quiz</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Progress Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">Progress Summary</span>
              <span className="text-sm font-bold text-indigo-600">{getAnsweredCount()} / {quiz.questions?.length || 0}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-indigo-600 h-2 transition-all duration-300 rounded-full"
                style={{ width: `${((getAnsweredCount() / (quiz.questions?.length || 1)) * 100).toFixed(0)}%` }}
              ></div>
            </div>
            {getAnsweredCount() < (quiz.questions?.length || 0) && (
              <div className="flex items-center gap-2 text-xs text-yellow-700 mt-2">
                <AlertTriangle className="w-3 h-3" />
                {(quiz.questions?.length || 0) - getAnsweredCount()} question(s) remaining
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Keyboard Shortcuts Modal */}
      {showShortcuts && (
        <div className="fixed inset-0 z-50 overflow-y-auto" onClick={() => setShowShortcuts(false)}>
          <div className="flex items-center justify-center min-h-screen p-4">
            <div className="fixed inset-0 bg-gray-900/30 backdrop-blur-sm transition-opacity"></div>
            <div 
              ref={shortcutsModalRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="shortcuts-title"
              aria-describedby="shortcuts-description"
              className="relative bg-white rounded-xl shadow-2xl max-w-md w-full p-6" 
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Keyboard className="w-6 h-6 text-indigo-600" />
                  <h3 id="shortcuts-title" className="text-xl font-bold text-gray-800">Keyboard Shortcuts</h3>
                </div>
                <button
                  onClick={() => setShowShortcuts(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  aria-label="Close shortcuts dialog"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div id="shortcuts-description" className="space-y-3">
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Next Question</span>
                  <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">→</kbd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Previous Question</span>
                  <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">←</kbd>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-100">
                  <span className="text-gray-700">Manual Save</span>
                  <div className="flex gap-1">
                    <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Ctrl</kbd>
                    <span className="text-gray-400">+</span>
                    <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">S</kbd>
                  </div>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-700">Show/Hide Shortcuts</span>
                  <div className="flex gap-1">
                    <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">Shift</kbd>
                    <span className="text-gray-400">+</span>
                    <kbd className="px-2 py-1 bg-gray-100 border border-gray-300 rounded text-sm font-mono">?</kbd>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Your answers are automatically saved every 30 seconds and stored locally in case of browser crash.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Leave confirmation */}
      <ConfirmDialog
        isOpen={showLeaveConfirm}
        onClose={() => setShowLeaveConfirm(false)}
        onConfirm={() => {
          autoSave();
          navigate('/student/dashboard');
        }}
        title="Leave quiz?"
        message="Are you sure you want to leave? Your progress will be auto-saved."
        confirmText="Leave"
        cancelText="Stay"
        type="warning"
      />

      {/* Submit confirmation */}
      <ConfirmDialog
        isOpen={showSubmitConfirm}
        onClose={() => setShowSubmitConfirm(false)}
        onConfirm={() => handleSubmit(false)}
        title="Submit quiz?"
        message="Are you sure you want to submit your answers? This action cannot be undone."
        confirmText="Submit"
        cancelText="Cancel"
        type="info"
      />
    </div>
  );
}
