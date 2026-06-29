// Mock dependencies BEFORE requiring the module under test
jest.mock('../utils/pageFetcher');
jest.mock('./technicalFoundation');
jest.mock('./contentStructure');
jest.mock('./pageLevelEEAT');
jest.mock('./queryMatch');
jest.mock('./aiVisibility');
jest.mock('./robotsTxt');
jest.mock('./markdownFiles');
jest.mock('./siteLevelEEAT', () => ({
  analyzeSiteLevelEEAT: jest.fn()
}));
jest.mock('axios');

const { runCompleteAnalysis } = require('./index');
const { fetchPage } = require('../utils/pageFetcher');
const { analyzeTechnicalFoundation } = require('./technicalFoundation');
const { analyzeContentStructure } = require('./contentStructure');
const { analyzePageLevelEEAT } = require('./pageLevelEEAT');
const { analyzeQueryMatch } = require('./queryMatch');
const { analyzeAIVisibility } = require('./aiVisibility');
const { analyzeRobotsTxt } = require('./robotsTxt');
const { analyzeMarkdownFiles } = require('./markdownFiles');
const axios = require('axios');

describe('Main Analyzer Orchestrator', () => {
  const mockUrl = 'https://example.com';
  
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mocks for all analyzers
    const defaultResult = { score: 100, grade: 'A', recommendations: [], findings: {} };
    
    fetchPage.mockResolvedValue({
      $: jest.fn(),
      html: '<html></html>',
      blockDetection: { isBlocked: false }
    });
    
    analyzeTechnicalFoundation.mockResolvedValue(defaultResult);
    analyzeContentStructure.mockResolvedValue(defaultResult);
    analyzePageLevelEEAT.mockResolvedValue(defaultResult);
    analyzeQueryMatch.mockResolvedValue(defaultResult);
    analyzeAIVisibility.mockResolvedValue(defaultResult);
    analyzeRobotsTxt.mockResolvedValue(defaultResult);
    analyzeMarkdownFiles.mockResolvedValue(defaultResult);
    
    axios.get.mockRejectedValue(new Error('Not found'));
  });

  it('should run all analyzers and return a success response', async () => {
    const result = await runCompleteAnalysis(mockUrl);
    
    expect(result.success).toBe(true);
    expect(result.overallScore).toBeDefined();
    expect(result.analyzers).toBeDefined();
    expect(result.analyzers.technicalFoundation).toBeDefined();
    expect(result.analyzers.robotsTxt).toBeDefined();
    expect(result.analyzers.markdownFiles).toBeDefined();
    
    expect(analyzeTechnicalFoundation).toHaveBeenCalled();
    expect(analyzeRobotsTxt).toHaveBeenCalledWith(mockUrl);
  });

  it('should handle bot blocking detection correctly', async () => {
    fetchPage.mockResolvedValue({
      $: jest.fn(),
      html: '',
      blockDetection: {
        isBlocked: true,
        blockType: 'Cloudflare',
        aeoImpact: 'High',
        recommendation: 'Allow bots',
        evidence: ['403 Forbidden']
      }
    });

    const result = await runCompleteAnalysis(mockUrl);

    expect(result.success).toBe(true);
    expect(result.blockDetection.isBlocked).toBe(true);
    expect(result.recommendations[0].text).toContain('CRITICAL AEO ISSUE: Bot/Crawler Blocking Detected');
  });

  it('should handle missing ai-context.md gracefully', async () => {
    axios.get.mockRejectedValue(new Error('404 Not Found'));
    
    const result = await runCompleteAnalysis(mockUrl);
    
    expect(result.success).toBe(true);
    expect(axios.get).toHaveBeenCalledWith(`${mockUrl}/ai-context.md`, expect.any(Object));
  });

  it('should include site-level EEAT when isPremium is true', async () => {
    // Need to mock siteLevelEEAT properly since it's conditionally required
    const { analyzeSiteLevelEEAT } = require('./siteLevelEEAT');
    analyzeSiteLevelEEAT.mockResolvedValue({ score: 90, grade: 'A', findings: {} });

    const result = await runCompleteAnalysis(mockUrl, [], { isPremium: true });

    expect(analyzeSiteLevelEEAT).toHaveBeenCalled();
    expect(result.analyzers.siteLevelEEAT).toBeDefined();
  });
});
