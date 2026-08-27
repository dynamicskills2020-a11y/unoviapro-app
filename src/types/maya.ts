export type MayaMode = 'teach' | 'mentor' | 'practice';

export type MayaLanguage = 'en' | 'hi' | 'kn' | 'te' | 'ta';

export interface LanguageOption {
  code: MayaLanguage;
  label: string;
  nativeLabel: string;
  flag: string;
  greeting: string;
}

export const MAYA_LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧', greeting: 'Hello! How can I help you today?' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', flag: '🇮🇳', greeting: 'नमस्ते! आज आप क्या सीखना चाहते हैं?' },
  { code: 'kn', label: 'Kannada', nativeLabel: 'ಕನ್ನಡ', flag: '🇮🇳', greeting: 'ನಮಸ್ಕಾರ! ಇಂದು ನೀವು ಏನನ್ನು ಕಲಿಯಲು ಬಯಸುತ್ತೀರಿ?' },
  { code: 'te', label: 'Telugu', nativeLabel: 'తెలుగు', flag: '🇮🇳', greeting: 'నమస్కారం! ఈరోజు మీరు ఏమి నేర్చుకోవాలనుకుంటున్నారు?' },
  { code: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', flag: '🇮🇳', greeting: 'வணக்கம்! இன்று நீங்கள் என்ன கற்க விரும்புகிறீர்கள்?' },
];

export interface MayaMessage {
  id: string;
  sender: 'user' | 'maya';
  text: string;
  timestamp: string;
  mode?: MayaMode;
  language?: MayaLanguage;
  practiceQuestion?: {
    topic: string;
    question: string;
    options?: string[];
    correctAnswer?: string | number;
    explanation?: string;
    studentAnswer?: string;
    isEvaluated?: boolean;
    isCorrect?: boolean;
    feedback?: string;
  };
  learningPlan?: MayaLearningPlan;
  isError?: boolean;
}

export interface MayaLearningContext {
  studentName?: string;
  currentCourseId?: string;
  currentCourseTitle?: string;
  currentLessonId?: string;
  currentLessonTitle?: string;
  lessonSummary?: string;
  progressPercent?: number;
  selectedLanguage: MayaLanguage;
  userGoal?: string;
  userLevel?: string;
}

export interface MayaLearningPlan {
  goal: string;
  userLevel: string;
  estimatedWeeks: number;
  summary: string;
  weeks: Array<{
    week: number;
    title: string;
    focus: string;
    recommendedCourses: string[];
    practicalExercises: string[];
    estimatedHours: number;
  }>;
}

export interface MayaConversation {
  id: string;
  userId: string;
  messages: MayaMessage[];
  language: MayaLanguage;
  mode: MayaMode;
  courseId?: string;
  courseTitle?: string;
  lessonId?: string;
  lessonTitle?: string;
  createdAt: string;
  updatedAt: string;
}
