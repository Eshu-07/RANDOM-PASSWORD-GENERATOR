import React, { useState, useEffect } from 'react';
import { Copy, Download, Check, FileCode, Terminal, Sparkles, Code2 } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

export const CodeInspector: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'app' | 'test'>('app');
  const [appCode, setAppCode] = useState<string>('');
  const [testCode, setTestCode] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetchCode();
  }, []);

  const fetchCode = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/get-python-code');
      if (res.ok) {
        const data = await res.json();
        setAppCode(data.code || '');
      }
    } catch (e) {
      console.error('Failed to fetch python code:', e);
    }

    // Default test code representation if needed
    setTestCode(`#!/usr/bin/env python3
"""
Unit tests for the Cryptographically Secure Password Engine.
Checks:
1. Minimum length enforcement (>= 8)
2. Character set inclusion guarantees
3. Ambiguous character filter
4. Entropy calculation accuracy
"""

import math
import unittest
from password_generator import PasswordEngine, AMBIGUOUS_CHARS


class TestPasswordEngine(unittest.TestCase):

    def test_minimum_length(self):
        pwd, err, pool_size = PasswordEngine.generate_password(
            length=6,
            use_upper=True,
            use_lower=True,
            use_digits=True,
            use_symbols=True,
            exclude_ambiguous=False,
        )
        self.assertIsNone(pwd)
        self.assertIn("at least 8", err)

    def test_security_guarantee_inclusion(self):
        for _ in range(50):
            pwd, err, pool_size = PasswordEngine.generate_password(
                length=16,
                use_upper=True,
                use_lower=True,
                use_digits=True,
                use_symbols=True,
                exclude_ambiguous=False,
            )
            self.assertIsNotNone(pwd)
            self.assertTrue(any(c.isupper() for c in pwd))
            self.assertTrue(any(c.islower() for c in pwd))
            self.assertTrue(any(c.isdigit() for c in pwd))
            self.assertTrue(any(c in "!@#$%^&*()_+-=[]{}|;:,.<>?" for c in pwd))

    def test_exclude_ambiguous_characters(self):
        for _ in range(50):
            pwd, err, pool_size = PasswordEngine.generate_password(
                length=20,
                use_upper=True,
                use_lower=True,
                use_digits=True,
                use_symbols=True,
                exclude_ambiguous=True,
            )
            self.assertIsNotNone(pwd)
            for char in pwd:
                self.assertNotIn(char, AMBIGUOUS_CHARS)

    def test_entropy_calculation(self):
        entropy = PasswordEngine.calculate_entropy(16, 64)
        expected = 16 * math.log2(64)
        self.assertAlmostEqual(entropy, expected, places=4)


if __name__ == "__main__":
    unittest.main()
`);
    setLoading(false);
  };

  const currentCode = activeTab === 'app' ? appCode : testCode;
  const currentFileName = activeTab === 'app' ? 'password_generator.py' : 'test_password_generator.py';

  const handleCopy = async () => {
    const success = await copyToClipboard(currentCode);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([currentCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = currentFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-5xl mx-auto p-2 sm:p-4 font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Code2 className="w-5 h-5 text-cyan-400" />
              <span>Python Source Code Inspector</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Production-grade Python 3.10 codebase with CustomTkinter GUI and cryptographically secure <code className="text-cyan-300">secrets</code> engine
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg flex items-center gap-2 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-cyan-400" />}
              <span>{copied ? 'Copied Code!' : 'Copy Code'}</span>
            </button>

            <a
              href="/api/download-python-file"
              download="password_generator.py"
              onClick={(e) => {
                if (activeTab === 'test') {
                  e.preventDefault();
                  handleDownload();
                }
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg flex items-center gap-2 transition shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Download .py File</span>
            </a>
          </div>
        </div>

        {/* Tab Selectors */}
        <div className="flex border-b border-slate-800 bg-slate-900 px-4">
          <button
            onClick={() => setActiveTab('app')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'app'
                ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileCode className="w-4 h-4" />
            <span>password_generator.py (Main App)</span>
          </button>

          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition ${
              activeTab === 'test'
                ? 'border-cyan-400 text-cyan-400 bg-slate-800/50'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-4 h-4" />
            <span>test_password_generator.py (Unit Tests)</span>
          </button>
        </div>

        {/* Code Content Box */}
        <div className="p-4 bg-slate-950 font-mono text-xs sm:text-sm overflow-x-auto max-h-[600px] overflow-y-auto">
          {loading ? (
            <div className="text-center py-12 text-slate-500">Loading code...</div>
          ) : (
            <pre className="text-slate-300 leading-relaxed">
              <code>
                {currentCode.split('\n').map((line, idx) => (
                  <div key={idx} className="table-row hover:bg-slate-900/60 px-2 rounded">
                    <span className="table-cell text-slate-600 pr-4 select-none text-right w-10">
                      {idx + 1}
                    </span>
                    <span className="table-cell whitespace-pre">{line}</span>
                  </div>
                ))}
              </code>
            </pre>
          )}
        </div>

        {/* Feature Annotations */}
        <div className="p-4 bg-slate-900 border-t border-slate-800 text-xs text-slate-400 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block mb-0.5">Cryptographic Security</strong>
              Uses Python's <code className="text-cyan-300 font-mono">secrets.choice</code> and <code className="text-cyan-300 font-mono">secrets.SystemRandom().shuffle</code> for CSPRNG guarantees.
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block mb-0.5">Strict Inclusion Guarantee</strong>
              Selects at least 1 guaranteed character from each chosen category before filling remaining positions.
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-200 block mb-0.5">PEP 8 & Clean Architecture</strong>
              Fully type-hinted, decoupled engine for headless or GUI execution with CustomTkinter.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
