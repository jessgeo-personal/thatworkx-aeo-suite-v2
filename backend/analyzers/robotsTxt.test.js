const { analyzeRobotsTxt } = require('./robotsTxt');
const axios = require('axios');

jest.mock('axios');

describe('Robots.txt Analyzer', () => {
  const mockUrl = 'https://example.com';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return "missing" status if robots.txt is not found (404)', async () => {
    axios.get.mockRejectedValueOnce({ response: { status: 404 } });

    const result = await analyzeRobotsTxt(mockUrl);

    expect(result.findings.status).toBe('missing');
    expect(result.score).toBe(0);
    expect(result.recommendations).toContainEqual(expect.objectContaining({
      type: 'critical',
      text: expect.stringContaining('Create a robots.txt file')
    }));
  });

  it('should pass and award points if AI-OptimizeBot is explicitly allowed', async () => {
    const mockContent = 'User-agent: AI-OptimizeBot\nAllow: /';
    axios.get.mockResolvedValueOnce({ data: mockContent, status: 200 });

    const result = await analyzeRobotsTxt(mockUrl);

    expect(result.findings.aiOptimizeBotAllowed).toBe(true);
    expect(result.score).toBeGreaterThan(0);
  });

  it('should detect if major AI bots are blocked', async () => {
    const mockContent = 'User-agent: GPTBot\nDisallow: /';
    axios.get.mockResolvedValueOnce({ data: mockContent, status: 200 });

    const result = await analyzeRobotsTxt(mockUrl);

    expect(result.findings.blockedBots).toContain('GPTBot');
    expect(result.score).toBeLessThan(100);
  });
});
