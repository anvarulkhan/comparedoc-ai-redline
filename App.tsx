import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { SummarySidebar } from './components/SummarySidebar';
import { computeDiff } from './utils/diffEngine';
import { generateDiffSummary } from './services/geminiService';
import { DiffResult, SummaryState } from './types';
import { extractTextFromFile, exportToPDF, exportToDOCX } from './utils/documentUtils';
import { Upload } from 'lucide-react';

// Placeholder text for demo
const INITIAL_ORIGINAL = `MASTER SERVICES AGREEMENT

This Master Services Agreement ("Agreement") is entered into as of January 1, 2023 ("Effective Date") by and between TechSolutions Inc., a Delaware corporation ("Provider"), and Global Corp LLC, a California limited liability company ("Client").

1. DEFINITIONS
"Confidential Information" means any non-public information disclosed by one party to the other party, either directly or indirectly, in writing, orally or by inspection of tangible objects, that is designated as "Confidential," "Proprietary" or some similar designation.

2. SERVICES
Provider agrees to perform the services described in the applicable Statement of Work (SOW). Each SOW shall be subject to the terms and conditions of this Agreement.

3. TERM AND TERMINATION
3.1 Term. This Agreement shall commence on the Effective Date and shall continue for a period of one (1) year, unless earlier terminated in accordance with this Section 3.
3.2 Termination for Convenience. Client may terminate this Agreement for any reason upon sixty (60) days prior written notice to Provider.`;

const INITIAL_MODIFIED = `AMENDED AND RESTATED MASTER SERVICES AGREEMENT

This Amended and Restated Master Services Agreement ("Agreement") is entered into as of February 15, 2024 ("Effective Date") by and between TechSolutions Inc., a Delaware corporation ("Provider"), and Global Corp LLC, a Delaware limited liability company ("Client").

1. DEFINITIONS
"Confidential Information" means any non-public information disclosed by one party to the other party, either directly or indirectly, in writing, orally or by inspection of tangible objects, that is designated as "Confidential," "Proprietary" or some similar designation.
"Data" means all electronic data or information submitted by Client to the Services.

2. SCOPE OF SERVICES
Provider agrees to perform the services described in the applicable Statement of Work (SOW). Each SOW shall be subject to the terms and conditions of this Agreement. In the event of a conflict between the terms of this Agreement and a SOW, the terms of the SOW shall govern solely with respect to that specific project.

3. TERM AND TERMINATION
3.1 Term. This Agreement shall commence on the Effective Date and shall continue for a period of three (3) years, unless earlier terminated in accordance with this Section 3.
3.2 Termination for Convenience. Client may terminate this Agreement for any reason upon thirty (30) days prior written notice to Provider.`;

const App: React.FC = () => {
  const [originalText, setOriginalText] = useState(INITIAL_ORIGINAL);
  const [modifiedText, setModifiedText] = useState(INITIAL_MODIFIED);
  const [diffResult, setDiffResult] = useState<DiffResult>({ html: '', additions: 0, deletions: 0 });
  
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [summaryState, setSummaryState] = useState<SummaryState>({
    isLoading: false,
    content: null,
    error: null
  });

  const [isSyncEnabled, setIsSyncEnabled] = useState(true);

  // Refs for sync scrolling
  const originalRef = useRef<HTMLTextAreaElement>(null);
  const modifiedRef = useRef<HTMLTextAreaElement>(null);
  const diffRef = useRef<HTMLDivElement>(null);
  const isScrollingRef = useRef<string | null>(null);
  
  // Refs for file uploads
  const originalFileRef = useRef<HTMLInputElement>(null);
  const modifiedFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Debounce diff calculation slightly for performance if text gets large
    const timer = setTimeout(() => {
      const result = computeDiff(originalText, modifiedText);
      setDiffResult(result);
    }, 100);
    return () => clearTimeout(timer);
  }, [originalText, modifiedText]);

  const handleScroll = (source: 'original' | 'modified' | 'diff') => (e: React.UIEvent) => {
    if (!isSyncEnabled) return;
    
    // Prevent recursive scroll events
    if (isScrollingRef.current && isScrollingRef.current !== source) return;
    
    isScrollingRef.current = source;
    const target = e.currentTarget;
    const percentage = target.scrollTop / (target.scrollHeight - target.clientHeight);

    const refs = {
      original: originalRef.current,
      modified: modifiedRef.current,
      diff: diffRef.current
    };

    Object.entries(refs).forEach(([key, ref]) => {
      if (key !== source && ref) {
        ref.scrollTop = percentage * (ref.scrollHeight - ref.clientHeight);
      }
    });

    // Reset lock after a short delay
    setTimeout(() => {
      isScrollingRef.current = null;
    }, 50);
  };

  const handleGenerateSummary = async () => {
    setIsSummaryOpen(true);
    setSummaryState(prev => ({ ...prev, isLoading: true, error: null }));
    
    try {
      const summary = await generateDiffSummary(originalText, modifiedText);
      setSummaryState({ isLoading: false, content: summary, error: null });
    } catch (err) {
      setSummaryState({ 
        isLoading: false, 
        content: null, 
        error: "Failed to generate summary. Please check your API key or connection." 
      });
    }
  };

  const handleClear = () => {
    if (window.confirm("Are you sure you want to clear all text?")) {
      setOriginalText('');
      setModifiedText('');
      setSummaryState({ isLoading: false, content: null, error: null });
    }
  };

  // File Upload Handlers
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isOriginal: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await extractTextFromFile(file);
      if (isOriginal) {
        setOriginalText(text);
      } else {
        setModifiedText(text);
      }
    } catch (error) {
      alert((error as Error).message);
    } finally {
      // Reset input
      e.target.value = '';
    }
  };

  const triggerUpload = (ref: React.RefObject<HTMLInputElement | null>) => {
    ref.current?.click();
  };

  // Export Handlers
  const handleExportPDF = () => {
    exportToPDF('diff-container', 'comparison-redline');
  };

  const handleExportDOCX = () => {
    exportToDOCX(diffResult.html, 'comparison-redline');
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header 
        stats={diffResult} 
        onGenerateSummary={handleGenerateSummary}
        onClear={handleClear}
        onSyncToggle={setIsSyncEnabled}
        onExportPDF={handleExportPDF}
        onExportDOCX={handleExportDOCX}
        isSyncEnabled={isSyncEnabled}
        isSummaryLoading={summaryState.isLoading}
      />

      <div className="flex-1 flex overflow-hidden bg-slate-100 p-4 gap-4">
        {/* Hidden inputs for file upload */}
        <input 
          type="file" 
          ref={originalFileRef} 
          className="hidden" 
          accept=".txt,.md,.docx"
          onChange={(e) => handleFileUpload(e, true)}
        />
        <input 
          type="file" 
          ref={modifiedFileRef} 
          className="hidden" 
          accept=".txt,.md,.docx"
          onChange={(e) => handleFileUpload(e, false)}
        />

        {/* Layout: 3 Columns on LG screens */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
          
          {/* Column 1: Original */}
          <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:border-indigo-300 transition-colors">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Original Text</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 mr-2">{originalText.length} chars</span>
                <button 
                  onClick={() => triggerUpload(originalFileRef)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-500"
                  title="Upload Document (.docx, .txt)"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              ref={originalRef}
              className="flex-1 w-full p-4 resize-none outline-none font-mono text-sm leading-relaxed text-slate-700 bg-white"
              value={originalText}
              onChange={(e) => setOriginalText(e.target.value)}
              onScroll={handleScroll('original')}
              placeholder="Paste or upload original document..."
              spellCheck={false}
            />
          </div>

          {/* Column 2: Modified */}
          <div className="flex flex-col bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden group hover:border-indigo-300 transition-colors">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-2 flex justify-between items-center">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Modified Text</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400 mr-2">{modifiedText.length} chars</span>
                <button 
                  onClick={() => triggerUpload(modifiedFileRef)}
                  className="p-1 hover:bg-slate-200 rounded text-slate-500"
                  title="Upload Document (.docx, .txt)"
                >
                  <Upload className="w-4 h-4" />
                </button>
              </div>
            </div>
            <textarea
              ref={modifiedRef}
              className="flex-1 w-full p-4 resize-none outline-none font-mono text-sm leading-relaxed text-slate-700 bg-white"
              value={modifiedText}
              onChange={(e) => setModifiedText(e.target.value)}
              onScroll={handleScroll('modified')}
              placeholder="Paste or upload modified document..."
              spellCheck={false}
            />
          </div>

          {/* Column 3: Redline Output */}
          <div className="flex flex-col bg-white rounded-xl shadow-md border border-indigo-100 overflow-hidden ring-1 ring-indigo-50">
            <div className="bg-indigo-50/50 border-b border-indigo-100 px-4 py-2 flex justify-between items-center">
              <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                Redline Comparison
              </span>
            </div>
            <div
              id="diff-container"
              ref={diffRef}
              className="flex-1 w-full p-4 overflow-y-auto font-mono text-sm leading-relaxed text-slate-800 bg-white"
              onScroll={handleScroll('diff')}
              dangerouslySetInnerHTML={{ __html: diffResult.html || '<span class="text-slate-400 italic">No text to compare...</span>' }}
            />
          </div>

        </div>
      </div>

      <SummarySidebar 
        isOpen={isSummaryOpen} 
        onClose={() => setIsSummaryOpen(false)}
        summary={summaryState}
      />
    </div>
  );
};

export default App;
