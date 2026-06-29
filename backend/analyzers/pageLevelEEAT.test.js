const { analyzePageLevelEEAT } = require('./pageLevelEEAT');
const cheerio = require('cheerio');

describe('Page-Level EEAT Analyzer (Semantic Synthesis)', () => {
  const mockUrl = 'https://example.com';
  const emptyHtml = '<html><body></body></html>';

  it('should include external links from ai-context.md in the citation graph', async () => {
    const $ = cheerio.load(emptyHtml);
    const mdContent = `
# Source Identity
We are experts in AI. Check our references:
- [Reference 1](https://wikipedia.org/wiki/AI)
- [Reference 2](https://nih.gov/research)
- [Reference 3](https://edu.university.edu)
    `;

    const result = await analyzePageLevelEEAT($, mockUrl, mdContent);

    // The current implementation will ignore mdContent, so this will fail
    // 15 (authority links) + 10 (https) = 25
    expect(result.findings.authoritativeness.details.externalLinks).toBe(3);
    expect(result.findings.authoritativeness.details.authorityLinks).toBe(3);
    expect(result.score).toBeGreaterThanOrEqual(25);
  });

  it('should reward expertise signals found in markdown', async () => {
    const $ = cheerio.load(emptyHtml);
    const mdContent = `
# Identity
Founded by Dr. Smith, a certified expert with a PhD in Computer Science and 20 years of experience.
    `;

    const result = await analyzePageLevelEEAT($, mockUrl, mdContent);

    // Should find PhD and "years of experience" in markdown
    expect(result.findings.expertise.details.credentialMentions).toBeGreaterThanOrEqual(2);
    expect(result.findings.expertise.score).toBeGreaterThanOrEqual(10);
  });

  it('should combine unique links from both HTML and Markdown', async () => {
    const htmlWithLink = '<html><body><a href="https://nature.com">Nature Journal</a></body></html>';
    const $ = cheerio.load(htmlWithLink);
    const mdContent = '[Wikipedia](https://wikipedia.org)';

    const result = await analyzePageLevelEEAT($, mockUrl, mdContent);

    // 1 from HTML + 1 from MD = 2 total
    expect(result.findings.authoritativeness.details.externalLinks).toBe(2);
  });

  it('should handle missing mdContent gracefully (regression)', async () => {
    const $ = cheerio.load(emptyHtml);
    const result = await analyzePageLevelEEAT($, mockUrl, null);
    
    expect(result.success).toBeUndefined(); // Analyzer doesn't return success: true yet, just the object
    expect(result.score).toBeDefined();
  });
});
