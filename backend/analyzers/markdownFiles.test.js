const { analyzeMarkdownFiles } = require('./markdownFiles');
const axios = require('axios');

jest.mock('axios');

describe('Markdown Files Analyzer', () => {
  const mockUrl = 'https://example.com';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should detect found and missing markdown files', async () => {
    // Mock ai-context.md as found
    axios.get.mockImplementation((url) => {
      if (url.endsWith('/ai-context.md')) {
        return Promise.resolve({ status: 200 });
      }
      return Promise.reject({ response: { status: 404 } });
    });

    const result = await analyzeMarkdownFiles(mockUrl, { allowedBots: ['AI-OptimizeBot'] });

    expect(result.findings.files.find(f => f.path === '/ai-context.md').status).toBe('found');
    expect(result.findings.files.find(f => f.path === '/README.md').status).toBe('missing');
  });

  it('should flag a file as blocked if robots.txt disallows it', async () => {
    // Mock all files as found
    axios.get.mockResolvedValue({ status: 200 });

    const result = await analyzeMarkdownFiles(mockUrl, { blockedBots: ['AI-OptimizeBot'] });

    expect(result.findings.files.every(f => f.accessible)).toBe(false);
    expect(result.score).toBeLessThan(100);
  });
});
