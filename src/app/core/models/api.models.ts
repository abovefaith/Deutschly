export type Role = 'student' | 'admin';
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const LEVELS: Level[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  level: Level;
  dailyGoal: number;
  xp: number;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Progress {
  completedLessons: number;
  totalLessons: number;
  percent: number;
}

export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string;
  level: Level;
  category: string;
  image: string;
  instructor: string;
  isPublished: boolean;
  lessonCount: number;
  durationMinutes: number;
  studentCount: number;
  rating: number | null;
  reviewCount: number;
  enrolled: boolean;
  progress: Progress | null;
}

export interface EnrolledCourse extends Course {
  nextLesson: { id: number; title: string } | null;
}

export interface LessonSummary {
  id: number;
  position: number;
  title: string;
  summary: string;
  durationMinutes: number;
  xpReward: number;
  hasVideo: boolean;
  questionCount: number;
  completed: boolean;
  bestScore: number | null;
}

export interface CourseDetail extends Course {
  lessons: LessonSummary[];
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  author: string;
  userId: number;
}

export interface VocabularyItem {
  id: number;
  german: string;
  english: string;
  example: string | null;
}

export interface Question {
  id: number;
  prompt: string;
  options: string[];
}

export interface Lesson {
  id: number;
  title: string;
  summary: string;
  content: string;
  videoUrl: string | null;
  durationMinutes: number;
  xpReward: number;
  position: number;
  totalLessons: number;
  course: { id: number; slug: string; title: string };
  previous: { id: number; title: string } | null;
  next: { id: number; title: string } | null;
  completed: boolean;
  bestScore: number | null;
  vocabulary: VocabularyItem[];
  questions: Question[];
}

export interface CompletionResult {
  alreadyCompleted: boolean;
  xpEarned: number;
  courseCompleted: boolean;
}

export interface QuizResult extends CompletionResult {
  score: number;
  total: number;
  percent: number;
  passed: boolean;
  passMark: number;
  results: {
    questionId: number;
    selectedIndex: number;
    correctIndex: number;
    correct: boolean;
    explanation: string;
  }[];
}

export interface Flashcard extends VocabularyItem {
  lessonTitle: string;
  courseTitle: string;
}

export interface Stats {
  xp: number;
  streak: number;
  longestStreak: number;
  lessonsCompleted: number;
  coursesEnrolled: number;
  coursesCompleted: number;
  quizzesTaken: number;
  averageQuizScore: number | null;
  wordsLearned: number;
  weeklyActivity: { day: string; xp: number }[];
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: 'info' | 'welcome' | 'streak' | 'achievement' | 'course';
  isRead: boolean;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: number;
  name: string;
  level: Level;
  xp: number;
  streak: number;
  rank: number;
  isMe?: boolean;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
}

export interface AdminStats {
  totals: {
    students: number;
    courses: number;
    publishedCourses: number;
    lessons: number;
    enrollments: number;
    completions: number;
    lessonsCompleted: number;
    quizAttempts: number;
    activeLearners7d: number;
  };
  popularCourses: { id: number; title: string; level: Level; students: number; completions: number }[];
  recentUsers: { id: number; name: string; email: string; level: Level; xp: number; createdAt: string }[];
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  level: Level;
  xp: number;
  createdAt: string;
  enrollments: number;
  lessonsCompleted: number;
}

export interface CourseInput {
  title: string;
  description: string;
  level: Level;
  category: string;
  image: string;
  instructor: string;
  isPublished: boolean;
}

export interface LessonInput {
  title: string;
  summary: string;
  content: string;
  videoUrl?: string | null;
  durationMinutes: number;
  xpReward: number;
  vocabulary: { german: string; english: string; example?: string | null }[];
  questions: { prompt: string; options: string[]; answerIndex: number; explanation: string }[];
}
