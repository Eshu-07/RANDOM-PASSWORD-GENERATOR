import React, { useState } from 'react';
import { CustomTkinterSimulator } from './components/CustomTkinterSimulator';
import { CodeInspector } from './components/CodeInspector';
import { TestRunnerPanel } from './components/TestRunnerPanel';
import { SecurityGuide } from './components/SecurityGuide';
import { Shield, Code, Terminal, BookOpen, Download, Github, Lock, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'simulator' | 'code' | 'tests' | 'guide'>('simulator');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Application Navbar */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 p-0.5 shadow-lg shadow-cyan-500/10">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Lock className="w-5 h-5 text-cyan-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base sm:text-lg text-slate-100 tracking-tight">
                  Random Password Generator
                </h1>
                <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold">
                  Python CustomTkinter
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Cryptographically secure random password generation powered by <code className="text-cyan-300">secrets</code>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/api/download-python-file"
              download="password_generator.py"
              className="px-3.5 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5 transition shadow-sm"
              title="Download standalone password_generator.py file"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Download</span> .py
            </a>
          </div>
        </div>

        {/* View Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex gap-1 border-t border-slate-900 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('simulator')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
              activeTab === 'simulator'
                ? 'border-cyan-400 text-cyan-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>CustomTkinter GUI App</span>
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
              activeTab === 'code'
                ? 'border-cyan-400 text-cyan-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>Python Source Code (.py)</span>
          </button>

          <button
            onClick={() => setActiveTab('tests')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
              activeTab === 'tests'
                ? 'border-cyan-400 text-cyan-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>Python Unit Tests</span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center gap-2 border-b-2 whitespace-nowrap transition ${
              activeTab === 'guide'
                ? 'border-cyan-400 text-cyan-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Cryptographic Security Guide</span>
          </button>
        </div>
      </header>

      {/* Main Body View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 my-2">
        {activeTab === 'simulator' && <CustomTkinterSimulator />}
        {activeTab === 'code' && <CodeInspector />}
        {activeTab === 'tests' && <TestRunnerPanel />}
        {activeTab === 'guide' && <SecurityGuide />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-900 py-6 text-center text-xs text-slate-500 space-y-2">
        <div className="flex items-center justify-center gap-4 text-slate-400">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Python 3.10 + CustomTkinter
          </span>
          <span>•</span>
          <span>CSPRNG <code className="text-cyan-400">secrets</code> Engine</span>
          <span>•</span>
          <span>PEP 8 Compliant</span>
        </div>
        <p>© 2026 Cryptographically Secure Password Generator Application. Standalone Python GUI Software.</p>
      </footer>
    </div>
  );
}
