export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  phone?: string;
  dateOfBirth?: string;
  address?: string;
  profilePicture?: string;
  isBlocked?: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  createdAt: string;
}

export interface Feedback {
  id: string;
  studentId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  rating: number;
  message: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

export interface FeedbackFilter {
  course?: string;
  rating?: number;
  student?: string;
}

export interface DashboardStats {
  totalFeedbacks: number;
  totalStudents: number;
  averageRating: number;
  courseRatings: { [courseId: string]: number };
}