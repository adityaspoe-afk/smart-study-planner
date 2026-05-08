export interface Subject {
  id: string;
  name: string;
  color: string;
  examDate?: string;
  difficulty: 1 | 2 | 3 | 4 | 5; // 1: Easy, 5: Very Hard
}

export interface Task {
  id: string;
  subjectId: string;
  title: string;
  durationMinutes: number;
  isCompleted: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface StudySession {
  id: string;
  subjectId: string;
  startTime: string;
  endTime: string;
  activity: string;
  isCompleted: boolean;
}

export interface DailyPlan {
  date: string;
  sessions: StudySession[];
  aiAdvice: string;
}
