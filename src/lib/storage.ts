import { Course, Feedback, DashboardStats } from "@/types";

const COURSES_KEY = 'edu_platform_courses';
const FEEDBACKS_KEY = 'edu_platform_feedbacks';

// Default courses
const defaultCourses: Course[] = [
  {
    id: 'cs101',
    name: 'Introduction to Computer Science',
    code: 'CS101',
    description: 'Fundamental concepts of computer science and programming',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cs102',
    name: 'Data Structures and Algorithms',
    code: 'CS102',
    description: 'Core data structures and algorithmic problem solving',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cs201',
    name: 'Database Management Systems',
    code: 'CS201',
    description: 'Design and implementation of database systems',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cs301',
    name: 'Software Engineering',
    code: 'CS301',
    description: 'Software development methodologies and best practices',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cs302',
    name: 'Web Development',
    code: 'CS302',
    description: 'Modern web development technologies and frameworks',
    createdAt: new Date().toISOString(),
  },
];

export const initializeStorage = () => {
  const courses = getCourses();
  if (courses.length === 0) {
    localStorage.setItem(COURSES_KEY, JSON.stringify(defaultCourses));
  }
};

export const getCourses = (): Course[] => {
  const courses = localStorage.getItem(COURSES_KEY);
  return courses ? JSON.parse(courses) : [];
};

export const saveCourse = (course: Course): void => {
  const courses = getCourses();
  const existingIndex = courses.findIndex(c => c.id === course.id);
  
  if (existingIndex >= 0) {
    courses[existingIndex] = course;
  } else {
    courses.push(course);
  }
  
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
};

export const deleteCourse = (courseId: string): void => {
  const courses = getCourses().filter(c => c.id !== courseId);
  localStorage.setItem(COURSES_KEY, JSON.stringify(courses));
  
  // Also remove related feedbacks
  const feedbacks = getFeedbacks().filter(f => f.courseId !== courseId);
  localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
};

export const getFeedbacks = (): Feedback[] => {
  const feedbacks = localStorage.getItem(FEEDBACKS_KEY);
  return feedbacks ? JSON.parse(feedbacks) : [];
};

export const saveFeedback = (feedback: Feedback): void => {
  const feedbacks = getFeedbacks();
  const existingIndex = feedbacks.findIndex(f => f.id === feedback.id);
  
  if (existingIndex >= 0) {
    feedbacks[existingIndex] = { ...feedback, updatedAt: new Date().toISOString() };
  } else {
    feedbacks.push(feedback);
  }
  
  localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
};

export const deleteFeedback = (feedbackId: string): void => {
  const feedbacks = getFeedbacks().filter(f => f.id !== feedbackId);
  localStorage.setItem(FEEDBACKS_KEY, JSON.stringify(feedbacks));
};

export const getFeedbacksByStudent = (studentId: string): Feedback[] => {
  return getFeedbacks().filter(f => f.studentId === studentId);
};

export const getDashboardStats = (): DashboardStats => {
  const feedbacks = getFeedbacks();
  const students = JSON.parse(localStorage.getItem('edu_platform_users') || '[]')
    .filter((user: any) => user.role === 'student');
  
  const totalFeedbacks = feedbacks.length;
  const totalStudents = students.length;
  const averageRating = totalFeedbacks > 0 
    ? feedbacks.reduce((sum, f) => sum + f.rating, 0) / totalFeedbacks 
    : 0;
  
  const courseRatings: { [courseId: string]: number } = {};
  const courseFeedbacks: { [courseId: string]: Feedback[] } = {};
  
  feedbacks.forEach(feedback => {
    if (!courseFeedbacks[feedback.courseId]) {
      courseFeedbacks[feedback.courseId] = [];
    }
    courseFeedbacks[feedback.courseId].push(feedback);
  });
  
  Object.keys(courseFeedbacks).forEach(courseId => {
    const feedbacksForCourse = courseFeedbacks[courseId];
    courseRatings[courseId] = feedbacksForCourse.reduce((sum, f) => sum + f.rating, 0) / feedbacksForCourse.length;
  });
  
  return {
    totalFeedbacks,
    totalStudents,
    averageRating,
    courseRatings,
  };
};

export const exportFeedbacksToCSV = (): string => {
  const feedbacks = getFeedbacks();
  const headers = ['ID', 'Student Name', 'Course', 'Rating', 'Message', 'Created At'];
  
  const csvContent = [
    headers.join(','),
    ...feedbacks.map(f => [
      f.id,
      `"${f.studentName}"`,
      `"${f.courseName}"`,
      f.rating,
      `"${f.message.replace(/"/g, '""')}"`,
      f.createdAt
    ].join(','))
  ].join('\n');
  
  return csvContent;
};