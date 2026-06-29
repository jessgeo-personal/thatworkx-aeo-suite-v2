const { fetchPage } = require('../utils/pageFetcher');
const { analyzeTechnicalFoundation } = require('./technicalFoundation');
const { analyzeContentStructure } = require('./contentStructure');
const { analyzePageLevelEEAT } = require('./pageLevelEEAT');
const { analyzeQueryMatch } = require('./queryMatch');
const { analyzeAIVisibility } = require('./aiVisibility');
const { getGrade } = require('../utils/shared');
const { analyzeSiteLevelEEAT } = require('./siteLevelEEAT');
const { analyzeRobotsTxt } = require('./robotsTxt');
const { analyzeMarkdownFiles } = require('./markdownFiles');

/**
 * Main analyzer orchestrator
 * Runs all analyzers and calculates weighted overall score
 * Enhanced with bot/crawler blocking detection, Robots.txt, and Markdown analysis
 */
async function runCompleteAnalysis(url, targetKeywords = [], options = {}) {
  const { isPremium = false } = options;
  
  try {
    // Validate URL
    if (!url || typeof url !== 'string') {
      throw new Error('Invalid URL provided');
    }
    
    // Ensure URL has protocol
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = 'https://' + url;
    }
    
    const startTime = Date.now();
    
    // Extract domain for fetching ai-context.md and site-level analysis
    const urlObj = new URL(url);
    const domain = urlObj.origin;

    // Fetch the page (with enhanced bot blocking detection)
    console.log(`Fetching page: ${url}`);
    const fetchResult = await fetchPage(url);
    const { $, html, blockDetection } = fetchResult;

    // Phase 1: Fetch ai-context.md if it exists for Semantic Synthesis
    let mdContent = null;
    try {
      const mdUrl = `${domain}/ai-context.md`;
      console.log(`Attempting to fetch AI context for synthesis: ${mdUrl}`);
      const mdResponse = await require('axios').get(mdUrl, { timeout: 5000 });
      if (mdResponse.status === 200) {
        mdContent = mdResponse.data;
        console.log(`✅ AI Context loaded successfully. Length: ${mdContent ? mdContent.length : 0} characters.`);
      }
    } catch (e) {
      console.log(`ℹ️ No ai-context.md found or fetch failed for ${domain}: ${e.message}`);
    }
    
    // If bot blocking was detected, add critical warning to recommendations
    let blockingWarning = null;
    if (blockDetection && blockDetection.isBlocked) {
      blockingWarning = {
        text: `⚠️ CRITICAL AEO ISSUE: Bot/Crawler Blocking Detected - ${blockDetection.blockType}`,
        why: blockDetection.aeoImpact,
        howToFix: blockDetection.recommendation,
        priority: 'critical',
        analyzer: 'Site Accessibility',
        evidence: blockDetection.evidence,
        blockType: blockDetection.blockType
      };

      console.log(`🚨 Bot blocking detected: ${blockDetection.blockType}`);
      console.log(`   Evidence: ${blockDetection.evidence.join(', ')}`);
    }

    // Multi-UA probe results — enrich blockingWarning with 3-state status
    const multiUAProbeResult = fetchResult.multiUAProbeResult || null;
    if (multiUAProbeResult) {
      console.log(`🔍 Multi-UA Probe: ${multiUAProbeResult.blockingStatusLabel}`);

      // If multi-UA probe found blocking but single fetch did not, create warning
      if (!blockingWarning && multiUAProbeResult.blockingSeverity !== 'none') {
        blockingWarning = {
          text: `⚠️ AEO ISSUE: ${multiUAProbeResult.blockingStatusLabel}`,
          why: multiUAProbeResult.aiCrawlersBlocked
            ? 'AI search engines (ChatGPT, Claude, Perplexity) are being blocked from accessing your content. You will not appear in AI-generated answers.'
            : 'AIOptimizeBot is being blocked. AI crawlers may still access your site but analysis accuracy is reduced.',
          howToFix: multiUAProbeResult.aiCrawlersBlocked
            ? 'Allow GPTBot, ClaudeBot, and PerplexityBot in your WAF/Cloudflare settings. See the bot management guide.'
            : 'Add AIOptimizeBot to your allowlist in Cloudflare or your WAF. User-agent: AIOptimizeBot',
          priority: multiUAProbeResult.blockingSeverity === 'critical' ? 'critical' : 'medium',
          analyzer: 'Site Accessibility',
          evidence: [
            `GPTBot probe: ${multiUAProbeResult.probes.gptBot.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.gptBot.status})`,
            `AIOptimizeBot probe: ${multiUAProbeResult.probes.aeoBot.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.aeoBot.status})`,
            `Browser probe: ${multiUAProbeResult.probes.browser.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.browser.status})`
          ],
          blockType: multiUAProbeResult.blockingStatus,
          multiUAProbeResult // attach full detail for frontend
        };
      } else if (blockingWarning) {
        // Enrich existing warning with multi-UA detail
        blockingWarning.multiUAProbeResult = multiUAProbeResult;
        blockingWarning.evidence = blockingWarning.evidence || {};
        blockingWarning.multiUAEvidence = [
          `GPTBot probe: ${multiUAProbeResult.probes.gptBot.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.gptBot.status})`,
          `AIOptimizeBot probe: ${multiUAProbeResult.probes.aeoBot.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.aeoBot.status})`,
          `Browser probe: ${multiUAProbeResult.probes.browser.blocked ? 'BLOCKED' : 'OK'} (HTTP ${multiUAProbeResult.probes.browser.status})`
        ];
      }
    }
    
    // Run core analyzers in parallel
    console.log('Running core analyzers...');
    const [
      technicalFoundation,
      contentStructure,
      pageLevelEEAT,
      queryMatch,
      aiVisibility
    ] = await Promise.all([
      analyzeTechnicalFoundation($, url),
      analyzeContentStructure($, url, mdContent),
      analyzePageLevelEEAT($, url, mdContent),
      analyzeQueryMatch($, url, targetKeywords, mdContent),
      analyzeAIVisibility($, url, mdContent)
    ]);

    // Initialize new analyzers with default error states to ensure resilience
    let robotsTxt = { score: 0, grade: 'F', findings: { status: 'error' }, recommendations: [] };
    let markdownFiles = { score: 0, grade: 'F', findings: { files: [] }, recommendations: [] };

    // Run new analyzers with isolated error handling
    try {
      console.log('Running robots.txt analysis...');
      robotsTxt = await analyzeRobotsTxt(url);
    } catch (err) {
      console.error('Robots.txt analyzer failed:', err.message);
      robotsTxt.findings.error = err.message;
    }

    try {
      console.log('Running markdown files analysis...');
      markdownFiles = await analyzeMarkdownFiles(url, robotsTxt.findings);
    } catch (err) {
      console.error('Markdown analyzer failed:', err.message);
      markdownFiles.findings.error = err.message;
    }

    // Run site-level E-E-A-T (Pro/Enterprise feature)
    let siteLevelEEAT = null;
    if (isPremium) {
      try {
        console.log('Running site-level E-E-A-T analysis...');
        siteLevelEEAT = await analyzeSiteLevelEEAT(domain);
      } catch (error) {
        console.error('Site-level E-E-A-T analysis failed:', error);
        // Don't fail entire analysis if site-level fails
        siteLevelEEAT = null;
      }
    } else {
      console.log('Skipping site-level E-E-A-T (Premium feature)');
      siteLevelEEAT = {
        status: 'skipped',
        message: 'Site-level EEAT is only available for Pro and Enterprise subscribers.'
      };
    }
    
    // Calculate weighted overall score (updated weights 2026.05.22)
    // Query Match shifted to 0% (Extra insight)
    // Site-Level EEAT promoted to 15%
    const weights = {
      technicalFoundation: 0.20,
      contentStructure: 0.20,
      pageLevelEEAT: 0.15,
      siteLevelEEAT: 0.15,
      aiVisibility: 0.10,
      robotsTxt: 0.10,
      markdownFiles: 0.10,
      queryMatch: 0.00
    };
    
    const overallScore = Math.round(
      (technicalFoundation.score * weights.technicalFoundation) +
      (contentStructure.score * weights.contentStructure) +
      (pageLevelEEAT.score * weights.pageLevelEEAT) +
      ((siteLevelEEAT?.score || 0) * weights.siteLevelEEAT) +
      (aiVisibility.score * weights.aiVisibility) +
      (robotsTxt.score * weights.robotsTxt) +
      (markdownFiles.score * weights.markdownFiles)
    );
    
    const overallGrade = getGrade(overallScore);
    
    // Collect all recommendations (prioritized)
    // Handle both old string format and new object format
    const normalizeRecommendation = (r, analyzer) => {
      if (typeof r === 'string') {
        // Old format: string only
        return { 
          text: r, 
          why: '', 
          howToFix: '', 
          priority: 'medium', 
          analyzer 
        };
      } else {
        // New format: object with text, why, howToFix, priority
        return { ...r, analyzer };
      }
    };
    
    const allRecommendations = [
      // Add blocking warning FIRST if detected
      ...(blockingWarning ? [blockingWarning] : []),
      ...technicalFoundation.recommendations.map(r => normalizeRecommendation(r, 'Technical Foundation')),
      ...contentStructure.recommendations.map(r => normalizeRecommendation(r, 'Content Structure')),
      ...pageLevelEEAT.recommendations.map(r => normalizeRecommendation(r, 'E-E-A-T')),
      ...queryMatch.recommendations.map(r => normalizeRecommendation(r, 'Query Match')),
      ...aiVisibility.recommendations.map(r => normalizeRecommendation(r, 'AI Visibility')),
      ...robotsTxt.recommendations.map(r => normalizeRecommendation(r, 'Robots.txt')),
      ...markdownFiles.recommendations.map(r => normalizeRecommendation(r, 'Markdown Files'))
    ];
    
    // Sort by priority: critical first, then high, medium, low
    const priorityOrder = { critical: 1, high: 2, medium: 3, low: 4 };
    const topRecommendations = allRecommendations
      .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
      .slice(0, 15);
    
    const processingTime = Date.now() - startTime;
    
    return {
      success: true,
      url,
      targetKeywords,
      overallScore,
      overallGrade,
      processingTime,
      analyzers: {
        technicalFoundation,
        contentStructure,
        pageLevelEEAT,
        queryMatch,
        aiVisibility,
        robotsTxt,
        markdownFiles,
        siteLevelEEAT
      },
      recommendations: topRecommendations,
      weights,
      blockDetection: blockDetection || null, // Include block detection results
      timestamp: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Analysis error:', error);
    
    // Check if error includes bot blocking detection
    const blockDetection = error.blockDetection || null;
    
    // Create enhanced error response
    const errorResponse = {
      success: false,
      error: error.message || 'Analysis failed',
      url,
      timestamp: new Date().toISOString()
    };
    
    // If blocking was detected, include detailed information
    if (blockDetection && blockDetection.isBlocked) {
      errorResponse.blockDetection = blockDetection;
      errorResponse.userMessage = `Unable to analyze this website: ${blockDetection.blockType}`;
      errorResponse.aeoImpact = blockDetection.aeoImpact;
      errorResponse.recommendation = blockDetection.recommendation;
      
      console.log(`🚨 Analysis failed due to blocking: ${blockDetection.blockType}`);
      console.log(`   AEO Impact: ${blockDetection.aeoImpact}`);
      console.log(`   Recommendation: ${blockDetection.recommendation}`);
    }
    
    return errorResponse;
  }
}

module.exports = {
  runCompleteAnalysis
};