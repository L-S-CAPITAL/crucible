import { describe, it, expect } from 'vitest';
import {
  calculateHedgingScenario,
  DEFAULT_INPUTS,
  CRUCIBLE_MARGIN_RATE,
} from '../utils/calculations';

describe('calculateHedgingScenario', () => {
  // ---------------------------------------------------------------------------
  // Default inputs
  // ---------------------------------------------------------------------------
  describe('with DEFAULT_INPUTS', () => {
    const result = calculateHedgingScenario(DEFAULT_INPUTS);

    it('should produce positive netSavings at 2x multiplier', () => {
      expect(result.netSavings).toBeGreaterThan(0);
    });

    it('should compute futureSpotPrice = currentSpotPrice * futurePriceMultiplier', () => {
      expect(result.futureSpotPrice).toBeCloseTo(
        DEFAULT_INPUTS.currentSpotPrice * DEFAULT_INPUTS.futurePriceMultiplier,
        0,
      );
    });

    it('should have roi > 0 when netSavings > 0', () => {
      expect(result.roi).toBeGreaterThan(0);
    });
  });

  // ---------------------------------------------------------------------------
  // 1.0x multiplier (no price rise)
  // ---------------------------------------------------------------------------
  describe('at 1.0x futurePriceMultiplier', () => {
    const inputs = { ...DEFAULT_INPUTS, futurePriceMultiplier: 1.0 };
    const result = calculateHedgingScenario(inputs);

    it('netSavings should be 0 or negative (unhedged costs are zero-more)', () => {
      expect(result.netSavings).toBeLessThanOrEqual(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Copper-per-apartment sensitivity
  // ---------------------------------------------------------------------------
  describe('copperPerApartment sensitivity', () => {
    const low = calculateHedgingScenario({
      ...DEFAULT_INPUTS,
      copperPerApartment: 100,
    });
    const high = calculateHedgingScenario({
      ...DEFAULT_INPUTS,
      copperPerApartment: 200,
    });

    it('higher copperPerApartment yields higher materialSavingsOnly', () => {
      expect(high.materialSavingsOnly).toBeGreaterThan(low.materialSavingsOnly);
    });
  });

  // ---------------------------------------------------------------------------
  // Delay-days sensitivity
  // ---------------------------------------------------------------------------
  describe('delayDays sensitivity', () => {
    const lowDelay = calculateHedgingScenario({
      ...DEFAULT_INPUTS,
      delayDays: 10,
    });
    const highDelay = calculateHedgingScenario({
      ...DEFAULT_INPUTS,
      delayDays: 30,
    });

    it('higher delayDays yields higher timeSavingsOnly', () => {
      expect(highDelay.timeSavingsOnly).toBeGreaterThan(lowDelay.timeSavingsOnly);
    });
  });

  // ---------------------------------------------------------------------------
  // futureSpotPrice calculation (explicit test)
  // ---------------------------------------------------------------------------
  describe('futureSpotPrice', () => {
    it('equals currentSpotPrice * futurePriceMultiplier', () => {
      const inputs = {
        ...DEFAULT_INPUTS,
        currentSpotPrice: 10000,
        futurePriceMultiplier: 1.5,
      };
      const result = calculateHedgingScenario(inputs);
      expect(result.futureSpotPrice).toBeCloseTo(15000, 0);
    });
  });

  // ---------------------------------------------------------------------------
  // ROI behaviour
  // ---------------------------------------------------------------------------
  describe('roi behaviour', () => {
    it('roi > 0 when netSavings > 0 (default inputs)', () => {
      const result = calculateHedgingScenario(DEFAULT_INPUTS);
      expect(result.netSavings).toBeGreaterThan(0);
      expect(result.roi).toBeGreaterThan(0);
    });

    it('roi negative when multiplier is below break-even', () => {
      const result = calculateHedgingScenario({
        ...DEFAULT_INPUTS,
        futurePriceMultiplier: 0.8,
      });
      expect(result.roi).toBeLessThanOrEqual(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Zero delay days
  // ---------------------------------------------------------------------------
  describe('delayDays = 0', () => {
    it('actualDelayDays should be 0', () => {
      const result = calculateHedgingScenario({
        ...DEFAULT_INPUTS,
        delayDays: 0,
      });
      expect(result.actualDelayDays).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Zero apartments
  // ---------------------------------------------------------------------------
  describe('apartments = 0', () => {
    it('should handle zero apartments gracefully without throwing', () => {
      const result = calculateHedgingScenario({
        ...DEFAULT_INPUTS,
        apartments: 0,
      });
      expect(result).toBeDefined();
      expect(result.netSavings).toBeDefined();
      expect(result.materialSavingsOnly).toBe(0);
    });
  });

  // ---------------------------------------------------------------------------
  // Manual tonnes mode
  // ---------------------------------------------------------------------------
  describe('copperSource = "tonnes" (manual mode)', () => {
    it('should produce a valid result', () => {
      const inputs = {
        ...DEFAULT_INPUTS,
        copperSource: 'tonnes',
        manualTonnes: 10,
      };
      const result = calculateHedgingScenario(inputs);
      expect(result).toBeDefined();
      expect(result.netSavings).toBeDefined();
      expect(typeof result.netSavings).toBe('number');
    });
  });

  // ---------------------------------------------------------------------------
  // totalLockInFee breakdown
  // ---------------------------------------------------------------------------
  describe('totalLockInFee breakdown', () => {
    it('should approximately equal operationalCost + crucibleMargin', () => {
      const result = calculateHedgingScenario(DEFAULT_INPUTS);
      const sum = result.operationalCost + result.crucibleMargin;
      expect(result.totalLockInFee).toBeCloseTo(sum, 0);
    });
  });
});

// ---------------------------------------------------------------------------
// Exported constants
// ---------------------------------------------------------------------------
describe('DEFAULT_INPUTS', () => {
  it('has the expected shape', () => {
    expect(DEFAULT_INPUTS).toHaveProperty('projectName');
    expect(DEFAULT_INPUTS).toHaveProperty('copperSource');
    expect(DEFAULT_INPUTS).toHaveProperty('apartments');
    expect(DEFAULT_INPUTS).toHaveProperty('copperPerApartment');
    expect(DEFAULT_INPUTS).toHaveProperty('manualTonnes');
    expect(DEFAULT_INPUTS).toHaveProperty('currentSpotPrice');
    expect(DEFAULT_INPUTS).toHaveProperty('futurePriceMultiplier');
    expect(DEFAULT_INPUTS).toHaveProperty('dailyHoldingCost');
    expect(DEFAULT_INPUTS).toHaveProperty('delayDays');
    expect(DEFAULT_INPUTS).toHaveProperty('operationalCostPercent');
  });
});

describe('CRUCIBLE_MARGIN_RATE', () => {
  it('should be a number', () => {
    expect(typeof CRUCIBLE_MARGIN_RATE).toBe('number');
  });
});
