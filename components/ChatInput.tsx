
import React, { useState } from 'react';
import { Button, BackIcon, CalendarIcon, ClockIcon } from './icons/BotIcon';

interface NewGoalProps {
  onStartPlanning: (text: string, deadline: string) => void;
  onBack: () => void;
  isLoading: boolean;
}

const NewGoal: React.FC<NewGoalProps> = ({ onStartPlanning, onBack, isLoading }) => {
  const [goalText, setGoalText] = useState('');
  const [deadline, setDeadline] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (goalText.trim() && deadline) {
      onStartPlanning(goalText, deadline);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      <header className="flex items-center">
        <button onClick={onBack} className="p-2 -ml-2"><BackIcon /></button>
      </header>
      <main className="flex-1 flex flex-col justify-center">
        <h1 className="text-3xl font-bold text-text-header">Momentum</h1>
        <h2 className="text-2xl text-text-body mt-8">What's your new goal?</h2>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="relative">
            <input
              type="text"
              value={goalText}
              onChange={(e) => setGoalText(e.target.value)}
              placeholder="e.g, Run a 5K in 30 minutes"
              className="w-full p-4 border border-border-color rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary">
              <CalendarIcon />
            </div>
          </div>
          <div className="relative">
             <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full p-4 border border-border-color rounded-lg focus:ring-2 focus:ring-brand-blue focus:outline-none text-text-secondary"
            />
          </div>
          <Button type="submit" disabled={isLoading || !goalText.trim() || !deadline}>
            {isLoading ? 'Planning...' : 'Start Planning'}
          </Button>
        </form>
      </main>
    </div>
  );
};

export default NewGoal;
