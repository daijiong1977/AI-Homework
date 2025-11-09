
import React, { useState, useCallback } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import type { View, Goal, Plan, Question, Task } from './types';
import { generatePlan, generateQuestions } from './services/geminiService';

import Dashboard from './components/ChatWindow';
import NewGoal from './components/ChatInput';
import Questionnaire from './components/MessageBubble';
import GoalReport from './components/icons/SendIcon';

// Mock Data
const MOCK_GOALS: Goal[] = [
  {
    id: '1',
    text: 'Run a 5K in <30 Mins',
    deadline: '2024-12-31',
    progress: 45,
    plan: {
      difficulty: 'Medium',
      feasibility: '85% Realistic',
      why: 'Achievable with consistent training.',
      strategy: 'Focus on building endurance and speed.',
      weeklyPlans: [
        {
          week: 1,
          title: 'Build Speed & Endurance',
          tasks: [
            { id: 't1', day: 1, text: 'Interval Run (4x 400m fast)', completed: true },
            { id: 't2', day: 2, text: 'Rest', completed: true },
            { id: 't3', day: 3, text: 'Tempo Run (20 mins)', completed: false },
            { id: 't4', day: 4, text: 'Rest', completed: false },
            { id: 't5', day: 5, text: 'Easy 5k Run', completed: false },
          ]
        }
      ]
    },
  },
   {
    id: '2',
    text: 'Learn Python',
    deadline: '2024-11-30',
    progress: 20,
    plan: {
        difficulty: 'Medium',
        feasibility: '90% Realistic',
        why: 'Python is beginner friendly.',
        strategy: 'Focus on basics and build a small project.',
        weeklyPlans: [
            {
                week: 1,
                title: 'Python Fundamentals',
                tasks: [
                    { id: 'p1', day: 1, text: 'Review Python syntax (30 min)', completed: false },
                    { id: 'p2', day: 2, text: 'Complete 2 coding exercises', completed: false },
                ]
            }
        ]
    }
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<View>('DASHBOARD');
  const [goals, setGoals] = useState<Goal[]>(MOCK_GOALS);
  const [currentGoal, setCurrentGoal] = useState<{ text: string; deadline: string } | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [generatedPlan, setGeneratedPlan] = useState<Plan | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeGoal, setActiveGoal] = useState<Goal | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);


  const handleStartPlanning = async (text: string, deadline: string) => {
    setIsLoading(true);
    setError(null);
    setCurrentGoal({ text, deadline });
    try {
      const questionsResponse = await generateQuestions(text, deadline);
      if (questionsResponse && questionsResponse.length > 0) {
        setQuestions(questionsResponse);
        setAnswers([]);
        setView('QUESTIONNAIRE');
      } else {
        // Simple goal, generate plan directly
        const plan = await generatePlan(text, deadline, []);
        setGeneratedPlan(plan);
        setView('GOAL_REPORT');
      }
    } catch (e) {
      setError('Sorry, I had trouble generating questions. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnswerQuestion = async (answer: string, questionIndex: number) => {
    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);

    if (questionIndex + 1 >= questions.length) {
      setIsLoading(true);
      setError(null);
      if (!currentGoal) {
        setError("Something went wrong, goal data is missing.");
        setIsLoading(false);
        return;
      }
      try {
        const plan = await generatePlan(currentGoal.text, currentGoal.deadline, newAnswers);
        setGeneratedPlan(plan);
        setView('GOAL_REPORT');
      } catch (e) {
        setError('Sorry, I had trouble generating your plan. Please try again.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleAddPlanToGoals = () => {
    if (currentGoal && generatedPlan) {
      const newGoal: Goal = {
        id: Date.now().toString(),
        text: currentGoal.text,
        deadline: currentGoal.deadline,
        plan: generatedPlan,
        progress: 0,
      };
      setGoals(prev => [...prev, newGoal]);
      setView('DASHBOARD');
      // Reset creation state
      setCurrentGoal(null);
      setGeneratedPlan(null);
      setQuestions([]);
      setAnswers([]);
    }
  };
  
  const handleUpdateTask = (goalId: string, taskId: string, newText: string) => {
    setGoals(prevGoals =>
      prevGoals.map(goal => {
        if (goal.id === goalId) {
          const newPlan = {
            ...goal.plan,
            weeklyPlans: goal.plan.weeklyPlans.map(wp => ({
              ...wp,
              tasks: wp.tasks.map(task =>
                task.id === taskId ? { ...task, text: newText } : task
              ),
            })),
          };
          return { ...goal, plan: newPlan };
        }
        return goal;
      })
    );
  };

  const renderContent = () => {
    switch (view) {
      case 'DASHBOARD':
        return <Dashboard goals={goals} onNewGoal={() => setView('NEW_GOAL')} onUpdateTask={handleUpdateTask} />;
      case 'NEW_GOAL':
        return <NewGoal onStartPlanning={handleStartPlanning} onBack={() => setView('DASHBOARD')} isLoading={isLoading} />;
      case 'QUESTIONNAIRE':
        return <Questionnaire questions={questions} onAnswer={handleAnswerQuestion} onBack={() => setView('NEW_GOAL')} answers={answers} />;
       case 'GOAL_REPORT':
        return <GoalReport plan={generatedPlan} onStartPlan={handleAddPlanToGoals} onBack={() => setView('QUESTIONNAIRE')} isLoading={isLoading} />;
      default:
        return <Dashboard goals={goals} onNewGoal={() => setView('NEW_GOAL')} onUpdateTask={handleUpdateTask} />;
    }
  };

  return (
    <div className="w-full max-w-md mx-auto bg-white font-sans h-screen flex flex-col shadow-2xl rounded-lg">
      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>
      {error && <div className="p-4 bg-red-100 text-red-700 text-center">{error}</div>}
    </div>
  );
};

export default App;
