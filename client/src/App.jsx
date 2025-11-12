import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationContainer from './components/Notification';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import CreateEditQuiz from './pages/CreateEditQuiz';
import QuestionBank from './pages/QuestionBank';
import TakeQuiz from './pages/TakeQuiz';
import QuizResult from './pages/QuizResult';
import QuizResults from './pages/QuizResults';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationContainer />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute role="STUDENT">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/quiz/:quizId"
            element={
              <ProtectedRoute role="STUDENT">
                <TakeQuiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/result/:attemptId"
            element={
              <ProtectedRoute role="STUDENT">
                <QuizResult />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/teacher/dashboard"
            element={
              <ProtectedRoute role="TEACHER">
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/quiz/create"
            element={
              <ProtectedRoute role="TEACHER">
                <CreateEditQuiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/question-bank"
            element={
              <ProtectedRoute role="TEACHER">
                <QuestionBank />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/quiz/edit/:quizId"
            element={
              <ProtectedRoute role="TEACHER">
                <CreateEditQuiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/quiz/:quizId/results"
            element={
              <ProtectedRoute role="TEACHER">
                <QuizResults />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/attempt/:attemptId"
            element={
              <ProtectedRoute role="TEACHER">
                <QuizResult />
              </ProtectedRoute>
            }
          />
          
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
