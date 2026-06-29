const {
  getGrade,
  extractText,
  getMetaContent,
  hasElement,
  countElements,
  getAllText,
  hasSchemaType,
  containsPattern
} = require('../utils/shared');

/**
 * Analyzer 3: Page-Level E-E-A-T
 * Evaluates Experience, Expertise, Authoritativeness, Trustworthiness
 * Enhanced with Semantic Synthesis: Analyzes both HTML and AI-context markdown.
 */
async function analyzePageLevelEEAT($, url, mdContent = null) {
  const findings = {
    experience: { score: 0, details: {} },
    expertise: { score: 0, details: {} },
    authoritativeness: { score: 0, details: {} },
    trustworthiness: { score: 0, details: {} }
  };
  
  const recommendations = [];
  const mainContent = $('article, main, body').first().text();
  
  // Helper for Markdown Semantic Extraction
  const extractMarkdownLinks = (text) => {
    if (!text) return [];
    // Broad regex to capture bare URLs, markdown links, and HTML-style links
    const linkRegex = /https?:\/\/[^\s<>)"']+/g;
    const matches = text.match(linkRegex);
    return matches ? matches.map(url => url.trim()) : [];
  };

  // 1. EXPERIENCE SIGNALS (25 points)
  // First-person language indicating direct experience
  const experiencePatterns = [
    /\bI\s+(tested|tried|used|experienced|found|discovered)\b/gi,
    /\bwe\s+(tested|tried|used|implemented|discovered)\b/gi,
    /\bin\s+my\s+experience\b/gi,
    /\bafter\s+using\b/gi
  ];
  
  let experienceCount = 0;
  // Check HTML
  experiencePatterns.forEach(pattern => {
    const matches = mainContent.match(pattern);
    if (matches) experienceCount += matches.length;
  });
  
  // Check MD (Synthesis)
  if (mdContent) {
    experiencePatterns.forEach(pattern => {
      const matches = mdContent.match(pattern);
      if (matches) experienceCount += matches.length;
    });
  }
  
  findings.experience.details.experienceIndicators = experienceCount;
  
  if (experienceCount >= 5) {
    findings.experience.score += 15;
  } else if (experienceCount >= 2) {
    findings.experience.score += 10;
    recommendations.push({
      text: 'Add more first-hand experience details to strengthen E-E-A-T signals',
      why: `You have ${experienceCount} experience indicators across your site and AI context. AI engines strongly favor content with 5+ first-hand experiences.`,
      howToFix: 'Add more first-person language sharing specific results and personal observations.',
      priority: 'medium'
    });
  } else {
    recommendations.push({
      text: 'Include personal experience and testing details',
      why: 'Your content lacks first-hand experience indicators. AI engines prioritize content from people who have actually used or tested what they\'re writing about.',
      howToFix: 'Rewrite sections to include your direct experience. Use first-person language like "I tested" or "we implemented".',
      priority: 'critical'
    });
  }
  
  // Original images or media (HTML only)
  const images = countElements($, 'img');
  const figures = countElements($, 'figure');
  findings.experience.details.mediaCount = images + figures;
  
  if (images >= 3 || figures >= 1) {
    findings.experience.score += 10;
  } else if (images > 0) {
    findings.experience.score += 5;
  }
  
  // 2. EXPERTISE SIGNALS (25 points)
  // Author information
  const hasAuthorSchema = hasSchemaType($, 'Person');
  const authorMeta = getMetaContent($, 'author') || getMetaContent($, 'article:author');
  const authorByline = $('[rel="author"], .author, .byline').text();
  
  // MD Synthesis for Identity
  const mdHasIdentity = mdContent && (mdContent.toLowerCase().includes('# identity') || mdContent.toLowerCase().includes('founded by'));

  findings.expertise.details.hasAuthorInfo = hasAuthorSchema || !!authorMeta || !!authorByline || mdHasIdentity;
  
  if (hasAuthorSchema || (mdHasIdentity && (authorMeta || authorByline))) {
    findings.expertise.score += 15;
  } else if (authorMeta || authorByline || mdHasIdentity) {
    findings.expertise.score += 10;
  }
  
  // Credentials and qualifications mentioned (HTML + MD Synthesis)
  const credentialPatterns = [
    /\b(PhD|MD|MBA|certified|licensed|accredited|qualified)\b/gi,
    /\byears of experience\b/gi,
    /\bexpert in\b/gi,
    /\bspecialized in\b/gi
  ];
  
  let credentialCount = 0;
  credentialPatterns.forEach(pattern => {
    const htmlMatches = mainContent.match(pattern);
    if (htmlMatches) credentialCount += htmlMatches.length;
    
    if (mdContent) {
      const mdMatches = mdContent.match(pattern);
      if (mdMatches) credentialCount += mdMatches.length;
    }
  });
  
  findings.expertise.details.credentialMentions = credentialCount;
  
  if (credentialCount >= 2) {
    findings.expertise.score += 10;
  } else if (credentialCount > 0) {
    findings.expertise.score += 5;
  }
  
  // Helper to get base domain for comparison
  const getBaseDomain = (urlString) => {
    try {
      const hostname = new URL(urlString).hostname;
      return hostname.replace(/^www\./, '');
    } catch (e) {
      return '';
    }
  };
  const siteDomain = getBaseDomain(url);

  // 3. AUTHORITATIVENESS SIGNALS (25 points)
  // External links synthesis
  const htmlExternalLinks = $('a[href^="http"]').map((i, el) => $(el).attr('href')).get()
    .filter(href => {
      if (!href) return false;
      const linkDomain = getBaseDomain(href);
      return linkDomain && linkDomain !== siteDomain;
    });
  
  const mdExternalLinks = extractMarkdownLinks(mdContent)
    .filter(href => {
      if (!href) return false;
      const linkDomain = getBaseDomain(href);
      return linkDomain && linkDomain !== siteDomain;
    });

  // Combine unique FULL URLs for citation graph (allowing multiple pages on same domain)
  const uniqueLinks = new Set([...htmlExternalLinks, ...mdExternalLinks]);
  findings.authoritativeness.details.externalLinks = uniqueLinks.size;
  
  // Check for high-authority URLs
  const authorityPatterns = ['.gov', '.edu', '.org', 'wikipedia.org', 'nih.gov', 'cdc.gov'];
  let authorityLinkCount = 0;
  
  uniqueLinks.forEach(link => {
    if (authorityPatterns.some(pattern => link.toLowerCase().includes(pattern))) {
      authorityLinkCount++;
    }
  });
  
  findings.authoritativeness.details.authorityLinks = authorityLinkCount;
  
  if (authorityLinkCount >= 3) {
    findings.authoritativeness.score += 15;
  } else if (authorityLinkCount > 0) {
    findings.authoritativeness.score += 10;
  } else {
    recommendations.push({
      text: 'Link to authoritative sources to support claims',
      why: 'Your content and AI context lack links to authoritative sources (.gov, .edu, .org). AI engines use these to verify your research.',
      howToFix: 'Add at least 3 links to high-authority sources in your content or ai-context.md.',
      priority: 'high'
    });
  }
  
  // Last updated date (HTML Only)
  const dateModified = getMetaContent($, 'article:modified_time') || 
                       getMetaContent($, 'dateModified') ||
                       $('time[datetime]').attr('datetime');
  
  findings.authoritativeness.details.lastUpdated = dateModified || 'Not specified';
  
  if (dateModified) {
    const updateDate = new Date(dateModified);
    const monthsOld = (new Date() - updateDate) / (1000 * 60 * 60 * 24 * 30);
    findings.authoritativeness.details.monthsSinceUpdate = Math.round(monthsOld);
    
    if (monthsOld <= 6) {
      findings.authoritativeness.score += 10;
    } else if (monthsOld <= 12) {
      findings.authoritativeness.score += 5;
      recommendations.push({
        text: 'Content is over 6 months old - consider updating with recent information',
        why: `Your content was last updated ${Math.round(monthsOld)} months ago. AI engines favor fresh, up-to-date content.`,
        howToFix: 'Review and update your content with recent data and mark with a new dateModified.',
        priority: 'medium'
      });
    }
  } else {
    recommendations.push({
      text: 'Add dateModified metadata to show content freshness',
      why: 'AI engines cannot determine if your content is current or outdated without modified dates.',
      howToFix: 'Add dateModified metadata in JSON-LD schema or meta tags.',
      priority: 'medium'
    });
  }
  
  // 4. TRUSTWORTHINESS SIGNALS (25 points)
  // HTTPS
  const isHttps = url.startsWith('https://');
  findings.trustworthiness.details.isSecure = isHttps;
  
  if (isHttps) {
    findings.trustworthiness.score += 10;
  } else {
    recommendations.push({
      text: 'Use HTTPS for security and trust signals',
      why: 'Your site uses HTTP. HTTPS is a basic requirement for trustworthiness in Answer Engines.',
      howToFix: 'Install an SSL certificate and enable HTTPS.',
      priority: 'critical'
    });
  }
  
  // Contact information
  const hasContactInfo = hasElement($, '[href^="mailto:"]') || 
                        mainContent.toLowerCase().includes('contact') ||
                        hasElement($, 'address');
  
  findings.trustworthiness.details.hasContactInfo = hasContactInfo;
  
  if (hasContactInfo) {
    findings.trustworthiness.score += 8;
  } else {
    recommendations.push({
      text: 'Add contact information to build trust',
      why: 'Missing contact info reduces trustworthiness. AI engines look for real people/orgs.',
      howToFix: 'Add an email link (mailto:) or a dedicated Contact page.',
      priority: 'high'
    });
  }
  
  // Privacy policy / terms
  const hasPrivacyLink = $('a[href*="privacy"], a[href*="terms"]').length > 0;
  findings.trustworthiness.details.hasPrivacyPolicy = hasPrivacyLink;
  
  if (hasPrivacyLink) {
    findings.trustworthiness.score += 7;
  } else {
    recommendations.push({
      text: 'Link to privacy policy and terms of service',
      why: 'Legal pages show operational transparency and are key trust signals.',
      howToFix: 'Create and link to Privacy Policy and Terms of Service pages.',
      priority: 'medium'
    });
  }
  
  // Calculate total score (clamped to 100)
  const totalScore = Math.min(
    findings.experience.score + 
    findings.expertise.score + 
    findings.authoritativeness.score + 
    findings.trustworthiness.score,
    100
  );
  const grade = getGrade(totalScore);
  
  // Sort recommendations by priority and limit to top 10
  const priorityOrder = { critical: 1, high: 2, medium: 3, low: 4 };
  const sortedRecommendations = recommendations
    .sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
    .slice(0, 10);
  
  return {
    score: totalScore,
    grade,
    findings,
    recommendations: sortedRecommendations,
    details: {
      maxScore: 100,
      breakdown: {
        experience: { score: findings.experience.score, max: 25 },
        expertise: { score: findings.expertise.score, max: 25 },
        authoritativeness: { score: findings.authoritativeness.score, max: 25 },
        trustworthiness: { score: findings.trustworthiness.score, max: 25 }
      }
    }
  };
}

module.exports = { analyzePageLevelEEAT };
