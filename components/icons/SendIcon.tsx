
import React from 'react';
import { Plan } from '../../types';
import { Button, BackIcon } from './BotIcon';
import { Card } from './UserIcon';

interface GoalReportProps {
  plan: Plan | null;
  onStartPlan: () => void;
  onBack: () => void;
  isLoading: boolean;
}

const GoalReport: React.FC<GoalReportProps> = ({ plan, onStartPlan, onBack, isLoading }) => {
  if (isLoading || !plan) {
    return (
      <div className="p-6 flex flex-col h-full justify-center items-center">
        <div className="text-center">
          <h1 className="text-xl font-bold text-text-header">Generating your plan...</h1>
          <p className="text-text-secondary mt-2">Our AI is crafting the perfect strategy for you.</p>
          <div className="mt-4 w-16 h-16 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="p-6 sticky top-0 bg-white/80 backdrop-blur-sm z-10">
        <div className="flex items-center">
            <button onClick={onBack} className="p-2 -ml-2"><BackIcon /></button>
            <h1 className="text-xl font-bold text-text-header mx-auto">Momentum</h1>
        </div>
      </header>

      <main className="flex-1 px-6 pb-24">
        <h2 className="text-2xl font-bold text-text-header">Goal Report</h2>
        
        <div className="mt-4">
            <span className="px-3 py-1 text-sm font-semibold text-brand-orange bg-light-peach rounded-full">
                Difficulty: {plan.difficulty}
            </span>
            <p className="mt-2 text-text-body">{plan.why}</p>
        </div>

        <div className="mt-6">
            <h3 className="text-lg font-bold text-text-header">Your Action Plan</h3>
            {plan.weeklyPlans.map(week => (
                <div key={week.week} className="mt-4">
                    <h4 className="font-semibold text-text-body">Week {week.week}: {week.title}</h4>
                    <ul className="mt-2 space-y-3">
                        {week.tasks.map(task => (
                            <li key={task.id}>
                                <Card className="bg-white p-4 flex items-center">
                                    <div className="w-5 h-5 border-2 border-border-color rounded"></div>
                                    <span className="ml-3 text-text-body">{task.text}</span>
                                </Card>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
      </main>
      
      <footer className="fixed bottom-0 left-0 right-0 w-full max-w-md mx-auto p-4 bg-white/80 backdrop-blur-sm border-t border-border-color">
          <Button onClick={onStartPlan}>
            Start My Plan!
          </Button>
      </footer>
    </div>
  );
};

export default GoalReport;
