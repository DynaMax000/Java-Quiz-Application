import { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { TrendingUp, TrendingDown, Minus, Award, Calendar } from 'lucide-react';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function PerformanceTrends({ attempts, studentId = null }) {
  // Process attempts data for the chart
  const chartData = useMemo(() => {
    if (!attempts || attempts.length === 0) {
      return null;
    }

    // Filter by student if specified, otherwise show all
    let filteredAttempts = attempts.filter(a => a.isSubmitted);
    if (studentId) {
      filteredAttempts = filteredAttempts.filter(a => a.studentId === studentId);
    }

    // Sort by date
    const sortedAttempts = [...filteredAttempts].sort(
      (a, b) => new Date(a.submittedAt) - new Date(b.submittedAt)
    );

    if (sortedAttempts.length === 0) {
      return null;
    }

    // Group by quiz for multi-quiz view or by date for single quiz
    const dataPoints = sortedAttempts.map(attempt => ({
      date: new Date(attempt.submittedAt),
      score: Math.round((attempt.totalScore / attempt.maxScore) * 100),
      quizTitle: attempt.quizTitle || 'Quiz',
      studentName: attempt.studentName || 'Student',
      time: Math.round((new Date(attempt.submittedAt) - new Date(attempt.startedAt)) / 1000 / 60)
    }));

    return {
      labels: dataPoints.map((dp, index) => {
        const date = dp.date;
        return `${date.getMonth() + 1}/${date.getDate()}`;
      }),
      datasets: [
        {
          label: studentId ? 'Your Score' : 'Average Score',
          data: dataPoints.map(dp => dp.score),
          borderColor: 'rgb(99, 102, 241)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          tension: 0.3,
          fill: true,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: 'rgb(99, 102, 241)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
        }
      ],
      rawData: dataPoints
    };
  }, [attempts, studentId]);

  // Calculate statistics
  const stats = useMemo(() => {
    if (!chartData || !chartData.rawData) {
      return null;
    }

    const scores = chartData.rawData.map(d => d.score);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    
    // Calculate trend (comparing first half vs second half)
    const midPoint = Math.floor(scores.length / 2);
    const firstHalfAvg = scores.slice(0, midPoint).reduce((a, b) => a + b, 0) / midPoint;
    const secondHalfAvg = scores.slice(midPoint).reduce((a, b) => a + b, 0) / (scores.length - midPoint);
    const trend = secondHalfAvg - firstHalfAvg;

    return {
      avgScore,
      trend,
      totalAttempts: scores.length,
      highestScore: Math.max(...scores),
      lowestScore: Math.min(...scores),
      improvement: trend > 0
    };
  }, [chartData]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(99, 102, 241, 0.3)',
        borderWidth: 1,
        displayColors: false,
        callbacks: {
          title: (context) => {
            const dataIndex = context[0].dataIndex;
            const data = chartData.rawData[dataIndex];
            return data.quizTitle;
          },
          label: (context) => {
            const dataIndex = context.dataIndex;
            const data = chartData.rawData[dataIndex];
            return [
              `Score: ${context.parsed.y}%`,
              `Time: ${data.time} minutes`,
              `Date: ${data.date.toLocaleDateString()}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        min: 0,
        max: 100,
        ticks: {
          callback: (value) => `${value}%`,
          color: '#6b7280'
        },
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        ticks: {
          color: '#6b7280'
        },
        grid: {
          display: false
        }
      }
    }
  };

  if (!chartData || !stats) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 font-medium">No performance data available</p>
          <p className="text-sm text-gray-400 mt-2">
            Complete more quizzes to see your performance trends
          </p>
        </div>
      </div>
    );
  }

  const getTrendIcon = () => {
    if (stats.trend > 5) return <TrendingUp className="w-5 h-5 text-green-600" />;
    if (stats.trend < -5) return <TrendingDown className="w-5 h-5 text-red-600" />;
    return <Minus className="w-5 h-5 text-gray-600" />;
  };

  const getTrendColor = () => {
    if (stats.trend > 5) return 'text-green-600 bg-green-50';
    if (stats.trend < -5) return 'text-red-600 bg-red-50';
    return 'text-gray-600 bg-gray-50';
  };

  const getTrendText = () => {
    if (stats.trend > 5) return `+${Math.round(stats.trend)}% improvement`;
    if (stats.trend < -5) return `${Math.round(stats.trend)}% decline`;
    return 'Stable performance';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-800">Performance Trends</h3>
            <p className="text-sm text-gray-500 mt-1">Score progression over time</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${getTrendColor()}`}>
            {getTrendIcon()}
            <span className="font-semibold text-sm">{getTrendText()}</span>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-indigo-50 rounded-lg p-4">
            <p className="text-xs font-medium text-indigo-600 mb-1">Average Score</p>
            <p className="text-2xl font-bold text-indigo-700">{stats.avgScore}%</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-xs font-medium text-green-600 mb-1">Highest Score</p>
            <p className="text-2xl font-bold text-green-700">{stats.highestScore}%</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <p className="text-xs font-medium text-orange-600 mb-1">Lowest Score</p>
            <p className="text-2xl font-bold text-orange-700">{stats.lowestScore}%</p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <p className="text-xs font-medium text-purple-600 mb-1">Total Attempts</p>
            <p className="text-2xl font-bold text-purple-700">{stats.totalAttempts}</p>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="p-6">
        <div className="h-80">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      {/* Insights */}
      <div className="p-6 bg-gray-50 border-t border-gray-200 rounded-b-xl">
        <div className="flex items-start gap-3">
          <Award className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Performance Insights</h4>
            <div className="space-y-2 text-sm text-gray-600">
              {stats.improvement ? (
                <>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Your scores are improving! Keep up the great work.
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    You've shown a {Math.abs(Math.round(stats.trend))}% improvement trend.
                  </p>
                </>
              ) : stats.trend < -5 ? (
                <>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                    Recent scores are lower. Consider reviewing the material.
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Focus on topics where you scored below {stats.avgScore}%.
                  </p>
                </>
              ) : (
                <>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-gray-500 rounded-full"></span>
                    Your performance is consistent across attempts.
                  </p>
                  <p className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Challenge yourself with harder questions to improve.
                  </p>
                </>
              )}
              <p className="flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                {stats.highestScore >= 90 
                  ? "Excellent! You've achieved scores above 90%."
                  : stats.highestScore >= 70
                  ? "Good work! Aim for 90%+ in your next attempts."
                  : "Keep practicing to reach higher scores."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
