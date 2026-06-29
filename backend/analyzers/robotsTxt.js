const axios = require('axios');

/**
 * Analyzes the robots.txt file of a given URL.
 * 
 * @param {string} url - The base URL to analyze.
 * @returns {Promise<Object>} The analysis result.
 */
async function analyzeRobotsTxt(url) {
  const baseUrl = new URL(url).origin;
  const robotsUrl = `${baseUrl}/robots.txt`;
  
  const findings = {
    status: 'checking',
    aiOptimizeBotAllowed: false,
    blockedBots: [],
    allowedBots: [],
    content: null
  };
  
  const recommendations = [];
  let score = 100;

  try {
    const response = await axios.get(robotsUrl, { timeout: 5000 });
    findings.status = 'found';
    findings.content = response.data;
    
    const lines = response.data.split('\n');
    let currentAgent = null;
    
    const majorBots = ['GPTBot', 'ClaudeBot', 'Google-Extended', 'PerplexityBot', 'DeepSeek', 'AI-OptimizeBot'];
    
    lines.forEach(line => {
      const parts = line.split(':').map(p => p.trim());
      if (parts[0].toLowerCase() === 'user-agent') {
        currentAgent = parts[1];
      } else if (currentAgent && parts[0].toLowerCase() === 'disallow') {
        const path = parts[1];
        if (path === '/' || path === '') {
          if (majorBots.includes(currentAgent)) {
            findings.blockedBots.push(currentAgent);
          }
        }
      } else if (currentAgent && parts[0].toLowerCase() === 'allow') {
        const path = parts[1];
        if (path === '/' || path === '') {
          if (currentAgent === 'AI-OptimizeBot') findings.aiOptimizeBotAllowed = true;
          if (majorBots.includes(currentAgent)) findings.allowedBots.push(currentAgent);
        }
      }
    });

    if (!findings.aiOptimizeBotAllowed) {
      score -= 30;
      recommendations.push({
        type: 'improvement',
        text: 'AI-OptimizeBot is not explicitly allowed in robots.txt. Add "User-agent: AI-OptimizeBot" and "Allow: /" to ensure full audit accuracy.'
      });
    }

    if (findings.blockedBots.length > 0) {
      score -= (findings.blockedBots.length * 10);
      recommendations.push({
        type: 'warning',
        text: `Some major AI bots are blocked: ${findings.blockedBots.join(', ')}. Consider allowing them to improve Answer Engine Visibility.`
      });
    }

  } catch (error) {
    if (error.response && error.response.status === 404) {
      findings.status = 'missing';
      score = 0;
      recommendations.push({
        type: 'critical',
        text: 'robots.txt file not found in the domain root. Create a robots.txt file to guide AI crawlers and ensure AI-OptimizeBot can audit your site accurately.',
        template: 'User-agent: *\nAllow: /\n\nUser-agent: AI-OptimizeBot\nAllow: /'
      });
    } else {
      findings.status = 'error';
      findings.error = error.message;
      score = 0;
    }
  }

  return {
    score: Math.max(0, score),
    grade: calculateGrade(score),
    findings,
    recommendations,
    details: {
      url: robotsUrl
    }
  };
}

function calculateGrade(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

module.exports = { analyzeRobotsTxt };
