import { useState, useEffect } from 'react';
import { X, Search, Shuffle, CheckSquare, Square, BookOpen, Hash } from 'lucide-react';
import { questionBankAPI } from '../api/api';
import { notify } from './Notification';

export default function QuestionBankModal({ isOpen, onClose, mode, quizId, onInject, onRefresh }) {
  const [activeTab, setActiveTab] = useState('select');
  const [bankItems, setBankItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [randomCount, setRandomCount] = useState(5);
  const [randomType, setRandomType] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (isOpen && activeTab === 'select' && !isInitialized) {
      fetchBankItems();
      setIsInitialized(true);
    }
    
    if (!isOpen && isInitialized) {
      // Reset initialization when modal closes
      setIsInitialized(false);
    }
  }, [isOpen, activeTab, isInitialized]);

  useEffect(() => {
    filterItems();
  }, [searchQuery, typeFilter, bankItems]);

  const fetchBankItems = async () => {
    setLoading(true);
    try {
      const response = await questionBankAPI.list();
      setBankItems(response.data);
      setFilteredItems(response.data);
    } catch (error) {
      notify.error('Failed to load question bank');
    } finally {
      setLoading(false);
    }
  };

  const filterItems = () => {
    let items = [...bankItems];
    
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      items = items.filter(item => 
        item.question?.text?.toLowerCase().includes(query)
      );
    }
    
    if (typeFilter) {
      items = items.filter(item => item.question?.type === typeFilter);
    }
    
    setFilteredItems(items);
  };

  const toggleSelection = (id) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    if (selectedIds.length === filteredItems.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredItems.map(item => item.id));
    }
  };

  const handleSelectConfirm = async () => {
    if (selectedIds.length === 0) {
      notify.warning('Please select at least one question');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'edit' && quizId) {
        // Edit mode: call backend import endpoint
        const response = await questionBankAPI.importToQuiz(quizId, selectedIds);
        notify.success(`${selectedIds.length} question(s) added successfully!`);
        onRefresh && onRefresh(response.data);
      } else {
        // Create mode: inject questions into form
        const selectedItems = bankItems.filter(item => selectedIds.includes(item.id));
        const questionsToAdd = selectedItems.map(item => ({
          text: item.question.text,
          type: item.question.type,
          options: item.question.options ? [...item.question.options] : ['', '', '', ''],
          correctAnswer: item.question.correctAnswer,
          marks: item.question.marks || 1,
        }));
        onInject && onInject(questionsToAdd);
        notify.success(`${questionsToAdd.length} question(s) added to your quiz!`);
      }
      handleClose();
    } catch (error) {
      notify.error(error.response?.data?.error || 'Failed to import questions');
    } finally {
      setLoading(false);
    }
  };

  const handleRandomConfirm = async () => {
    if (randomCount < 1) {
      notify.warning('Please enter a valid count (at least 1)');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'edit' && quizId) {
        // Edit mode: call backend random import endpoint
        const response = await questionBankAPI.importRandomToQuiz(
          quizId, 
          randomCount, 
          randomType || undefined
        );
        const added = response.data.questions.length - (response.data.questions.length - randomCount);
        notify.success(`${Math.min(randomCount, added)} random question(s) added successfully!`);
        onRefresh && onRefresh(response.data);
      } else {
        // Create mode: fetch random questions and inject
        const response = await questionBankAPI.getRandom({ 
          count: randomCount, 
          type: randomType || undefined 
        });
        const questionsToAdd = response.data.map(item => ({
          text: item.question.text,
          type: item.question.type,
          options: item.question.options ? [...item.question.options] : ['', '', '', ''],
          correctAnswer: item.question.correctAnswer,
          marks: item.question.marks || 1,
        }));
        onInject && onInject(questionsToAdd);
        notify.success(`${questionsToAdd.length} random question(s) added to your quiz!`);
      }
      handleClose();
    } catch (error) {
      notify.error(error.response?.data?.error || 'Failed to import random questions');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedIds([]);
    setSearchQuery('');
    setTypeFilter('');
    setRandomCount(5);
    setRandomType('');
    setActiveTab('select');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 backdrop-blur-sm bg-indigo-100/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-800">Add from Question Bank</h2>
              <p className="text-xs text-gray-500">Select questions or add random ones</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-500 hover:text-gray-700 hover:bg-gray-100 p-2 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-4">
          <button
            onClick={() => setActiveTab('select')}
            className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'select'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <CheckSquare className="w-4 h-4 inline mr-2" />
            Select Questions
          </button>
          <button
            onClick={() => setActiveTab('random')}
            className={`px-4 py-3 text-sm font-semibold transition-colors border-b-2 ${
              activeTab === 'random'
                ? 'text-indigo-600 border-indigo-600'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            <Shuffle className="w-4 h-4 inline mr-2" />
            Random Import
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {activeTab === 'select' ? (
            <>
              {/* Search and Filters */}
              <div className="p-4 border-b border-gray-200 space-y-3">
                <div className="flex gap-3">
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search questions..."
                      className="w-full pl-10 pr-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  >
                    <option value="">All Types</option>
                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                    <option value="TRUE_FALSE">True/False</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <button
                    onClick={selectAll}
                    className="text-sm text-indigo-600 hover:text-indigo-700 font-semibold"
                  >
                    {selectedIds.length === filteredItems.length && filteredItems.length > 0
                      ? 'Deselect All'
                      : 'Select All'}
                  </button>
                  <span className="text-sm text-gray-600">
                    {selectedIds.length} selected · {filteredItems.length} total
                  </span>
                </div>
              </div>

              {/* Questions List */}
              <div className="flex-1 overflow-y-auto p-4">
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : filteredItems.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 mb-2">
                      {bankItems.length === 0 ? 'Your question bank is empty' : 'No questions match your filters'}
                    </p>
                    <p className="text-sm text-gray-400">
                      {bankItems.length === 0 ? 'Add questions to your bank first' : 'Try adjusting your search or filters'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredItems.map((item) => {
                      const isSelected = selectedIds.includes(item.id);
                      return (
                        <div
                          key={item.id}
                          onClick={() => toggleSelection(item.id)}
                          className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50'
                              : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-0.5">
                              {isSelected ? (
                                <CheckSquare className="w-5 h-5 text-indigo-600" />
                              ) : (
                                <Square className="w-5 h-5 text-gray-400" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-800 font-medium mb-1 line-clamp-2">
                                {item.question?.text || 'Untitled Question'}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span className="bg-gray-100 px-2 py-0.5 rounded">
                                  {item.question?.type?.replace('_', ' ') || 'Unknown'}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Hash className="w-3 h-3" />
                                  {item.question?.marks || 1} mark{item.question?.marks !== 1 ? 's' : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* Random Import Tab */
            <div className="flex-1 p-6">
              <div className="max-w-md mx-auto space-y-6">
                <div className="text-center mb-6">
                  <Shuffle className="w-12 h-12 text-indigo-600 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-gray-800 mb-2">Random Question Import</h3>
                  <p className="text-sm text-gray-600">
                    Automatically add random questions from your question bank
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Number of Questions
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={randomCount}
                    onChange={(e) => setRandomCount(parseInt(e.target.value) || 1)}
                    className="w-full px-4 py-3 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    placeholder="Enter number of questions"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Question Type (Optional)
                  </label>
                  <select
                    value={randomType}
                    onChange={(e) => setRandomType(e.target.value)}
                    className="w-full px-4 py-3 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  >
                    <option value="">All Types</option>
                    <option value="MULTIPLE_CHOICE">Multiple Choice</option>
                    <option value="TRUE_FALSE">True/False</option>
                    <option value="SHORT_ANSWER">Short Answer</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Leave as "All Types" to select from all available questions
                  </p>
                </div>

                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Questions will be randomly selected from your question bank
                    {randomType && ` (filtered by ${randomType.replace('_', ' ')})`}.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 flex gap-3">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2.5 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-semibold text-gray-700 text-sm"
          >
            Cancel
          </button>
          <button
            onClick={activeTab === 'select' ? handleSelectConfirm : handleRandomConfirm}
            disabled={loading || (activeTab === 'select' && selectedIds.length === 0) || (activeTab === 'random' && randomCount < 1)}
            className="flex-1 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 transition-all font-semibold shadow-md hover:shadow-lg text-sm flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Adding...</span>
              </>
            ) : (
              <>
                <span>Add {activeTab === 'select' ? `${selectedIds.length} ` : ''}Question{activeTab === 'select' && selectedIds.length !== 1 ? 's' : ''}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
