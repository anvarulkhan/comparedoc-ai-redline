import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, ArrowRightLeft, FileText, Download, RotateCcw, FileType, ChevronDown } from 'lucide-react';
import { DiffResult } from '../types';

interface HeaderProps {
  stats: DiffResult;
  onGenerateSummary: () => void;
  onClear: () => void;
  onSyncToggle: (enabled: boolean) => void;
  onExportPDF: () => void;
  onExportDOCX: () => void;
  isSyncEnabled: boolean;
  isSummaryLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  stats, 
  onGenerateSummary, 
  onClear,
  onSyncToggle,
  onExportPDF,
  onExportDOCX,
  isSyncEnabled,
  isSummaryLoading
}) => {
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <FileText className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="font-semibold text-slate-900 leading-tight">CompareDoc</h1>
          <p className="text-xs text-slate-500 font-medium tracking-wide">AI REDLINE</p>
        </div>
      </div>

      {/* Stats Pill */}
      <div className="hidden md:flex items-center gap-6 bg-slate-50 px-4 py-1.5 rounded-full border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          <span className="text-sm font-medium text-slate-700">{stats.deletions} Deletions</span>
        </div>
        <div className="w-px h-4 bg-slate-300"></div>
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500"></span>
          <span className="text-sm font-medium text-slate-700">{stats.additions} Insertions</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button 
          onClick={() => onSyncToggle(!isSyncEnabled)}
          className={`p-2 rounded-md transition-colors ${isSyncEnabled ? 'bg-indigo-50 text-indigo-600' : 'text-slate-400 hover:text-slate-600'}`}
          title="Toggle Sync Scroll"
        >
          <ArrowRightLeft className="w-5 h-5" />
        </button>
        
        <button 
          onClick={onClear}
          className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-md transition-colors"
          title="Clear All"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        <div className="h-6 w-px bg-slate-200 mx-1"></div>

        {/* Export Dropdown */}
        <div className="relative" ref={menuRef}>
          <button 
            onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-md transition-colors"
            title="Export Document"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
            <ChevronDown className="w-3 h-3 ml-0.5" />
          </button>
          
          {isExportMenuOpen && (
            <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <button 
                onClick={() => {
                  onExportPDF();
                  setIsExportMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <FileText className="w-4 h-4 text-red-500" />
                Download PDF
              </button>
              <button 
                onClick={() => {
                  onExportDOCX();
                  setIsExportMenuOpen(false);
                }}
                className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 transition-colors"
              >
                <FileType className="w-4 h-4 text-blue-600" />
                Download DOCX
              </button>
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-slate-200 mx-2"></div>

        <button 
          onClick={onGenerateSummary}
          disabled={isSummaryLoading}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white text-sm font-medium rounded-lg shadow-sm transition-all hover:shadow-md active:scale-95"
        >
          <Sparkles className={`w-4 h-4 ${isSummaryLoading ? 'animate-spin' : ''}`} />
          <span>{isSummaryLoading ? 'Analyzing...' : 'AI Summary'}</span>
        </button>
      </div>
    </header>
  );
};
