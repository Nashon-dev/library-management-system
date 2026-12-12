
import './App.css';
import { Routes, Route } from 'react-router-dom';

import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import ReadingListPage from './pages/ReadingListPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import BookingCalendarPage from './pages/BookingCalendarPage';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import { ReadingListProvider } from './context/ReadingListContext';

function App() {
  return (
    <ReadingListProvider>
      <Navbar />

      <Routes>
        {/* Public routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />
        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        {/* Reading list */}
        <Route path="/reading-list" element={<ReadingListPage />} />

        {/* Protected booking routes */}
        <Route
          path="/booking"
          element={
            <ProtectedRoute>
              <SpaceBookingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/booking-calendar"
          element={
            <ProtectedRoute>
              <BookingCalendarPage />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ReadingListProvider>
  );
}

export default App;
