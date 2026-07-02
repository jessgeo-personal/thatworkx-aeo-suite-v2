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

    // Fetch llms.txt if it exists
    let llmsContent = null;
    try {
      const llmsUrl = `${domain}/llms.txt`;
      console.log(`Attempting to fetch LLMs context: ${llmsUrl}`);
      const llmsResponse = await require('axios').get(llmsUrl, { timeout: 5000 });
      if (llmsResponse.status === 200) {
        llmsContent = llmsResponse.data;
        console.log(`✅ LLMs Context loaded successfully.`);
      }
    } catch (e) {
      console.log(`ℹ️ No llms.txt found or fetch failed for ${domain}: ${e.message}`);
    }

    // Extract unique internal links from the homepage (first 2 will be crawled)
    const internalLinksList = [];
    const linksElement = typeof $ === 'function' ? $('a[href]') : null;
    if (linksElement && typeof linksElement.each === 'function') {
      linksElement.each((i, el) => {
        let href = $(el).attr('href');
        if (href) {
          href = href.trim();
          // Skip anchors, mailto, tel, javascript links
          if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) {
            return;
          }
          try {
            // Resolve relative links
            let resolvedUrl;
            if (href.startsWith('/') && !href.startsWith('//')) {
              resolvedUrl = new URL(href, domain).href;
            } else if (href.startsWith('http://') || href.startsWith('https://')) {
              const checkUrl = new URL(href);
              if (checkUrl.origin === domain) {
                resolvedUrl = href;
              }
            }
            
            if (resolvedUrl) {
              // Clean up trailing slash and hash/search params for deduplication
              const cleanUrlObj = new URL(resolvedUrl);
              cleanUrlObj.hash = '';
              cleanUrlObj.search = '';
              let cleanUrl = cleanUrlObj.href;
              if (cleanUrl.endsWith('/')) {
                cleanUrl = cleanUrl.slice(0, -1);
              }
              internalLinksList.push(cleanUrl);
            }
          } catch (e) {
            // Skip invalid URL
          }
        }
      });
    }

    // Extract primary page headings for reconstruction
    const primaryHeadings = [];
    const headingsElement = typeof $ === 'function' ? $('h1, h2, h3') : null;
    if (headingsElement && typeof headingsElement.each === 'function') {
      headingsElement.each((i, el) => {
        primaryHeadings.push({
          level: el.name,
          text: $(el).text().trim()
        });
      });
    }

    // Clean current URL for deduplication
    let cleanCurrentUrl = '';
    try {
      const cleanCurrentUrlObj = new URL(url);
      cleanCurrentUrlObj.hash = '';
      cleanCurrentUrlObj.search = '';
      cleanCurrentUrl = cleanCurrentUrlObj.href;
      if (cleanCurrentUrl.endsWith('/')) {
        cleanCurrentUrl = cleanCurrentUrl.slice(0, -1);
      }
    } catch (e) {
      cleanCurrentUrl = url;
    }

    // De-duplicate
    const uniqueLinks = [...new Set(internalLinksList)].filter(link => link !== cleanCurrentUrl);
    
    // Crawl boundary ceiling
    // Free & Pro: 20 pages total (homepage + 19 subpages)
    // Enterprise: 100 pages total (homepage + 99 subpages)
    const subscriptionType = options.subscriptionType || 'free';
    let pageCeiling = 20; // Default to 20 pages for Free & Pro tiers
    if (subscriptionType === 'visualize_enterprise' || subscriptionType === 'enterprise') {
      pageCeiling = 100;
    }

    // Take first unique links to crawl (ceiling - 1)
    const linksToCrawl = uniqueLinks.slice(0, pageCeiling - 1);
    console.log(`[CRAWLER CEILING] Tier: ${subscriptionType} | Ceiling: ${pageCeiling} pages. Crawling ${linksToCrawl.length} subpages.`);
    
    const additionalPages = [];
    for (const subUrl of linksToCrawl) {
      try {
        console.log(`Crawling secondary page: ${subUrl}`);
        const subFetch = await fetchPage(subUrl);
        if (subFetch && subFetch.$) {
          const sub$ = subFetch.$;
          const subTitle = sub$('title').text() || 'Untitled Page';
          const subDescription = sub$('meta[name="description"]').attr('content') || '';
          
          // Get headings count
          const h1Count = sub$('h1').length;
          const h2Count = sub$('h2').length;
          const h3Count = sub$('h3').length;
          
          // Basic word count
          const bodyText = sub$('body').text() || '';
          const wordCount = bodyText.split(/\s+/).filter(Boolean).length;
          
          additionalPages.push({
            url: subUrl,
            status: 200,
            title: subTitle.trim(),
            description: subDescription.trim(),
            wordCount,
            headings: { h1: h1Count, h2: h2Count, h3: h3Count }
          });
        } else {
          additionalPages.push({
            url: subUrl,
            status: 404,
            error: 'Not Found'
          });
        }
      } catch (err) {
        console.warn(`Failed to crawl subpage ${subUrl}:`, err.message);
        additionalPages.push({
          url: subUrl,
          status: 500,
          error: err.message
        });
      }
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
      timestamp: new Date().toISOString(),
      aiContextContent: mdContent,
      llmsContent: llmsContent,
      additionalPages,
      detectedLinks: uniqueLinks,
      headings: primaryHeadings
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