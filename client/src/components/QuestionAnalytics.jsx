import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Clock, BarChart2 } from 'lucide-react';

export default function QuestionAnalytics({ quiz, attempts }) {
  const [sortBy, setSortBy] = useState('correctRate'); // 'correctRate', 'avgTime', 'question'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc', 'desc'
  const [filterDifficulty, setFilterDifficulty] = useState('ALL'); // 'ALL', 'HARD', 'MEDIUM', 'EASY'

  // Calculate analytics for each question
  const questionStats = useMemo(() => {
    if (!quiz?.questions || !attempts?.length) return [];

    return quiz.questions.map((question, index) => {
      // Filter completed attempts only
      const completedAttempts = attempts.filter(a => a.isSubmitted);
      
      if (completedAttempts.length === 0) {
        return {
          index,
          text: question.text,
          correctRate: 0,
          avgTime: 0,
          totalAttempts: 0,
          difficulty: 'N/A'
        };
      }

      // Count correct answers
      let correctCount = 0;
      let totalTime = 0;
      let attemptCount = 0;

      completedAttempts.forEach(attempt => {
        if (attempt.answers && attempt.answers[index] !== undefined) {
          attemptCount++;
          
          // Check if answer is correct
          if (attempt.answers[index] === question.correctAnswer) {
            correctCount++;
          }

          // Calculate time spent (if available)
          // For now, we'll use average time per question based on total quiz time
          if (attempt.startedAt && attempt.submittedAt) {
            const totalQuizTime = (new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 1000;
            const timePerQuestion = totalQuizTime / quiz.questions.length;
            totalTime += timePerQuestion;
          }
        }
      });

      const correctRate = attemptCount > 0 ? (correctCount / attemptCount) * 100 : 0;
      const avgTime = attemptCount > 0 ? totalTime / attemptCount : 0;

      // Determine calculated difficulty based on correct rate
      let calculatedDifficulty = 'MEDIUM';
      if (correctRate >= 80) calculatedDifficulty = 'EASY';
      else if (correctRate < 60) calculatedDifficulty = 'HARD';

      return {
        index,
        text: question.text,
        correctRate: Math.round(correctRate * 10) / 10,
        avgTime: Math.round(avgTime),
        totalAttempts: attemptCount,
        difficulty: calculatedDifficulty
      };
    });
  }, [quiz, attempts]);

  // Filter and sort questions
  const filteredAndSortedStats = useMemo(() => {
    let filtered = [...questionStats];

    // Apply difficulty filter
    if (filterDifficulty !== 'ALL') {
      filtered = filtered.filter(q => q.difficulty === filterDifficulty);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'correctRate':
          comparison = a.correctRate - b.correctRate;
          break;
        case 'avgTime':
          comparison = a.avgTime - b.avgTime;
          break;
        case 'question':
          comparison = a.index - b.index;
          break;
        default:
          comparison = 0;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [questionStats, sortBy, sortOrder, filterDifficulty]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'EASY':
        return 'text-green-600 bg-green-100';
      case 'MEDIUM':
        return 'text-yellow-600 bg-yellow-100';
      case 'HARD':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getCorrectRateColor = (rate) => {
    if (rate >= 80) return 'text-green-600';
    if (rate >= 60) return 'text-blue-600';
    if (rate >= 40) return 'text-orange-600';
    return 'text-red-600';
  };

  if (!quiz || !attempts || attempts.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <BarChart2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">No Question Analytics Available</h3>
          <p className="text-gray-500">Question-level analytics will appear once students complete the quiz.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <BarChart2 className="w-6 h-6 text-indigo-600" />
              Question-Level Analytics
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Detailed performance metrics for each question
            </p>
          </div>
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <button
              onClick={() => handleSort('correctRate')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'correctRate'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Correct Rate {sortBy === 'correctRate' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              onClick={() => handleSort('avgTime')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'avgTime'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Avg Time {sortBy === 'avgTime' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
            <button
              onClick={() => handleSort('question')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                sortBy === 'question'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Question # {sortBy === 'question' && (sortOrder === 'asc' ? '↑' : '↓')}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Filter:</span>
            <select
              value={filterDifficulty}
              onChange={(e) => setFilterDifficulty(e.target.value)}
              className="px-3 py-1.5 border-2 border-gray-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
            >
              <option value="ALL">All Difficulties</option>
              <option value="EASY">Easy Only</option>
              <option value="MEDIUM">Medium Only</option>
              <option value="HARD">Hard Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Question List */}
      <div className="divide-y divide-gray-200">
        {filteredAndSortedStats.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            No questions match the selected filter.
          </div>
        ) : (
          filteredAndSortedStats.map((stat) => (
            <div
              key={stat.index}
              className="p-6 hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-4">
                {/* Question Number Badge */}
                <div className="shrink-0">
                  <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center">
                    {stat.index + 1}
                  </div>
                </div>

                {/* Question Text and Stats */}
                <div className="flex-1 min-w-0">
                  <p className="text-gray-800 font-medium mb-3 break-words">
                    {stat.text}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {/* Correct Rate */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        {stat.correctRate >= 60 ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-600" />
                        )}
                        <span className="text-xs font-medium text-gray-500">Correct Rate</span>
                      </div>
                      <p className={`text-2xl font-bold ${getCorrectRateColor(stat.correctRate)}`}>
                        {stat.correctRate}%
                      </p>
                    </div>

                    {/* Average Time */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Clock className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-medium text-gray-500">Avg Time</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-700">
                        {stat.avgTime}s
                      </p>
                    </div>

                    {/* Total Attempts */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <TrendingUp className="w-4 h-4 text-purple-600" />
                        <span className="text-xs font-medium text-gray-500">Attempts</span>
                      </div>
                      <p className="text-2xl font-bold text-gray-700">
                        {stat.totalAttempts}
                      </p>
                    </div>

                    {/* Calculated Difficulty */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <BarChart2 className="w-4 h-4 text-gray-600" />
                        <span className="text-xs font-medium text-gray-500">Difficulty</span>
                      </div>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getDifficultyColor(stat.difficulty)}`}>
                        {stat.difficulty}
                      </span>
                    </div>
                  </div>

                  {/* Performance Indicator */}
                  {stat.correctRate < 60 && (
                    <div className="mt-3 flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                      <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800">Needs Review</p>
                        <p className="text-xs text-amber-700 mt-0.5">
                          Less than 60% of students answered this question correctly. Consider reviewing or revising.
                        </p>
                      </div>
                    </div>
                  )}

                  {stat.correctRate >= 90 && (
                    <div className="mt-3 flex items-start gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-800">Well Understood</p>
                        <p className="text-xs text-green-700 mt-0.5">
                          Most students ({stat.correctRate}%) answered this question correctly!
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Summary Footer */}
      {filteredAndSortedStats.length > 0 && (
        <div className="p-6 bg-gray-50 border-t border-gray-200">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-1">Questions Needing Review</p>
              <p className="text-2xl font-bold text-red-600">
                {questionStats.filter(q => q.correctRate < 60).length}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Well Understood</p>
              <p className="text-2xl font-bold text-green-600">
                {questionStats.filter(q => q.correctRate >= 80).length}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Average Correct Rate</p>
              <p className="text-2xl font-bold text-gray-700">
                {Math.round(questionStats.reduce((sum, q) => sum + q.correctRate, 0) / questionStats.length)}%
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Avg Time per Question</p>
              <p className="text-2xl font-bold text-gray-700">
                {Math.round(questionStats.reduce((sum, q) => sum + q.avgTime, 0) / questionStats.length)}s
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
