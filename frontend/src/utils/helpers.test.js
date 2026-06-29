import { describe, it, expect } from 'vitest';
import { 
  getAnalyzerImportance, 
  getGroupDisplayName, 
  getGroupDescription,
  formatFindingValue,
  reconstructFreePages
} from './helpers';

describe('Helpers Utility (Source & Spotlight Rebrand)', () => {
  describe('formatFindingValue', () => {
    it('formats boolean values correctly', () => {
      expect(formatFindingValue(true)).toBe('✓');
      expect(formatFindingValue(false)).toBe('✗');
    });

    it('formats heading objects correctly', () => {
      expect(formatFindingValue({ h1: 1, h2: 5 })).toBe('H1: 1, H2: 5');
      expect(formatFindingValue({ h1: 1, h2: 0, h3: 10 })).toBe('H1: 1, H2: 0, H3: 10');
    });

    it('formats AI Context File status correctly', () => {
      expect(formatFindingValue({ present: true })).toBe('Detected (15pt Bonus)');
      expect(formatFindingValue({ present: false })).toBe('Not Found');
    });

    it('formats arrays correctly', () => {
      expect(formatFindingValue(['a', 'b'])).toBe('a, b');
      expect(formatFindingValue([])).toBe('None');
      expect(formatFindingValue([{ id: 1 }])).toBe('1 items');
    });

    it('formats primitives correctly', () => {
      expect(formatFindingValue('test')).toBe('test');
      expect(formatFindingValue(123)).toBe('123');
      expect(formatFindingValue(null)).toBe('None');
    });
  });

  describe('getAnalyzerImportance', () => {
    it('returns outcome-focused strings for each analyzer', () => {
      expect(getAnalyzerImportance('technicalFoundation')).toContain('Golden Record');
      expect(getAnalyzerImportance('contentStructure')).toContain('Optimizes your Signal');
      expect(getAnalyzerImportance('pageLevelEEAT')).toContain('Proves your Expertise');
      expect(getAnalyzerImportance('queryMatch')).toContain('Aligns your Spotlight');
      expect(getAnalyzerImportance('aiVisibility')).toContain('Maps your Presence');
      expect(getAnalyzerImportance('robotsTxt')).toContain('The Front Door');
      expect(getAnalyzerImportance('markdownFiles')).toContain('The AI Shortcut');
    });
  });

  describe('getGroupDisplayName', () => {
    it('returns the correct display names for new pillars', () => {
      expect(getGroupDisplayName('discovery')).toBe('Discovery Pillar');
      expect(getGroupDisplayName('clarity')).toBe('Clarity Pillar');
      expect(getGroupDisplayName('trust')).toBe('Trust Pillar');
      expect(getGroupDisplayName('relevance')).toBe('Relevance Pillar');
    });

    it('falls back to capitalized key for unknown groups', () => {
      expect(getGroupDisplayName('unknown')).toBe('Unknown');
    });
  });

  describe('getGroupDescription', () => {
    it('returns the correct descriptions for new pillars', () => {
      expect(getGroupDescription('discovery')).toBe('Can AI bots find your Source?');
      expect(getGroupDescription('clarity')).toBe('Can AI bots understand your Source?');
      expect(getGroupDescription('trust')).toBe('Do AI bots believe your Source?');
      expect(getGroupDescription('relevance')).toBe('Are you answering the right questions?');
    });

    it('returns empty string for unknown groups', () => {
      expect(getGroupDescription('unknown')).toBe('');
    });
  });

  describe('reconstructFreePages', () => {
    it('reconstructs pages correctly for root domain scans', () => {
      const result = reconstructFreePages('https://example.com');
      expect(result).toHaveLength(3);
      expect(result[0].path).toBe('/');
      expect(result[1].path).toBe('/about');
      expect(result[2].path).toBe('/blog');
    });

    it('reconstructs pages correctly for subpage scans', () => {
      const result = reconstructFreePages('https://example.com/blog/article-1');
      expect(result).toHaveLength(3);
      expect(result[0].path).toBe('/blog/article-1');
      expect(result[1].path).toBe('/');
      expect(result[2].path).toBe('/blog');
    });
  });
});
