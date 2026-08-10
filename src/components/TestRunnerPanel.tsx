import React, { useState } from 'react';
import { TestResult } from '../types';
import { Play, CheckCircle2, XCircle, Terminal, RefreshCw, ShieldCheck } from 'lucide-react';

export const TestRunnerPanel: React.FC = () => {
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const runTests = async () => {
    setIsRunning(true);
    try {
      const res = await fetch('/api/run-tests');
      if (res.ok) {
        const data = await res.json();
        setTestResult(data);
      } else {
        setTestResult({
          success: false,
          exitCode: 1,
          output: 'Failed to trigger python test runner API endpoint.',
        });
      }
    } catch (e: any) {
      setTestResult({
        success: false,
        exitCode: 1,
        output: `Network / server error: ${e.message}`,
      });
    }
    setIsRunning(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 bg-slate-950 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-400" />
              <span>Python Unit Test Execution Suite</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Executes <code className="text-emerald-300 font-mono">python3 test_password_generator.py</code> on the server to verify cryptographic security invariants
            </p>
          </div>

          <button
            onClick={runTests}
            disabled={isRunning}
            className={`px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition shadow-lg ${
              isRunning
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-95'
            }`}
          >
            {isRunning ? (
              <RefreshCw className="w-4 h-4 animate-spin text-emerald-300" />
            ) : (
              <Play className="w-4 h-4 text-emerald-200 fill-current" />
            )}
            <span>{isRunning ? 'Running Tests...' : 'Execute Python Test Suite'}</span>
          </button>
        </div>

        {/* Test Cases Checklist Info */}
        <div className="p-4 sm:p-6 bg-slate-900 border-b border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Length Enforcement Test</strong>
              Verifies that setting password length below 8 returns a validation error.
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Security Guarantee Invariant</strong>
              Runs 50 iterations verifying every generated password contains at least 1 upper, lower, digit, and symbol.
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Ambiguous Character Filter</strong>
              Runs 50 iterations ensuring excluded characters <code className="text-amber-300 font-mono">(0, O, l, 1, I, |)</code> never appear when filtered.
            </div>
          </div>

          <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block">Entropy Bit Calculation</strong>
              Verifies logarithmic mathematical formula <code className="text-cyan-300 font-mono">E = L * log2(R)</code> matches expected values.
            </div>
          </div>
        </div>

        {/* Test Execution Output Box */}
        <div className="p-4 bg-slate-950 font-mono text-xs sm:text-sm">
          <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-800 text-slate-400 text-xs">
            <span>Terminal Terminal Output</span>
            {testResult && (
              <span
                className={`flex items-center gap-1.5 font-bold ${
                  testResult.success ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {testResult.success ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> ALL TESTS PASSED (Exit Code 0)
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" /> TEST SUITE FAILED (Exit Code {testResult.exitCode})
                  </>
                )}
              </span>
            )}
          </div>

          <pre className="p-4 bg-slate-900 rounded-lg text-slate-200 overflow-x-auto min-h-[160px] leading-relaxed border border-slate-800/80">
            {testResult ? (
              <code>{testResult.output}</code>
            ) : (
              <span className="text-slate-500 italic">
                Click "Execute Python Test Suite" above to run unit tests in the Cloud Run Python container...
              </span>
            )}
          </pre>
        </div>
      </div>
    </div>
  );
};
