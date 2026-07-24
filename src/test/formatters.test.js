import { describe, it, expect } from 'vitest';
import { formatAUD, formatPercent } from '../utils/formatters';

describe('formatAUD', () => {
  it('formats a positive number with dollar sign and comma separators', () => {
    const result = formatAUD(1234567);
    expect(result).toContain('$');
    expect(result).toContain('1,234,567');
  });

  it('formats zero as "$0"', () => {
    expect(formatAUD(0)).toBe('$0');
  });

  it('formats a negative number with minus sign and dollar sign', () => {
    const result = formatAUD(-50000);
    expect(result).toContain('-');
    expect(result).toContain('$50,000');
  });

  it('formats large numbers correctly', () => {
    const result = formatAUD(99999999);
    expect(result).toContain('$');
    expect(result).toContain('99,999,999');
  });
});

describe('formatPercent', () => {
  it('rounds to nearest integer with percent sign', () => {
    // formatPercent uses toFixed(0) = rounds to whole number
    expect(formatPercent(45.678)).toBe('46%');
  });

  it('formats zero', () => {
    expect(formatPercent(0)).toBe('0%');
  });

  it('handles negative numbers', () => {
    expect(formatPercent(-12.34)).toBe('-12%');
  });

  it('formats 100 as a percentage', () => {
    expect(formatPercent(100)).toBe('100%');
  });
});
