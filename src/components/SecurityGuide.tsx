import React from 'react';
import { Shield, KeyRound, Cpu, AlertTriangle, CheckCircle, Calculator } from 'lucide-react';

export const SecurityGuide: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-4 font-sans text-slate-200 space-y-6">
      {/* Intro Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2.5">
          <Shield className="w-6 h-6 text-cyan-400" />
          <span>Cryptographic Security & Entropy Standard</span>
        </h2>
        <p className="text-sm text-slate-300 leading-relaxed">
          In cybersecurity, the strength of a random password depends on two critical factors: the <strong>random number generator algorithm</strong> and the <strong>bit entropy</strong> of the generated output string.
        </p>

        {/* secrets vs random comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="bg-red-950/40 border border-red-900/60 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Insecure: Standard `random` Module</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Python's standard <code className="text-red-300 font-mono">random</code> module uses the <strong>Mersenne Twister (MT19937)</strong> algorithm. It is completely deterministic. An attacker who observes <strong>624 generated outputs</strong> can reconstruct the entire internal state and predict every future password!
            </p>
          </div>

          <div className="bg-emerald-950/40 border border-emerald-900/60 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>Cryptographically Secure: `secrets` Module</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Python's <code className="text-emerald-300 font-mono">secrets</code> module accesses the operating system's Cryptographically Secure Pseudorandom Number Generator (CSPRNG), such as <code className="text-emerald-300 font-mono">/dev/urandom</code> on Linux/macOS or <code className="text-emerald-300 font-mono">BCryptGenRandom</code> on Windows. It is immune to state reconstruction.
            </p>
          </div>
        </div>
      </div>

      {/* Entropy Math Explanation */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Calculator className="w-5 h-5 text-purple-400" />
          <span>Entropy Math & Character Pool Sizes</span>
        </h3>

        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 font-mono text-xs sm:text-sm text-cyan-300">
          Entropy (E) = Length (L) × log₂ (Pool Size R)
        </div>

        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
          When options are selected, character pools combine to form the total set size ($R$):
        </p>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-slate-300">
          <li className="bg-slate-950 p-2.5 rounded border border-slate-800">
            • Uppercase A-Z: 26 characters
          </li>
          <li className="bg-slate-950 p-2.5 rounded border border-slate-800">
            • Lowercase a-z: 26 characters
          </li>
          <li className="bg-slate-950 p-2.5 rounded border border-slate-800">
            • Numbers 0-9: 10 characters
          </li>
          <li className="bg-slate-950 p-2.5 rounded border border-slate-800">
            • Symbols (!@#$): 32 characters
          </li>
        </ul>

        <p className="text-xs text-slate-400">
          Combined pool R = 26 + 26 + 10 + 32 = 94. For a length L = 16, total entropy is 16 × log₂(94) ≈ 104.8 bits.
        </p>
      </div>

      {/* Time to Crack Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-400" />
          <span>Brute-Force Resistance Matrix</span>
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono">
                <th className="py-2.5 px-3">Entropy Bits</th>
                <th className="py-2.5 px-3">Rating</th>
                <th className="py-2.5 px-3">Combinations</th>
                <th className="py-2.5 px-3">Estimated Time to Crack (100 Trillion/sec GPU Cluster)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono">
              <tr className="bg-red-950/20 text-red-300">
                <td className="py-2.5 px-3 font-bold">&lt; 45 bits</td>
                <td className="py-2.5 px-3">Weak</td>
                <td className="py-2.5 px-3">~ 3.5 × 10¹³</td>
                <td className="py-2.5 px-3">Less than 1 second (Instantaneous)</td>
              </tr>
              <tr className="bg-amber-950/20 text-amber-300">
                <td className="py-2.5 px-3 font-bold">45 - 65 bits</td>
                <td className="py-2.5 px-3">Moderate</td>
                <td className="py-2.5 px-3">~ 3.6 × 10¹⁹</td>
                <td className="py-2.5 px-3">4 days to a few months</td>
              </tr>
              <tr className="bg-emerald-950/20 text-emerald-300">
                <td className="py-2.5 px-3 font-bold">65 - 85 bits</td>
                <td className="py-2.5 px-3">Strong</td>
                <td className="py-2.5 px-3">~ 3.8 × 10²⁵</td>
                <td className="py-2.5 px-3">Over 100,000 years</td>
              </tr>
              <tr className="bg-cyan-950/20 text-cyan-300">
                <td className="py-2.5 px-3 font-bold">&gt; 85 bits</td>
                <td className="py-2.5 px-3">Very Strong</td>
                <td className="py-2.5 px-3">&gt; 1.0 × 10³⁰</td>
                <td className="py-2.5 px-3">Trillions of years (Exceeds Universe Lifetime)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
