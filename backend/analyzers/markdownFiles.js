const axios = require('axios');

/**
 * Probes for specific markdown files in the domain root and checks their accessibility.
 * 
 * @param {string} url - The base URL to analyze.
 * @param {Object} robotsFindings - Findings from the RobotsTxt analyzer to check accessibility.
 * @returns {Promise<Object>} The analysis result.
 */
async function analyzeMarkdownFiles(url, robotsFindings = {}) {
  const baseUrl = new URL(url).origin;
  const targetFiles = [
    '/ai-context.md',
    '/README.md',
    '/about.md',
    '/docs.md',
    '/content.md'
  ];
  
  const findings = {
    files: []
  };
  
  const recommendations = [];
  let score = 0;
  const totalWeight = targetFiles.length;
  let foundCount = 0;

  const isBlocked = (path) => {
    if (robotsFindings.blockedBots && robotsFindings.blockedBots.includes('AI-OptimizeBot')) {
      return true;
    }
    return false;
  };

  for (const path of targetFiles) {
    const fileUrl = `${baseUrl}${path}`;
    const fileInfo = {
      path,
      url: fileUrl,
      status: 'missing',
      accessible: false
    };

    try {
      const response = await axios.get(fileUrl, { timeout: 3000 });
      if (response.status === 200) {
        fileInfo.status = 'found';
        foundCount++;
        
        if (!isBlocked(path)) {
          fileInfo.accessible = true;
        } else {
          recommendations.push({
            type: 'warning',
            text: `Markdown file ${path} was found but is currently blocked by robots.txt for AI bots.`
          });
        }
      }
    } catch (error) {
      // 404 or other errors mean missing
      fileInfo.status = 'missing';
    }

    findings.files.push(fileInfo);
    
    // Sequential delay to avoid triggering WAF/DDoS protection
    await new Promise(resolve => setTimeout(resolve, 300));
  }

  // Scoring logic: 20 points per accessible file
  score = findings.files.reduce((acc, file) => {
    if (file.status === 'found' && file.accessible) {
      return acc + (100 / totalWeight);
    }
    return acc;
  }, 0);

  if (foundCount === 0) {
    recommendations.push({
      type: 'improvement',
      text: 'No optimized markdown files were found in your domain root. Creating an "ai-context.md" file is highly recommended for AEO.'
    });
  }

  return {
    score: Math.round(score),
    grade: calculateGrade(score),
    findings,
    recommendations,
    details: {
      probedPaths: targetFiles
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

module.exports = { analyzeMarkdownFiles };
