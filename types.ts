
export type View = 'DASHBOARD' | 'NEW_GOAL' | 'QUESTIONNAIRE' | 'GOAL_REPORT' | 'TASK_DETAIL' | 'ON_TRACK';

export interface Task {
  id: string;
  day: number;
  text: string;
  completed: boolean;
}

export interface WeeklyPlan {
  week: number;
  title: string;
  tasks: Task[];
}

export interface Plan {
  difficulty: string;
  feasibility: string;
  why: string;
  strategy: string;
  weeklyPlans: WeeklyPlan[];
}

export interface Goal {
  id: string;
  text: string;
  deadline: string;
  plan: Plan;
  progress: number;
}

export interface Question {
  question: string;
  options: string[];
}
