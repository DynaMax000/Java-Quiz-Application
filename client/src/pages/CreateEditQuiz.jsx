import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Plus, Trash2, Save, X, Clock, FileText, Award, Shuffle, ArrowLeft, Library } from 'lucide-react';
import { quizAPI } from '../api/api';
import { notify } from '../components/Notification';
import { useDocumentTitle } from '../utils/accessibility';
import QuestionBankModal from '../components/QuestionBankModal';

export default function CreateEditQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = !!quizId;
  const hasProcessedIncomingQuestions = useRef(false);

  useDocumentTitle(isEdit ? 'Edit Quiz' : 'Create Quiz');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    durationMinutes: 0,
    difficulty: 'MEDIUM',
    randomizeQuestions: false,
    randomizeOptions: false,
    allowReattempt: false,
    questions: [],
  });

  const [loading, setLoading] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadQuiz();
    }
  }, [quizId]);

  // Handle questions from Question Bank page (only once)
  useEffect(() => {
    if (!isEdit && location.state?.addQuestions && !hasProcessedIncomingQuestions.current) {
      const questionsToAdd = location.state.addQuestions;
      setFormData(prev => ({
        ...prev,
        questions: [...prev.questions, ...questionsToAdd],
      }));
      notify.success(`${questionsToAdd.length} question(s) added from bank`);
      hasProcessedIncomingQuestions.current = true;
      // Clear the state to prevent re-adding on re-render
      window.history.replaceState({}, document.title);
    }
  }, [location.state, isEdit]);

  const loadQuiz = async () => {
    try {
      const response = await quizAPI.getById(quizId);
      setFormData(response.data);
    } catch (error) {
      notify.error('Failed to load quiz. Redirecting...');
      setTimeout(() => navigate('/teacher/dashboard'), 2000);
    }
  };

  const addQuestion = () => {
    setFormData({
      ...formData,
      questions: [
        ...formData.questions,
        {
          text: '',
          type: 'MULTIPLE_CHOICE',
          options: ['', '', '', ''],
          correctAnswer: '',
          marks: 1,
        },
      ],
    });
  };

  const updateQuestion = (index, field, value) => {
    const newQuestions = [...formData.questions];
    newQuestions[index] = { ...newQuestions[index], [field]: value };
    setFormData({ ...formData, questions: newQuestions });
  };

  const updateOption = (qIndex, optIndex, value) => {
    const newQuestions = [...formData.questions];
    const newOptions = [...newQuestions[qIndex].options];
    newOptions[optIndex] = value;
    newQuestions[qIndex].options = newOptions;
    setFormData({ ...formData, questions: newQuestions });
  };

  const removeQuestion = (index) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index),
    });
  };

  const handleInjectQuestions = (questionsToAdd) => {
    setFormData({
      ...formData,
      questions: [...formData.questions, ...questionsToAdd],
    });
  };

  const handleRefreshQuestions = (updatedQuiz) => {
    setFormData({
      ...formData,
      questions: updatedQuiz.questions,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.questions.length === 0) {
      notify.warning('Please add at least one question to your quiz');
      return;
    }

    setLoading(true);
    try {
      if (isEdit) {
        await quizAPI.update(quizId, formData);
        notify.success('Quiz updated successfully!');
      } else {
        await quizAPI.create(formData);
        notify.success('Quiz created successfully!');
      }
      navigate('/teacher/dashboard');
    } catch (error) {
      notify.error(error.response?.data?.error || 'Failed to save quiz. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-4">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/teacher/dashboard')}
              className="text-gray-600 hover:text-gray-800 hover:bg-gray-100 p-2 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {isEdit ? 'Edit Quiz' : 'Create New Quiz'}
              </h1>
              <p className="text-xs text-gray-500 mt-0.5">
                {isEdit ? 'Update your quiz details and questions' : 'Set up a new quiz for your students'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            {/* Basic Info Section */}
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Quiz Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Enter quiz title"
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what this quiz is about"
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  rows="2"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    <Clock className="w-3 h-3 inline mr-1" />
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.durationMinutes}
                    onChange={(e) => setFormData({ ...formData, durationMinutes: parseInt(e.target.value) || 0 })}
                    placeholder="0 = No limit"
                    className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    <Award className="w-3 h-3 inline mr-1" />
                    Difficulty Level
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>

              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <Shuffle className="w-4 h-4 text-indigo-600" />
                  <span className="font-semibold text-gray-800 text-sm">Quiz Options</span>
                </div>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={formData.randomizeQuestions}
                      onChange={(e) => setFormData({ ...formData, randomizeQuestions: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-gray-700">Randomize question order for each student</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={formData.randomizeOptions}
                      onChange={(e) => setFormData({ ...formData, randomizeOptions: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-gray-700">Randomize answer options in questions</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-sm">
                    <input
                      type="checkbox"
                      checked={formData.allowReattempt}
                      onChange={(e) => setFormData({ ...formData, allowReattempt: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded focus:ring-indigo-500"
                    />
                    <span className="text-gray-700">Allow students to reattempt this quiz</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Questions Section */}
            <div className="border-t-2 border-gray-200 pt-4">
              <div className="flex justify-between items-center mb-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-indigo-600" />
                    Questions ({formData.questions.length})
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">Add questions to your quiz</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBankModal(true)}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-all shadow-md hover:shadow-lg font-semibold text-sm"
                  >
                    <Library className="w-4 h-4" />
                    Add from Bank
                  </button>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="flex items-center gap-2 bg-linear-to-r from-green-600 to-emerald-600 text-white px-4 py-2 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-all shadow-md hover:shadow-lg font-semibold text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add Question
                  </button>
                </div>
              </div>

              {formData.questions.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm mb-3">No questions added yet</p>
                  <button
                    type="button"
                    onClick={addQuestion}
                    className="inline-flex items-center gap-2 bg-indigo-600 text-white px-5 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-semibold text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add Your First Question
                  </button>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                  {formData.questions.map((question, qIndex) => (
                    <div key={qIndex} className="bg-white border-2 border-gray-200 rounded-lg p-4 hover:border-indigo-300 transition-all">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <div className="bg-indigo-100 text-indigo-700 w-7 h-7 rounded-lg flex items-center justify-center font-bold text-sm">
                            {qIndex + 1}
                          </div>
                          <h3 className="font-semibold text-gray-800 text-sm">Question {qIndex + 1}</h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeQuestion(qIndex)}
                          className="flex items-center gap-1 text-red-600 hover:text-red-800 hover:bg-red-50 px-2 py-1 rounded-md transition-colors text-sm"
                        >
                          <Trash2 className="w-3 h-3" />
                          Remove
                        </button>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Question Text <span className="text-red-500">*</span>
                          </label>
                          <textarea
                            value={question.text}
                            onChange={(e) => updateQuestion(qIndex, 'text', e.target.value)}
                            placeholder="Enter your question here"
                            className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                            rows="2"
                            required
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Question Type</label>
                            <select
                              value={question.type}
                              onChange={(e) => updateQuestion(qIndex, 'type', e.target.value)}
                              className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                            >
                              <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                              <option value="TRUE_FALSE">True/False</option>
                              <option value="SHORT_ANSWER">Short Answer</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-1">Marks</label>
                            <input
                              type="number"
                              min="1"
                              value={question.marks}
                              onChange={(e) => updateQuestion(qIndex, 'marks', parseInt(e.target.value) || 1)}
                              className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                            />
                          </div>
                        </div>

                        {question.type === 'MULTIPLE_CHOICE' && (
                          <div>
                            <label className="block text-xs font-semibold text-gray-700 mb-2">Answer Options</label>
                            <div className="space-y-2">
                              {question.options.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center gap-2">
                                  <div className="bg-gray-100 text-gray-600 w-6 h-6 rounded-md flex items-center justify-center font-semibold text-xs shrink-0">
                                    {String.fromCharCode(65 + optIndex)}
                                  </div>
                                  <input
                                    type="text"
                                    value={option}
                                    onChange={(e) => updateOption(qIndex, optIndex, e.target.value)}
                                    placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                                    className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Correct Answer <span className="text-red-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={question.correctAnswer}
                            onChange={(e) => updateQuestion(qIndex, 'correctAnswer', e.target.value)}
                            placeholder={
                              question.type === 'TRUE_FALSE' 
                                ? 'Enter: True or False' 
                                : question.type === 'MULTIPLE_CHOICE'
                                ? 'Enter the exact correct option text'
                                : 'Enter the correct answer'
                            }
                            className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none bg-green-50"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit Buttons */}
            <div className="flex gap-3 pt-4 border-t-2 border-gray-200">
              <button
                type="submit"
                disabled={loading || formData.questions.length === 0}
                className="flex-1 bg-linear-to-r from-indigo-600 to-purple-600 text-white py-2.5 px-6 rounded-lg hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 transition-all font-semibold shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isEdit ? 'Update Quiz' : 'Create Quiz'}</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => navigate('/teacher/dashboard')}
                className="flex items-center justify-center gap-2 px-6 py-2.5 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-gray-700 text-sm"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Question Bank Modal */}
      <QuestionBankModal
        isOpen={showBankModal}
        onClose={() => setShowBankModal(false)}
        mode={isEdit ? 'edit' : 'create'}
        quizId={quizId}
        onInject={handleInjectQuestions}
        onRefresh={handleRefreshQuestions}
      />
    </div>
  );
}
