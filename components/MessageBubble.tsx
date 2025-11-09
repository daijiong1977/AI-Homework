
import React from 'react';
import { Question } from '../types';
import { Button, BackIcon } from './icons/BotIcon';

interface QuestionnaireProps {
  questions: Question[];
  answers: string[];
  onAnswer: (answer: string, questionIndex: number) => void;
  onBack: () => void;
}

const Questionnaire: React.FC<QuestionnaireProps> = ({ questions, answers, onAnswer, onBack }) => {
  const currentQuestionIndex = answers.length;
  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return (
        <div className="p-6 flex flex-col h-full justify-center items-center">
            <div className="text-center">
                <h1 className="text-xl font-bold text-text-header">Generating your plan...</h1>
                <p className="text-text-secondary mt-2">This might take a moment.</p>
            </div>
        </div>
    );
  }

  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="p-6 h-full flex flex-col">
      <header className="flex items-center">
        <button onClick={onBack} className="p-2 -ml-2"><BackIcon /></button>
        <h1 className="text-xl font-bold text-text-header mx-auto">Momentum</h1>
      </header>
      <main className="flex-1 flex flex-col justify-center">
        <div className="text-center">
            <p className="text-text-secondary">To build your plan, I have a few questions...</p>
            <h2 className="text-2xl font-semibold text-text-body mt-4">{currentQuestion.question}</h2>
        </div>
        <div className="mt-8 space-y-3">
          {currentQuestion.options.map((option, index) => (
            <button key={index} onClick={() => onAnswer(option, currentQuestionIndex)} 
            className="w-full p-4 text-center font-semibold text-white bg-gradient-to-r from-brand-blue to-brand-peach rounded-full transition-transform transform hover:scale-105">
              {option}
            </button>
          ))}
        </div>
      </main>
      <footer className="text-center p-4">
        <p className="text-text-secondary text-sm">{currentQuestionIndex + 1} / {questions.length} Questions</p>
        <Button disabled={true}>
            {isLastQuestion ? 'Generate Plan' : 'Next Question'}
        </Button>
      </footer>
    </div>
  );
};

export default Questionnaire;
