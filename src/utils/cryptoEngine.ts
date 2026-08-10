import { PasswordOptions, PasswordResult } from '../types';

const AMBIGUOUS_SET = new Set(['0', 'O', 'o', '1', 'l', 'I', '|', '`', "'", '"']);
const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

// Secure random index using browser Web Crypto API
function getSecureRandomInt(max: number): number {
  if (max <= 0) return 0;
  const array = new Uint32Array(1);
  window.crypto.getRandomValues(array);
  return array[0] % max;
}

// Secure shuffle using Fisher-Yates and Web Crypto API
function secureShuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function generateClientPassword(opts: PasswordOptions): PasswordResult {
  if (opts.length < 8) {
    return {
      password: '',
      poolSize: 0,
      entropy: 0,
      rating: 'Invalid',
      color: '#ef4444',
      pct: 0,
      error: 'Length must be at least 8 characters.',
    };
  }

  const pools: { name: string; chars: string }[] = [];

  if (opts.useUpper) {
    let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (opts.excludeAmbiguous) {
      chars = chars.split('').filter((c) => !AMBIGUOUS_SET.has(c)).join('');
    }
    pools.push({ name: 'uppercase', chars });
  }

  if (opts.useLower) {
    let chars = 'abcdefghijklmnopqrstuvwxyz';
    if (opts.excludeAmbiguous) {
      chars = chars.split('').filter((c) => !AMBIGUOUS_SET.has(c)).join('');
    }
    pools.push({ name: 'lowercase', chars });
  }

  if (opts.useDigits) {
    let chars = '0123456789';
    if (opts.excludeAmbiguous) {
      chars = chars.split('').filter((c) => !AMBIGUOUS_SET.has(c)).join('');
    }
    pools.push({ name: 'digits', chars });
  }

  if (opts.useSymbols) {
    let chars = SYMBOLS;
    if (opts.excludeAmbiguous) {
      chars = chars.split('').filter((c) => !AMBIGUOUS_SET.has(c)).join('');
    }
    pools.push({ name: 'symbols', chars });
  }

  if (pools.length < 2) {
    return {
      password: '',
      poolSize: 0,
      entropy: 0,
      rating: 'Invalid',
      color: '#ef4444',
      pct: 0,
      error: 'At least 2 character types must be selected.',
    };
  }

  const guaranteedChars: string[] = [];
  const combinedPool: string[] = [];

  for (const pool of pools) {
    if (!pool.chars) {
      return {
        password: '',
        poolSize: 0,
        entropy: 0,
        rating: 'Invalid',
        color: '#ef4444',
        pct: 0,
        error: `Selected options yielded an empty pool for ${pool.name}.`,
      };
    }
    // Guarantee at least 1 character from each selected pool
    const idx = getSecureRandomInt(pool.chars.length);
    guaranteedChars.push(pool.chars[idx]);
    combinedPool.push(...pool.chars.split(''));
  }

  const uniquePoolSize = new Set(combinedPool).size;
  if (uniquePoolSize === 0) {
    return {
      password: '',
      poolSize: 0,
      entropy: 0,
      rating: 'Invalid',
      color: '#ef4444',
      pct: 0,
      error: 'No available characters in pool.',
    };
  }

  // Fill remaining length
  const remainingCount = opts.length - guaranteedChars.length;
  const randomFill: string[] = [];
  for (let i = 0; i < remainingCount; i++) {
    const idx = getSecureRandomInt(combinedPool.length);
    randomFill.push(combinedPool[idx]);
  }

  // Combine and shuffle
  const allChars = [...guaranteedChars, ...randomFill];
  const shuffledChars = secureShuffle(allChars);
  const password = shuffledChars.join('');

  // Calculate entropy: E = L * log2(R)
  const entropy = opts.length * Math.log2(uniquePoolSize);
  const pct = Math.min(1.0, Math.max(0.0, entropy / 100.0));

  let rating: 'Weak' | 'Moderate' | 'Strong' | 'Very Strong' = 'Weak';
  let color = '#f87171';

  if (entropy < 45.0) {
    rating = 'Weak';
    color = '#f87171';
  } else if (entropy < 65.0) {
    rating = 'Moderate';
    color = '#fbbf24';
  } else if (entropy < 85.0) {
    rating = 'Strong';
    color = '#34d399';
  } else {
    rating = 'Very Strong';
    color = '#38bdf8';
  }

  return {
    password,
    poolSize: uniquePoolSize,
    entropy,
    rating,
    color,
    pct,
  };
}
