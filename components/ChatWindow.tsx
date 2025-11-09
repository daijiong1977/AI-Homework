
import React, { useState } from 'react';
import { Goal } from '../types';
import { Card } from './icons/UserIcon';
import { PlusIcon, GoalsIcon, SettingsIcon, EditIcon } from './icons/BotIcon';

interface DashboardProps {
  goals: Goal[];
  onNewGoal: () => void;
  onUpdateTask: (goalId: string, taskId: string, newText: string) => void;
}

const getToday = () => {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const now = new Date();
    return `${dayNames[now.getDay()]}, ${monthNames[now.getMonth()]} ${now.getDate()}`;
}

const Dashboard: React.FC<DashboardProps> = ({ goals, onNewGoal, onUpdateTask }) => {
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [editedTaskText, setEditedTaskText] = useState('');

    const todayTasks = goals.flatMap(g => 
      g.plan.weeklyPlans.flatMap(wp => 
        wp.tasks.map(task => ({ ...task, goalId: g.id }))
      )
    ).slice(0, 4); // Simplified for demo

    const handleEditClick = (task: typeof todayTasks[0]) => {
      setEditingTaskId(task.id);
      setEditedTaskText(task.text);
    };

    const handleSaveTask = (goalId: string, taskId: string) => {
      const trimmedText = editedTaskText.trim();
      if (trimmedText) {
        onUpdateTask(goalId, taskId, trimmedText);
      }
      setEditingTaskId(null);
      setEditedTaskText('');
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, goalId: string, taskId: string) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSaveTask(goalId, taskId);
      } else if (e.key === 'Escape') {
        setEditingTaskId(null);
        setEditedTaskText('');
      }
    };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <header className="p-6">
        <h1 className="text-3xl font-bold text-text-header">Momentum</h1>
        <h2 className="text-xl font-semibold text-text-body mt-8">Your Dashboard</h2>
      </header>

      <div className="pl-6 w-full">
        <div className="flex overflow-x-auto space-x-4 pb-4">
          {goals.map(goal => (
            <Card key={goal.id} className="min-w-[280px] bg-gradient-to-br from-brand-blue to-brand-peach text-white p-5 flex flex-col justify-between">
                <div>
                    <h3 className="font-bold text-xl">{goal.text}</h3>
                    <p className="text-sm opacity-80 mt-2">{goal.progress}% Complete</p>
                </div>
                <div className="mt-6">
                    <div className="w-full bg-white/30 rounded-full h-1.5">
                        <div className="bg-white rounded-full h-1.5" style={{ width: `${goal.progress}%` }}></div>
                    </div>
                    <p className="text-right text-xs opacity-80 mt-1">9 Days Left</p>
                </div>
            </Card>
          ))}
        </div>
      </div>

      <main className="flex-1 p-6">
        <Card className="bg-white p-5">
            <h3 className="font-bold text-lg text-text-header">Today's Tasks</h3>
            <p className="text-sm text-text-secondary">{getToday()}</p>
            <ul className="mt-4 space-y-3">
                {todayTasks.map(task => (
                    <li key={task.id} className="flex items-center justify-between group">
                        <div className="flex items-center flex-1 mr-2">
                            <input type="radio" checked={task.completed} className="form-radio h-5 w-5 text-brand-blue border-border-color focus:ring-brand-blue" />
                            {editingTaskId === task.id ? (
                              <input
                                type="text"
                                value={editedTaskText}
                                onChange={(e) => setEditedTaskText(e.target.value)}
                                onBlur={() => handleSaveTask(task.goalId, task.id)}
                                onKeyDown={(e) => handleInputKeyDown(e, task.goalId, task.id)}
                                className="ml-3 text-text-body bg-transparent border-b border-brand-blue focus:outline-none w-full"
                                autoFocus
                              />
                            ) : (
                              <span className="ml-3 text-text-body">{task.text}</span>
                            )}
                        </div>
                        {editingTaskId !== task.id && (
                          <button onClick={() => handleEditClick(task)} className="opacity-0 group-hover:opacity-100 transition-opacity p-1">
                              <EditIcon />
                          </button>
                        )}
                    </li>
                ))}
            </ul>
        </Card>
      </main>
        
        <footer className="sticky bottom-0 bg-white/80 backdrop-blur-sm p-4 border-t border-border-color">
            <div className="flex justify-around items-center">
                <button className="flex flex-col items-center text-brand-blue">
                    <GoalsIcon />
                    <span className="text-xs font-bold mt-1">Goals</span>
                </button>
                <button onClick={onNewGoal} className="bg-gradient-to-br from-brand-blue to-brand-peach rounded-full p-4 text-white shadow-lg -mt-10">
                    <PlusIcon />
                </button>
                <button className="flex flex-col items-center text-text-secondary">
                    <SettingsIcon />
                    <span className="text-xs mt-1">Settings</span>
                </button>
            </div>
      </footer>
    </div>
  );
};

export default Dashboard;
