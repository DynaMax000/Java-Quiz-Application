import { BarChart3, TrendingUp, Users, Award, Clock, Target } from 'lucide-react';

export default function QuizStats({ attempts, quiz }) {
  if (!attempts || attempts.length === 0) {
    return (
      <div className="bg-gray-50 rounded-xl p-8 text-center border-2 border-dashed border-gray-300">
        <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-600 font-medium">No attempts yet</p>
        <p className="text-sm text-gray-500 mt-1">Statistics will appear once students start taking this quiz</p>
      </div>
    );
  }

  const completedAttempts = attempts.filter(a => a.isSubmitted);
  const averageScore = completedAttempts.length > 0
    ? completedAttempts.reduce((acc, a) => acc + (a.totalScore / a.maxScore) * 100, 0) / completedAttempts.length
    : 0;

  const highestScore = completedAttempts.length > 0
    ? Math.max(...completedAttempts.map(a => (a.totalScore / a.maxScore) * 100))
    : 0;

  const lowestScore = completedAttempts.length > 0
    ? Math.min(...completedAttempts.map(a => (a.totalScore / a.maxScore) * 100))
    : 0;

  const averageTime = completedAttempts.length > 0
    ? completedAttempts.reduce((acc, a) => {
        const start = new Date(a.startedAt);
        const end = new Date(a.submittedAt);
        return acc + (end - start) / 1000 / 60; // minutes
      }, 0) / completedAttempts.length
    : 0;

  // Score distribution
  const getScoreDistribution = () => {
    const ranges = { '0-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
    completedAttempts.forEach(a => {
      const percentage = (a.totalScore / a.maxScore) * 100;
      if (percentage <= 40) ranges['0-40']++;
      else if (percentage <= 60) ranges['41-60']++;
      else if (percentage <= 80) ranges['61-80']++;
      else ranges['81-100']++;
    });
    return ranges;
  };

  const distribution = getScoreDistribution();
  const maxCount = Math.max(...Object.values(distribution));

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Total Attempts</span>
            <Users className="w-5 h-5 text-indigo-500" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{attempts.length}</p>
          <p className="text-xs text-gray-500 mt-1">{completedAttempts.length} completed</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Average Score</span>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{averageScore.toFixed(1)}%</p>
          <p className="text-xs text-gray-500 mt-1">Across all attempts</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Highest Score</span>
            <Award className="w-5 h-5 text-yellow-500" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{highestScore.toFixed(1)}%</p>
          <p className="text-xs text-gray-500 mt-1">Lowest: {lowestScore.toFixed(1)}%</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Avg. Time</span>
            <Clock className="w-5 h-5 text-blue-500" />
          </div>
          <p className="text-3xl font-bold text-gray-800">{averageTime.toFixed(0)}</p>
          <p className="text-xs text-gray-500 mt-1">minutes</p>
        </div>
      </div>

      {/* Score Distribution Chart */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Target className="w-5 h-5 text-indigo-600" />
          <h3 className="text-lg font-bold text-gray-800">Score Distribution</h3>
        </div>

        <div className="space-y-4">
          {Object.entries(distribution).map(([range, count]) => (
            <div key={range}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">{range}%</span>
                <span className="text-sm font-bold text-indigo-600">{count} students</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
                <div
                  className={`h-3 rounded-full transition-all duration-500 ${
                    range === '0-40' ? 'bg-red-500' :
                    range === '41-60' ? 'bg-yellow-500' :
                    range === '61-80' ? 'bg-blue-500' :
                    'bg-green-500'
                  }`}
                  style={{ width: `${maxCount > 0 ? (count / maxCount) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Pass Rate */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-6 h-6" />
          <h3 className="text-lg font-bold">Pass Rate</h3>
        </div>
        <div className="flex items-end gap-3">
          <p className="text-5xl font-bold">
            {completedAttempts.length > 0
              ? ((completedAttempts.filter(a => (a.totalScore / a.maxScore) * 100 >= 60).length / completedAttempts.length) * 100).toFixed(0)
              : 0}%
          </p>
          <p className="text-indigo-100 mb-2">
            {completedAttempts.filter(a => (a.totalScore / a.maxScore) * 100 >= 60).length} / {completedAttempts.length} passed (60%+ score)
          </p>
        </div>
      </div>
    </div>
  );
}
