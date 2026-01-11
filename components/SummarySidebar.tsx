import React from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';
import { SummaryState } from '../types';
import ReactMarkdown from 'react-markdown';

interface SummarySidebarProps {
  isOpen: boolean;
  onClose: () => void;
  summary: SummaryState;
}

export const SummarySidebar: React.FC<SummarySidebarProps> = ({ isOpen, onClose, summary }) => {
  return (
    <div 
      className={`fixed inset-y-0 right-0 w-96 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-30 border-l border-slate-200 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}
    >
      <div className="h-full flex flex-col">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2 text-indigo-700">
            <Sparkles className="w-5 h-5" />
            <h2 className="font-semibold text-lg">AI Analysis</h2>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {summary.isLoading ? (
            <div className="flex flex-col items-center justify-center h-64 space-y-4">
              <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
              <p className="text-slate-500 text-sm animate-pulse">Analyzing contract changes...</p>
            </div>
          ) : summary.error ? (
            <div className="p-4 bg-red-50 text-red-700 rounded-lg flex gap-3 items-start">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm">{summary.error}</p>
            </div>
          ) : summary.content ? (
            <div className="prose prose-sm prose-slate max-w-none">
              <ReactMarkdown>{summary.content}</ReactMarkdown>
            </div>
          ) : (
            <div className="text-center text-slate-400 mt-20">
              <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p>Click "AI Summary" to analyze the differences between documents.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
