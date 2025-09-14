import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { initializeAuth } from "@/lib/auth";
import { initializeStorage } from "@/lib/storage";

// Authentication Pages
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";

// Student Pages
import { Dashboard } from "./pages/Dashboard";
import { SubmitFeedback } from "./pages/SubmitFeedback";
import { MyFeedbacks } from "./pages/MyFeedbacks";
import { EditFeedback } from "./pages/EditFeedback";
import { Profile } from "./pages/Profile";

// Admin Pages
import { AdminStudents } from "./pages/admin/AdminStudents";
import { AdminCourses } from "./pages/admin/AdminCourses";
import { AdminFeedbacks } from "./pages/admin/AdminFeedbacks";

// Components
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuth } from "./hooks/useAuth";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AppRoutes = () => {
  const { user, isLoading } = useAuth();

  useEffect(() => {
    initializeAuth();
    initializeStorage();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-primary">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />
      
      {/* Default Route */}
      <Route path="/" element={
        user ? (
          <Navigate to={user.role === 'admin' ? '/admin' : '/dashboard'} replace />
        ) : (
          <Navigate to="/login" replace />
        )
      } />

      {/* Student Routes */}
      <Route path="/dashboard" element={
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/feedback" element={
        <ProtectedRoute>
          <SubmitFeedback />
        </ProtectedRoute>
      } />
      <Route path="/my-feedbacks" element={
        <ProtectedRoute>
          <MyFeedbacks />
        </ProtectedRoute>
      } />
      <Route path="/feedback/edit/:id" element={
        <ProtectedRoute>
          <EditFeedback />
        </ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <ProtectedRoute adminOnly>
          <Dashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/students" element={
        <ProtectedRoute adminOnly>
          <AdminStudents />
        </ProtectedRoute>
      } />
      <Route path="/admin/courses" element={
        <ProtectedRoute adminOnly>
          <AdminCourses />
        </ProtectedRoute>
      } />
      <Route path="/admin/feedbacks" element={
        <ProtectedRoute adminOnly>
          <AdminFeedbacks />
        </ProtectedRoute>
      } />

      {/* 404 Route */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
