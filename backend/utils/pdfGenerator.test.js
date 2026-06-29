const { formatDetailValueWithEncoding } = require('./pdfGenerator');

describe('pdfGenerator - formatDetailValueWithEncoding', () => {
  test('should format boolean values', () => {
    expect(formatDetailValueWithEncoding(true)).toBe('Yes');
    expect(formatDetailValueWithEncoding(false)).toBe('No');
  });

  test('should format string and number values', () => {
    expect(formatDetailValueWithEncoding('test')).toBe('test');
    expect(formatDetailValueWithEncoding(123)).toBe('123');
  });

  test('should handle long strings by truncating', () => {
    const longStr = 'a'.repeat(100);
    expect(formatDetailValueWithEncoding(longStr)).toHaveLength(60);
    expect(formatDetailValueWithEncoding(longStr)).toMatch(/\.\.\.$/);
  });

  test('should format simple arrays', () => {
    expect(formatDetailValueWithEncoding(['a', 'b'])).toBe('a, b');
  });

  // BUG REPRODUCTION
  test('should format markdown files array (BUG REPRODUCTION)', () => {
    const markdownFiles = [
      { path: '/ai-context.md', status: 'found', accessible: true },
      { path: '/README.md', status: 'missing', accessible: false }
    ];
    const result = formatDetailValueWithEncoding(markdownFiles);
    expect(result).toBe('/ai-context.md (found), /README.md (missing)');
  });

  test('should format markdown status capitalized', () => {
    expect(formatDetailValueWithEncoding('found')).toBe('Found');
    expect(formatDetailValueWithEncoding('missing')).toBe('Missing');
  });

  test('should format heading count objects', () => {
    const headings = { h1: 1, h2: 3, h3: 10 };
    const result = formatDetailValueWithEncoding(headings);
    expect(result).toBe('H1: 1, H2: 3, H3: 10');
  });

  test('should format partial heading count objects', () => {
    const headings = { h1: 1, h2: 2 };
    const result = formatDetailValueWithEncoding(headings);
    expect(result).toBe('H1: 1, H2: 2');
  });

  test('should format AI context file present status', () => {
    expect(formatDetailValueWithEncoding({ present: true })).toBe('Detected (15pt Bonus)');
    expect(formatDetailValueWithEncoding({ present: false })).toBe('Not Found');
  });
});
