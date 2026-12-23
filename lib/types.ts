export type AnswerOptionKey = 'A' | 'B' | 'C' | 'D';

export type ExamPart = 5 | 6 | 7;

export type ExamStatus = 'published' | 'draft';

export interface QuestionOption {
  key: AnswerOptionKey;
  text: string;
}

export interface Question {
  number: number; // 101 - 200
  part: ExamPart;
  prompt: string;
  options: QuestionOption[];
  correctAnswer: AnswerOptionKey;
  hint: string;
  shuffleQuestion: boolean;
  shuffleAnswer: boolean;
  passageId?: string;
}

export interface PassageGroup {
  id: string;
  part: 6 | 7;
  title: string;
  instruction: string;
  paragraphs: string[];
  questionRange: [number, number];
  imageUrl?: string;
  imageCaption?: string;
  imageFileName?: string;
}

export interface ScoreDistributionBucket {
  range: string;
  count: number;
  highlight?: 'default' | 'interactive' | 'primary' | 'success';
}

export interface PartBreakdownStats {
  part: ExamPart;
  totalQuestions: number;
  correctPct: number;
  wrongPct: number;
  skippedPct: number;
}

export interface MissedQuestionStat {
  rank: number;
  questionNumber: number;
  part: ExamPart;
  excerpt: string;
  wrongCount: number;
  totalAttempts: number;
  wrongRate: number;
  mostCommonWrong: AnswerOptionKey;
}

export interface ExamAnalytics {
  examId: string;
  sessionLabel: string;
  totalAttempts: number;
  averageScore: number;
  highestScore: number;
  onTimeRate: number;
  onTimeCount: number;
  avgSkipped: number;
  distribution: ScoreDistributionBucket[];
  partBreakdown: PartBreakdownStats[];
  topMissed: MissedQuestionStat[];
}

export interface Exam {
  id: string;
  title: string;
  code: string;
  updatedAt: string;
  durationMinutes: number;
  totalQuestions: number;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  status: ExamStatus;
  attemptsCount: number;
  averageScore: number;
  passRate: number;
  passages: PassageGroup[];
  questions: Question[];
  analytics: ExamAnalytics;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  studentName: string;
  studentId: string;
  submittedAt: string;
  durationSeconds: number;
  answers: Record<number, AnswerOptionKey>;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  partStats: {
    part: ExamPart;
    correct: number;
    total: number;
  }[];
  /**
   * Optional snapshot of exact question-level options/order used during attempt
   * so shuffled attempts review accurately.
   */
  questionOrder?: number[];
}

export interface ValidationErrorItem {
  id: string;
  label: string;
  title: string;
  description: string;
  questionNumber?: number;
  part?: ExamPart;
}

export interface DocxValidationResult {
  fileName: string;
  fileSizeLabel: string;
  checkedAtLabel: string;
  isValid: boolean;
  errors: ValidationErrorItem[];
  parsedQuestionsCount: number;
  parsedExam?: Omit<Exam, 'id' | 'updatedAt' | 'attemptsCount' | 'averageScore' | 'passRate' | 'analytics'>;
}
