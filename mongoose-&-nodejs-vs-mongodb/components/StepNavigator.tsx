import React from 'react';
import { CheckpointStep } from '../types';

interface StepNavigatorProps {
  steps: CheckpointStep[];
  currentStepIndex: number;
  onStepClick: (index: number) => void;
}

const StepNavigator: React.FC<StepNavigatorProps> = ({ steps, currentStepIndex, onStepClick }) => {
  return (
    <div className="bg-slate-900 border-r border-slate-700 w-64 flex-shrink-0 flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-950">
        <h2 className="text-mongo-green font-bold text-lg tracking-tight">Checkpoint Steps</h2>
      </div>
      <div className="flex-1 overflow-y-auto">
        <ul className="space-y-0.5 p-2">
          {steps.map((step, index) => {
            const isActive = index === currentStepIndex;
            const isCompleted = index < currentStepIndex;

            return (
              <li key={step.id}>
                <button
                  onClick={() => onStepClick(index)}
                  className={`w-full text-left px-3 py-3 rounded-md text-sm transition-all duration-200 flex items-center gap-2 ${
                    isActive
                      ? 'bg-mongo-green/20 text-mongo-green border border-mongo-green/50'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${
                    isActive ? 'bg-mongo-green animate-pulse' : isCompleted ? 'bg-blue-500' : 'bg-slate-600'
                  }`} />
                  <span className="truncate font-medium">{step.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default StepNavigator;