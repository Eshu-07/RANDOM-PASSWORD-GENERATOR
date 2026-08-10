import React, { useState, useEffect } from 'react';
import { PasswordOptions, PasswordResult, HistoryItem } from '../types';
import { generateClientPassword } from '../utils/cryptoEngine';
import { copyToClipboard } from '../utils/clipboard';
import { Copy, Check, RefreshCw, Lock, ShieldCheck, Terminal, AlertTriangle, Eye, EyeOff } from 'lucide-react';

export const CustomTkinterSimulator: React.FC = () => {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    useUpper: true,
    useLower: true,
    useDigits: true,
    useSymbols: true,
    excludeAmbiguous: false,
    autoCopy: true,
  });

  const [useBackendPython, setUseBackendPython] = useState<boolean>(true);
  const [passwordResult, setPasswordResult] = useState<PasswordResult>({
    password: '',
    poolSize: 0,
    entropy: 0,
    rating: 'Strong',
    color: '#34d399',
    pct: 0.8,
  });

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [copiedStatus, setCopiedStatus] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(true);

  // Generate initial password
  useEffect(() => {
    handleGenerate();
  }, []);

  const handleGenerate = async (customOpts?: PasswordOptions) => {
    const currentOpts = customOpts || opts;
    setIsGenerating(true);

    let res: PasswordResult;

    if (useBackendPython) {
      try {
        const response = await fetch('/api/generate-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(currentOpts),
        });

        if (response.ok) {
          const data = await response.json();
          if (data.error) {
            res = {
              password: '',
              poolSize: 0,
              entropy: 0,
              rating: 'Invalid',
              color: '#ef4444',
              pct: 0,
              error: data.error,
            };
          } else {
            res = data;
          }
        } else {
          // Fallback to client crypto engine if backend endpoint fails
          res = generateClientPassword(currentOpts);
        }
      } catch (err) {
        res = generateClientPassword(currentOpts);
      }
    } else {
      res = generateClientPassword(currentOpts);
    }

    setIsGenerating(false);
    setPasswordResult(res);

    if (res.password && !res.error) {
      // Add to history
      const timeStr = new Date().toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });

      const newItem: HistoryItem = {
        id: Math.random().toString(36).substring(2, 9),
        password: res.password,
        rating: res.rating,
        color: res.color,
        time: timeStr,
      };

      setHistory((prev) => {
        if (prev.length > 0 && prev[0].password === res.password) return prev;
        return [newItem, ...prev.slice(0, 4)];
      });

      // Auto copy
      if (currentOpts.autoCopy) {
        copyTextToClipboard(res.password, true);
      }
    }
  };

  const copyTextToClipboard = async (text: string, silent = false) => {
    if (!text) return;
    const success = await copyToClipboard(text);
    if (success && !silent) {
      setCopiedStatus(true);
      setTimeout(() => setCopiedStatus(false), 1800);
    }
  };

  const copyHistoryItem = async (item: HistoryItem) => {
    await copyTextToClipboard(item.password);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleOptionChange = (key: keyof PasswordOptions, value: any) => {
    const updated = { ...opts, [key]: value };
    setOpts(updated);

    // Validate minimum 2 character types
    const selectedCount = [
      updated.useUpper,
      updated.useLower,
      updated.useDigits,
      updated.useSymbols,
    ].filter(Boolean).length;

    if (selectedCount >= 2 && updated.length >= 8) {
      handleGenerate(updated);
    } else {
      let err = '';
      if (updated.length < 8) err = 'Length must be at least 8 characters.';
      else if (selectedCount < 2) err = 'At least 2 character types must be selected.';
      setPasswordResult((prev) => ({ ...prev, error: err }));
    }
  };

  const selectedTypeCount = [opts.useUpper, opts.useLower, opts.useDigits, opts.useSymbols].filter(
    Boolean
  ).length;

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-4 font-sans text-gray-100">
      {/* Top Bar for Simulator Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span className="font-medium text-slate-300">Engine Backend:</span>
          <span className="font-semibold text-emerald-400">
            {useBackendPython ? 'Python 3.10 `secrets` Server Module' : 'Client Web Crypto API (CSPRNG)'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <label className="cursor-pointer flex items-center gap-2 text-slate-400 hover:text-slate-200 transition">
            <input
              type="checkbox"
              checked={useBackendPython}
              onChange={(e) => setUseBackendPython(e.target.checked)}
              className="rounded bg-slate-800 border-slate-700 text-cyan-500 focus:ring-0"
            />
            <span>Use Server Python Execution</span>
          </label>
        </div>
      </div>

      {/* CUSTOMTKINTER DESKTOP WINDOW FRAME MOCKUP */}
      <div className="bg-[#181825] border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden transition-all">
        {/* CustomTkinter Window Titlebar */}
        <div className="bg-[#11111B] border-b border-slate-800/80 px-4 py-3 flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition cursor-pointer"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 transition cursor-pointer"></div>
            <div className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition cursor-pointer"></div>
            <span className="ml-3 text-xs font-semibold text-slate-400 tracking-wide flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-cyan-400" /> Secure Key — CustomTkinter Password Generator (680x720)
            </span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 bg-slate-900/80 px-2.5 py-0.5 rounded border border-slate-800">
            Python 3.10 + CustomTkinter
          </div>
        </div>

        {/* CustomTkinter Canvas Body */}
        <div className="p-4 sm:p-6 space-y-4 bg-[#181825]">
          {/* Header Branding */}
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-100 flex items-center gap-2 tracking-tight">
              🔐 Secure Key Generator
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Cryptographically secure password engine powered by Python's <code className="bg-slate-900 text-cyan-300 px-1.5 py-0.5 rounded text-xs">secrets</code> module
            </p>
          </div>

          {/* Password Output Box Card */}
          <div className="bg-[#1E1E2E] border border-slate-700/40 rounded-xl p-3.5 sm:p-4 shadow-inner">
            <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
              <div className="relative w-full flex-1">
                <input
                  type={showPassword ? 'text' : 'password'}
                  readOnly
                  value={passwordResult.password || '----------'}
                  placeholder="Click Generate to create password..."
                  className="w-full bg-[#11111B] border border-slate-700 text-cyan-300 font-mono text-base sm:text-lg font-bold px-4 py-3 rounded-lg text-center tracking-wider focus:outline-none select-all"
                />
                <button
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <button
                onClick={() => copyTextToClipboard(passwordResult.password)}
                disabled={!passwordResult.password}
                className={`w-full sm:w-auto px-5 py-3 rounded-lg font-semibold text-sm flex items-center justify-center gap-2 transition shadow-md ${
                  copiedStatus
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#313244] hover:bg-[#45475A] text-slate-200 active:scale-95'
                }`}
              >
                {copiedStatus ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-200" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-cyan-400" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Security Strength Indicator Card */}
          <div className="bg-[#1E1E2E] border border-slate-700/40 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs sm:text-sm">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Security Strength:
              </span>
              <span className="font-bold font-mono" style={{ color: passwordResult.color }}>
                {passwordResult.rating}{' '}
                {passwordResult.entropy > 0 && `(${passwordResult.entropy.toFixed(1)} bits entropy)`}
              </span>
            </div>

            <div className="w-full h-2.5 bg-[#313244] rounded-full overflow-hidden p-0.5">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.max(5, passwordResult.pct * 100)}%`,
                  backgroundColor: passwordResult.color,
                }}
              ></div>
            </div>
          </div>

          {/* Controls Card */}
          <div className="bg-[#1E1E2E] border border-slate-700/40 rounded-xl p-4 sm:p-5 space-y-5">
            {/* Length Control */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="font-bold text-slate-200 text-sm">Password Length</label>
                <div className="flex items-center gap-2">
                  <span className="bg-[#313244] text-cyan-300 text-xs font-bold font-mono px-2.5 py-1 rounded-md border border-slate-700">
                    {opts.length} chars
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <input
                  type="range"
                  min={8}
                  max={64}
                  value={opts.length}
                  onChange={(e) => handleOptionChange('length', parseInt(e.target.value, 10))}
                  className="w-full h-2 bg-[#313244] rounded-lg appearance-none cursor-pointer accent-cyan-400"
                />
                <input
                  type="number"
                  min={8}
                  max={128}
                  value={opts.length}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10);
                    if (!isNaN(val)) {
                      handleOptionChange('length', Math.max(8, Math.min(128, val)));
                    }
                  }}
                  className="w-16 bg-[#11111B] border border-slate-700 text-center text-sm font-mono font-bold text-slate-200 py-1 rounded focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Character Type Checkboxes */}
            <div>
              <label className="font-bold text-slate-200 text-sm block mb-2.5">
                Character Types (At least 2 required)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center gap-3 bg-[#11111B] hover:bg-[#181825] px-3.5 py-2.5 rounded-lg border border-slate-800 cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={opts.useUpper}
                    onChange={(e) => handleOptionChange('useUpper', e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-sm font-medium text-slate-300">Uppercase (A-Z)</span>
                </label>

                <label className="flex items-center gap-3 bg-[#11111B] hover:bg-[#181825] px-3.5 py-2.5 rounded-lg border border-slate-800 cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={opts.useLower}
                    onChange={(e) => handleOptionChange('useLower', e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-sm font-medium text-slate-300">Lowercase (a-z)</span>
                </label>

                <label className="flex items-center gap-3 bg-[#11111B] hover:bg-[#181825] px-3.5 py-2.5 rounded-lg border border-slate-800 cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={opts.useDigits}
                    onChange={(e) => handleOptionChange('useDigits', e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-sm font-medium text-slate-300">Numbers (0-9)</span>
                </label>

                <label className="flex items-center gap-3 bg-[#11111B] hover:bg-[#181825] px-3.5 py-2.5 rounded-lg border border-slate-800 cursor-pointer transition">
                  <input
                    type="checkbox"
                    checked={opts.useSymbols}
                    onChange={(e) => handleOptionChange('useSymbols', e.target.checked)}
                    className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                  />
                  <span className="text-sm font-medium text-slate-300">Symbols (!@#$)</span>
                </label>
              </div>
            </div>

            {/* Switches / Toggles */}
            <div className="space-y-2 pt-1 border-t border-slate-800/80">
              <label className="flex items-center justify-between cursor-pointer py-1.5">
                <span className="text-xs sm:text-sm text-slate-300">
                  Exclude Ambiguous Characters <code className="text-amber-300 font-mono">(0, O, l, 1, I, |)</code>
                </span>
                <input
                  type="checkbox"
                  checked={opts.excludeAmbiguous}
                  onChange={(e) => handleOptionChange('excludeAmbiguous', e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-cyan-500 focus:ring-0"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer py-1.5">
                <span className="text-xs sm:text-sm text-slate-300">Auto-copy to clipboard on generation</span>
                <input
                  type="checkbox"
                  checked={opts.autoCopy}
                  onChange={(e) => handleOptionChange('autoCopy', e.target.checked)}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-0"
                />
              </label>
            </div>

            {/* Validation Error Banner */}
            {passwordResult.error && (
              <div className="bg-red-950/70 border border-red-800/80 rounded-lg p-3 text-red-300 text-xs sm:text-sm flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                <span>Validation Error: {passwordResult.error}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => handleGenerate()}
              disabled={selectedTypeCount < 2 || opts.length < 8 || isGenerating}
              className={`sm:col-span-2 py-3.5 px-6 rounded-xl font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 transition shadow-lg ${
                selectedTypeCount < 2 || opts.length < 8
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white active:scale-[0.98]'
              }`}
            >
              <RefreshCw className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>⚡ GENERATE PASSWORD</span>
            </button>

            <button
              onClick={() => copyTextToClipboard(passwordResult.password)}
              disabled={!passwordResult.password}
              className="py-3.5 px-4 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center gap-2 transition shadow-lg disabled:opacity-50 active:scale-[0.98]"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Clipboard</span>
            </button>
          </div>

          {/* Session History Card */}
          <div className="bg-[#1E1E2E] border border-slate-700/40 rounded-xl p-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <span>🕒 Session History (Last 5 Passwords)</span>
            </h3>

            {history.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500 italic">
                No generated passwords in this session yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#11111B] border border-slate-800 rounded-lg p-2.5 flex items-center justify-between gap-2 text-xs hover:border-slate-700 transition"
                  >
                    <span className="font-mono text-slate-500 text-[11px] w-14 shrink-0">{item.time}</span>
                    <span className="font-mono text-slate-200 font-semibold truncate flex-1 tracking-wide">
                      {item.password}
                    </span>
                    <span
                      className="font-bold text-[11px] px-2 py-0.5 rounded border border-slate-800 shrink-0"
                      style={{ color: item.color }}
                    >
                      {item.rating}
                    </span>
                    <button
                      onClick={() => copyHistoryItem(item)}
                      className="px-2.5 py-1 rounded bg-[#313244] hover:bg-[#45475A] text-slate-200 text-[11px] font-medium transition shrink-0"
                    >
                      {copiedId === item.id ? '✓ Copied' : 'Copy'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
