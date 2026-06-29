const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Executive Aesthetic Palette
const COLORS = {
  primary: '#00D9FF', // Thatworkx Cyan
  dark: '#0F172A',    // Slate 900
  charcoal: '#334155', // Slate 700
  lightGray: '#64748B', // Slate 500
  mediumGray: '#94A3B8', // Slate 400
  white: '#FFFFFF',
  background: '#F8FAFC', // Slate 50
  border: '#E2E8F0',    // Slate 200
  cardBg: '#FFFFFF',
  
  // Score colors (Modern variants)
  excellentGreen: '#10B981', // Emerald 500
  goodCyan: '#06B6D4',      // Cyan 500
  needsOrange: '#F59E0B',   // Amber 500
  criticalRed: '#EF4444',    // Red 500
  
  // Priority badges
  criticalBg: '#FEF2F2',
  criticalText: '#991B1B',
  highBg: '#FFF7ED',
  highText: '#9A3412',
  mediumBg: '#EFF6FF',
  mediumText: '#1E40AF',
  lowBg: '#F1F5F9',
  lowText: '#334155'
};

const TYPOGRAPHY = {
  h1: 26,
  h2: 20,
  h3: 16,
  body: 10,
  caption: 8,
  lineHeight: 1.4
};

// Visibility Pillars Configuration
const PILLARS = [
  {
    id: 'discovery',
    name: 'Discovery Pillar',
    description: 'Can AI bots find your Source?',
    analyzers: ['robotsTxt', 'markdownFiles', 'technicalFoundation']
  },
  {
    id: 'clarity',
    name: 'Clarity Pillar',
    description: 'Can AI bots understand your Source?',
    analyzers: ['contentStructure', 'aiVisibility']
  },
  {
    id: 'trust',
    name: 'Trust Pillar',
    description: 'Do AI bots believe your Source?',
    analyzers: ['pageLevelEEAT', 'siteLevelEEAT']
  },
  {
    id: 'relevance',
    name: 'Relevance Pillar',
    description: 'Are you answering the right questions?',
    analyzers: ['queryMatch']
  }
];

// Exact Dashboard Naming and Descriptions
const ANALYZER_METADATA = {
  technicalFoundation: {
    name: 'Technical Foundation',
    importance: "Builds your Golden Record. Ensures your site's technical receipts are perfectly organized so AI bots can verify and cite your expertise."
  },
  contentStructure: {
    name: 'Content Structure',
    importance: "Optimizes your Signal. Well-structured content with clear hierarchies ensures AI models can accurately extract and synthesize your facts."
  },
  pageLevelEEAT: {
    name: 'Page-Level E-E-A-T',
    importance: "Proves your Expertise. Demonstrating real-world experience and authority is the primary way to win high-confidence citations from AI engines."
  },
  siteLevelEEAT: {
    name: 'Site-Level E-E-A-T',
    importance: "Establishes your Brand Authority. Evaluates the domain-wide trust signals and digital footprint that prove your organization's credibility to AI systems. Note: For SPAs, we probe standard trust paths (/about, /contact, etc.) to verify accessibility infrastructure."
  },
  queryMatch: {
    name: 'Query Match',
    importance: "Aligns your Spotlight. Measures how precisely your content answers the specific questions users are asking AI assistants."
  },
  aiVisibility: {
    name: 'AI Visibility',
    importance: "Maps your Presence. Monitors how 'visible' and accessible your content is specifically to AI-agent crawlers vs standard search engines."
  },
  robotsTxt: {
    name: 'Robots.txt Analysis',
    importance: "The Front Door. If AI bots are blocked here, they will never see your Source, resulting in zero AI visibility."
  },
  markdownFiles: {
    name: 'Optimized Markdown',
    importance: "The AI Shortcut. Machine-readable summaries provide the high-density facts that AI assistants love to cite."
  }
};

/**
 * Safe nested property access
 */
function safeGet(obj, path, defaultValue = null) {
  try {
    return path.split('.').reduce((acc, part) => acc && acc[part], obj) ?? defaultValue;
  } catch (e) {
    return defaultValue;
  }
}

/**
 * Get color based on score
 */
function getScoreColor(score) {
  if (score >= 80) return COLORS.excellentGreen;
  if (score >= 60) return COLORS.goodCyan;
  if (score >= 40) return COLORS.needsOrange;
  return COLORS.criticalRed;
}

/**
 * Get grade letter
 */
function getGradeLetter(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

/**
 * Get status text
 */
function getStatusText(score) {
  if (score >= 80) return 'EXCELLENT';
  if (score >= 60) return 'GOOD';
  if (score >= 40) return 'NEEDS IMPROVEMENT';
  return 'CRITICAL';
}

/**
 * Get priority badge colors
 */
function getPriorityColors(priority) {
  const p = (priority || 'medium').toLowerCase();
  switch (p) {
    case 'critical': return { bg: COLORS.criticalBg, text: COLORS.criticalText };
    case 'high': return { bg: COLORS.highBg, text: COLORS.highText };
    case 'medium': return { bg: COLORS.mediumBg, text: COLORS.mediumText };
    case 'low': return { bg: COLORS.lowBg, text: COLORS.lowText };
    default: return { bg: COLORS.mediumBg, text: COLORS.mediumText };
  }
}

/**
 * Add page header with logo
 */
function addPageHeader(doc, pageNumber, totalPages, isFirstPage = false) {
  const logoPaths = [
    path.join(__dirname, '../public/thatworkx-logo.jpg'),
    path.join(__dirname, '../public/aeo-thatworkx-logo-jpg.jpg'),
    path.join(__dirname, '../../frontend/public/thatworkx-logo.jpg'),
    path.join(process.cwd(), 'public/thatworkx-logo.jpg')
  ];
  
  let logoPath = null;
  for (const p of logoPaths) {
    if (fs.existsSync(p)) {
      logoPath = p;
      break;
    }
  }
  
  // Logo on first page only
  if (logoPath && isFirstPage) {
    try {
      doc.image(logoPath, 50, 30, { height: 35 });
    } catch (e) {
      console.log('Logo load error:', e.message);
    }
  }
}

/**
 * Add title page
 */
function addTitlePage(doc, title, analysisData) {
  // Background Accent
  doc.rect(0, 0, 612, 300)
     .fill(COLORS.dark);
  
  const logoPaths = [
    path.join(__dirname, '../public/aeo-thatworkx-logo-jpg.jpg'),
    path.join(__dirname, '../public/thatworkx-logo.jpg'),
    path.join(__dirname, '../../frontend/public/thatworkx-logo.jpg'),
    path.join(process.cwd(), 'public/thatworkx-logo.jpg')
  ];
  
  let logoPath = null;
  for (const p of logoPaths) {
    if (fs.existsSync(p)) {
      logoPath = p;
      break;
    }
  }
  
  // Logo Positioning (Top Left)
  if (logoPath) {
    try {
      doc.image(logoPath, 50, 40, { height: 40 });
    } catch (e) {
      console.log('Logo load error:', e.message);
    }
  }
  
  // Title Section
  doc.fontSize(32)
     .fillColor(COLORS.white)
     .font('Helvetica-Bold')
     .text(title.toUpperCase(), 50, 140, { width: 512, characterSpacing: 1 });
  
  doc.fontSize(12)
     .fillColor(COLORS.primary)
     .font('Helvetica')
     .text('ANSWER ENGINE OPTIMIZATION AUDIT', 50, doc.y + 10);
  
  // Decorative line
  doc.rect(50, doc.y + 15, 80, 4)
     .fill(COLORS.primary);
  
  doc.y += 25;
  
  // Audit Metadata Grid
  const gridY = doc.y + 20;
  const colWidth = 240;
  
  // Metadata items
  const items = [
    { label: 'ANALYSED URL', value: safeGet(analysisData, 'url', 'N/A') },
    { label: 'REPORT DATE', value: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
    { label: 'ANALYSIS ID', value: safeGet(analysisData, '_id', 'N/A').toString().substring(0, 24) },
    { label: 'STRATEGIC SCORE', value: `${safeGet(analysisData, 'overallScore', 0)}/100` }
  ];
  
  items.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 50 + (col * (colWidth + 30));
    const y = gridY + (row * 80);
    
    // Soft Card Background
    doc.roundedRect(x, y, colWidth, 60, 4)
       .fill(COLORS.background);
    
    doc.fontSize(8)
       .fillColor(COLORS.lightGray)
       .font('Helvetica-Bold')
       .text(item.label, x + 15, y + 15);
    
    doc.fontSize(10)
       .fillColor(COLORS.dark)
       .font('Helvetica')
       .text(item.value, x + 15, y + 32, { width: colWidth - 30, ellipsis: true });
  });
  
  // Bottom Branding
  doc.fontSize(10)
     .fillColor(COLORS.mediumGray)
     .text('PREPARED BY', 50, 700)
     .fillColor(COLORS.charcoal)
     .font('Helvetica-Bold')
     .text('Thatworkx Solutions L.L.C-FZ', 50, 715);
}

/**
 * Add overall score page
 */
function addOverallScorePage(doc, analysisData) {
  doc.addPage();
  
  // Section Title
  doc.fontSize(12)
     .fillColor(COLORS.primary)
     .font('Helvetica-Bold')
     .text('EXECUTIVE SUMMARY', 50, 50);
  
  doc.fontSize(24)
     .fillColor(COLORS.dark)
     .text('Strategic AEO Performance', 50, 70);
  
  doc.moveDown(1);
  
  // Modern Score Badge (Compressed)
  const overallScore = safeGet(analysisData, 'overallScore', 0);
  const scoreColor = getScoreColor(overallScore);
  const centerX = doc.page.width / 2;
  const badgeY = doc.y;
  
  // Smaller Circle Background
  doc.circle(centerX, badgeY + 45, 45)
     .fill(COLORS.background);
  
  // Outer Ring
  doc.circle(centerX, badgeY + 45, 40)
     .lineWidth(6)
     .stroke(COLORS.border);
  
  // Score Value
  doc.fontSize(28)
     .fillColor(scoreColor)
     .font('Helvetica-Bold')
     .text(overallScore.toString(), 0, badgeY + 35, { align: 'center', width: doc.page.width });
  
  doc.fontSize(8)
     .fillColor(COLORS.lightGray)
     .font('Helvetica')
     .text('/ 100', 0, badgeY + 62, { align: 'center', width: doc.page.width });
  
  doc.moveDown(5);
  
  // Status Indicator
  const grade = getGradeLetter(overallScore);
  const status = getStatusText(overallScore);
  
  doc.fontSize(12)
     .fillColor(COLORS.dark)
     .font('Helvetica-Bold')
     .text(`${status} - GRADE ${grade}`, { align: 'center' });
  
  doc.moveDown(2);
  
  // Analyzer scores table
  addAnalyzerScoresTable(doc, analysisData);
}

/**
 * Add analyzer scores breakdown table
 */
function addAnalyzerScoresTable(doc, analysisData) {
  doc.fontSize(TYPOGRAPHY.h3)
    .fillColor(COLORS.dark)
    .font('Helvetica-Bold')
    .text('Pillar Performance Breakdown', 50);
  
  doc.moveDown(1);
  
  // Use weights from analysis data if available, otherwise use current defaults
  const weights = analysisData.weights || {
    technicalFoundation: 0.20,
    contentStructure: 0.20,
    pageLevelEEAT: 0.15,
    siteLevelEEAT: 0.15,
    aiVisibility: 0.10,
    robotsTxt: 0.10,
    markdownFiles: 0.10,
    queryMatch: 0.00
  };

  const analyzerKeys = [
    'robotsTxt',
    'markdownFiles',
    'technicalFoundation',
    'contentStructure',
    'aiVisibility',
    'pageLevelEEAT',
    'siteLevelEEAT',
    'queryMatch'
  ];
  
  const startX = 50;
  const rowWidth = 512;
  const rowHeight = 35; 
  let yPos = doc.y;
  
  analyzerKeys.forEach((key, index) => {
    const data = analysisData.analyzers ? analysisData.analyzers[key] : analysisData[key];
    if (!data) return;

    const metadata = ANALYZER_METADATA[key] || { name: key };
    const weightValue = (weights[key] || 0) * 100;
    const score = safeGet(data, 'score', 0);
    const grade = safeGet(data, 'grade', 'F');
    
    if (index % 2 === 0) {
      doc.roundedRect(startX, yPos, rowWidth, rowHeight, 4)
         .fill(COLORS.background);
    }
    
    doc.fontSize(9) 
       .fillColor(COLORS.dark)
       .font('Helvetica-Bold')
       .text(metadata.name, startX + 15, yPos + 12);
    
    const barX = startX + 220;
    const barWidth = 180;
    const barHeight = 4;
    const fillWidth = (barWidth * score) / 100;
    
    doc.roundedRect(barX, yPos + 15, barWidth, barHeight, 2)
       .fill(COLORS.border);
    
    if (fillWidth > 0) {
      doc.roundedRect(barX, yPos + 15, fillWidth, barHeight, 2)
         .fill(getScoreColor(score));
    }
    
    doc.fontSize(9)
       .fillColor(getScoreColor(score))
       .font('Helvetica-Bold')
       .text(`${score}`, barX + barWidth + 15, yPos + 12);
    
    doc.fontSize(8)
       .fillColor(COLORS.lightGray)
       .font('Helvetica')
       .text(`(w: ${Math.round(weightValue)}%)`, barX + barWidth + 40, yPos + 12);

    doc.fontSize(9)
       .fillColor(COLORS.lightGray)
       .font('Helvetica')
       .text(grade, startX + rowWidth - 25, yPos + 12);
    
    yPos += rowHeight + 2;
  });
  
  doc.y = yPos + 10;
}

/**
 * Add analyzer detail page
 */
function addAnalyzerDetailPage(doc, analyzerName, analyzerKey, data, weight, importance, skipPageBreak = false) {
  if (!skipPageBreak) {
    doc.addPage();
  } else {
    // If skipping page break, we are likely coming from a Pillar Header page
    // Ensure we start below the header
    if (doc.y < 120) doc.y = 120;
    doc.moveDown(0.5);
  }
  
  // Standardized Header section with brand accent
  doc.fontSize(10)
     .fillColor(COLORS.primary)
     .font('Helvetica-Bold')
     .text(`${analyzerName.toUpperCase()} ANALYSIS`, 50, skipPageBreak ? doc.y : 45);
  
  const titleY = skipPageBreak ? doc.y : 60;
  doc.fontSize(22)
     .fillColor(COLORS.dark)
     .text(analyzerName, 50, titleY);
  
  // Why this matters description
  if (importance) {
    doc.moveDown(0.3);
    doc.fontSize(9)
       .fillColor(COLORS.lightGray)
       .font('Helvetica-Oblique')
       .text(importance, 50, doc.y, { width: 512 });
  }

  doc.moveDown(0.8);
  
  // High-level Performance Card (Compressed)
  const score = safeGet(data, 'score', 0);
  const grade = safeGet(data, 'grade', 'N/A');
  const infoBoxY = doc.y;
  
  doc.roundedRect(50, infoBoxY, 512, 55, 6)
     .fill(COLORS.background);
  
  // Columns in the performance card (Standardized spacing)
  doc.fontSize(8).fillColor(COLORS.lightGray).font('Helvetica-Bold').text('PILLAR WEIGHT', 70, infoBoxY + 15);
  doc.fontSize(14).fillColor(COLORS.dark).text(weight > 0 ? `${weight}%` : 'Extra', 70, infoBoxY + 30);
  
  doc.fontSize(8).fillColor(COLORS.lightGray).font('Helvetica-Bold').text('PILLAR SCORE', 220, infoBoxY + 15);
  doc.fontSize(14).fillColor(getScoreColor(score)).text(`${score}/100`, 220, infoBoxY + 30);
  
  doc.fontSize(8).fillColor(COLORS.lightGray).font('Helvetica-Bold').text('PILLAR GRADE', 380, infoBoxY + 15);
  doc.fontSize(14).fillColor(COLORS.dark).text(grade, 380, infoBoxY + 30);
  
  doc.y = infoBoxY + 70;
  
  // Score breakdown (Standardized Metrics wording)
  const details = safeGet(data, 'details', {});
  if (details && Object.keys(details).length > 0 && typeof details === 'object') {
    addScoreBreakdownSection(doc, details);
  }
  
  // Key findings - Display technical details
  let findingsObj = safeGet(data, 'findings', {});

  if (findingsObj && typeof findingsObj === 'object' && Object.keys(findingsObj).length > 0) {
    // If the findings object is flat (no nested .details), wrap it into a "Core Findings" category
    const hasNestedDetails = Object.values(findingsObj).some(val => val && typeof val === 'object' && val.details);
    if (!hasNestedDetails) {
      findingsObj = {
        coreAuditMetrics: {
          details: findingsObj
        }
      };
    }

    doc.fontSize(13)
      .fillColor(COLORS.dark)
      .font('Helvetica-Bold')
      .text('Pillar Audit Findings', 0, doc.y, { align: 'center', width: doc.page.width });
    
    doc.moveDown(0.5);
    
    // Process each category in a card
    Object.entries(findingsObj).forEach(([category, categoryData]) => {
      if (!categoryData || !categoryData.details) return;
      const details = categoryData.details;
      if (Object.keys(details).length === 0) return;
      
      // Page break check
      if (doc.y > 680) {
        doc.addPage();
        doc.fontSize(10).fillColor(COLORS.lightGray).text(`${analyzerName} (Findings continued)`, 50, 40);
        doc.y = 60;
      }

      const cardY = doc.y;
      const categoryLabel = category.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase()).trim();
      
      // Category header (Centered)
      doc.fontSize(10).fillColor(COLORS.dark).font('Helvetica-Bold').text(categoryLabel, 0, cardY, { align: 'center', width: doc.page.width });
      doc.moveDown(0.4);
      
      // Display each detail (Centered block with reduced gap)
      Object.entries(details).forEach(([key, value]) => {
        if (value === null || value === undefined || value === '') return;
        
        // Skip content/html in PDF to avoid massive blobs
        if (key === 'content' || key === 'html') return;

        const label = key.replace(/([A-Z]+)/g, ' $1').replace(/([A-Z][a-z])/g, ' $1').replace(/\s+/g, ' ').replace(/^./, str => str.toUpperCase()).trim() + ':';
        const displayValue = formatDetailValueWithEncoding(value);
        if (displayValue === 'None' || displayValue === '') return;
        
        // Page break check for long lists
        if (doc.y > 740) {
          doc.addPage();
          doc.y = 50;
        }

        const detailY = doc.y;

        // SPECIAL HANDLING: Optimized Markdown Files list
        if (analyzerKey === 'markdownFiles' && key === 'files' && Array.isArray(value) && value.length > 0 && typeof value[0] === 'object') {
          value.forEach(file => {
            if (doc.y > 740) {
              doc.addPage();
              doc.y = 50;
            }
            const rowY = doc.y;
            doc.fontSize(8.5).fillColor(COLORS.lightGray).font('Helvetica').text(file.path, 106, rowY, { width: 190, align: 'right' });
            doc.fontSize(8.5).fillColor(COLORS.charcoal).font('Helvetica-Bold').text(formatDetailValueWithEncoding(file.status), 316, rowY, { width: 190, align: 'left' });
            doc.moveDown(0.2);
          });
          return;
        }

        // Left Column (Labels): Start at X=106, Width=190, align: 'right'
        doc.fontSize(8.5).fillColor(COLORS.lightGray).font('Helvetica').text(label, 106, detailY, { width: 190, align: 'right' });
        // Right Column (Values): Start at X=316, Width=190, align: 'left'
        doc.fontSize(8.5).fillColor(COLORS.charcoal).font('Helvetica-Bold').text(displayValue, 316, detailY, { width: 190, align: 'left' });
        doc.moveDown(0.2);
      });
      
      doc.moveDown(0.4);
    });
  }
  
  // Recommendations
  addRecommendationsSection(doc, analyzerName, data);
}

/**
 * Add score breakdown section
 */
function addScoreBreakdownSection(doc, details) {
  doc.fontSize(13)
     .fillColor(COLORS.dark)
     .font('Helvetica-Bold')
     .text('Pillar Performance Metrics', 50);
  
  doc.moveDown(0.5);
  
  // Handle nested breakdown structure
  const breakdownData = details.breakdown || details;
  const breakdownEntries = [];
  
  for (const [key, value] of Object.entries(breakdownData)) {
    if (value && typeof value === 'object' && 'score' in value && 'max' in value) {
      const label = key.replace(/([A-Z]+)/g, ' $1').replace(/([A-Z][a-z])/g, ' $1').replace(/\s+/g, ' ').replace(/^./, str => str.toUpperCase()).trim();
      breakdownEntries.push({
        label,
        score: value.score,
        max: value.max,
        percentage: value.max > 0 ? Math.round((value.score / value.max) * 100) : 0
      });
    }
  }
  
  if (breakdownEntries.length > 0) {
    breakdownEntries.forEach(entry => {
      // Metric Row (Standardized Spacing)
      const barY = doc.y;
      doc.fontSize(9).fillColor(COLORS.charcoal).font('Helvetica').text(entry.label, 60, barY);
      doc.fontSize(9).fillColor(COLORS.lightGray).text(`${entry.score}/${entry.max}`, 450, barY, { width: 100, align: 'right' });
      
      const barWidth = 400;
      const fillWidth = (barWidth * entry.percentage) / 100;
      
      doc.roundedRect(60, barY + 13, barWidth, 3, 2).fill(COLORS.border);
      if (fillWidth > 0) {
        doc.roundedRect(60, barY + 13, fillWidth, 3, 2).fill(getScoreColor(entry.percentage));
      }
      
      doc.moveDown(1.2);
    });
  }
  doc.moveDown(0.5);
}

/**
 * Add recommendations section
 */
function addRecommendationsSection(doc, analyzerName, data) {
  const recommendations = safeGet(data, 'recommendations', []);
  if (!recommendations || recommendations.length === 0) return;

  doc.fontSize(13)
     .fillColor(COLORS.dark)
     .font('Helvetica-Bold')
     .text('Strategic Recommendations', 50);
  
  doc.moveDown(0.6);
  
  recommendations.forEach((rec, index) => {
    // Standardized break logic (Aggressive)
    if (doc.y > 730) {
      doc.addPage();
      doc.fontSize(10).fillColor(COLORS.lightGray).text(`${analyzerName} (Recommendations continued)`, 50, 40);
      doc.y = 60;
    }
    
    const recY = doc.y;
    const priority = safeGet(rec, 'priority', 'medium');
    const colors = getPriorityColors(priority);
    
    // Priority Badge
    doc.roundedRect(50, recY, 70, 16, 3).fill(colors.bg);
    doc.fontSize(7).fillColor(colors.text).font('Helvetica-Bold').text(priority.toUpperCase(), 50, recY + 5, { width: 70, align: 'center' });
    
    // Recommendation Title
    const text = safeGet(rec, 'text', 'No description');
    doc.fontSize(9.5).fillColor(COLORS.dark).font('Helvetica-Bold').text(text, 130, recY, { width: 420 });
    doc.moveDown(0.3);
    
    // Why & How (Standardized Labels)
    const why = safeGet(rec, 'why', null);
    if (why) {
      doc.fontSize(8.5).fillColor(COLORS.lightGray).font('Helvetica').text('STRATEGIC IMPACT: ', 130, doc.y, { continued: true }).fillColor(COLORS.charcoal).text(why, { width: 420 });
      doc.moveDown(0.2);
    }
    
    const howToFix = safeGet(rec, 'howToFix', null);
    if (howToFix) {
      doc.fontSize(8.5).fillColor(COLORS.primary).font('Helvetica').text('IMPLEMENTATION: ', 130, doc.y, { continued: true }).fillColor(COLORS.charcoal).text(howToFix, { width: 420 });
    }
    
    doc.moveDown(0.8);
  });
}

/**
 * Add top recommendations page (for summary report)
 */
function addTopRecommendationsPage(doc, analysisData) {
  doc.addPage();
  
  doc.fontSize(22)
     .fillColor(COLORS.charcoal)
     .text('Top Priority Recommendations', 50);
  
  doc.moveDown(1.5);
  
  // Use data from .analyzers if present (new structure) or fallback
  const analyzersData = analysisData.analyzers || analysisData;

  // Collect all recommendations
  const allRecommendations = [];
  const analyzerConfigs = [
    { name: 'Technical Foundation', key: 'technicalFoundation' },
    { name: 'Content Structure', key: 'contentStructure' },
    { name: 'Page-Level E-E-A-T', key: 'pageLevelEEAT' },
    { name: 'Site-Level E-E-A-T', key: 'siteLevelEEAT' },
    { name: 'Query Match Analysis', key: 'queryMatch' },
    { name: 'AI Visibility Assessment', key: 'aiVisibility' },
    { name: 'Robots.txt Analysis', key: 'robotsTxt' },
    { name: 'Markdown Context', key: 'markdownFiles' }
  ];
  
  analyzerConfigs.forEach(config => {
    const data = analyzersData[config.key];
    if (!data) return;
    
    const recommendations = safeGet(data, 'recommendations', []);
    
    recommendations.forEach(rec => {
      allRecommendations.push({
        text: safeGet(rec, 'text', 'No description'),
        priority: safeGet(rec, 'priority', 'medium'),
        analyzer: config.name
      });
    });
  });
  
  // Sort by priority
  const priorityOrder = { critical: 1, high: 2, medium: 3, low: 4 };
  allRecommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  
  // Display top 15
  const topRecs = allRecommendations.slice(0, 15);
  
  topRecs.forEach((rec, index) => {
    // Check pagination
    if (doc.y > 700) {
      doc.addPage();
      doc.fontSize(18)
         .fillColor(COLORS.charcoal)
         .text('Top Priority Recommendations (continued)');
      doc.moveDown(1);
    }
    
    const recY = doc.y;
    
    // Priority badge
    const colors = getPriorityColors(rec.priority);
    
    doc.roundedRect(60, recY, 85, 20, 3)
       .fillAndStroke(colors.bg, colors.bg);
    
    doc.fontSize(8)
       .fillColor(colors.text)
       .text(rec.priority.toUpperCase(), 65, recY + 6, { width: 75, align: 'center' });
    
    // Recommendation text
    doc.fontSize(10)
       .fillColor(COLORS.charcoal)
       .text(`${index + 1}. ${rec.text}`, 155, recY, { width: 395 });
    
    // Analyzer source
    doc.fontSize(8)
       .fillColor(COLORS.lightGray)
       .text(`[${rec.analyzer}]`, 155, doc.y);
    
    doc.moveDown(0.8);
  });
}

/**
 * Add copyright page
 */
function addCopyrightPage(doc) {
  doc.addPage();
  
  const logoPaths = [
    path.join(__dirname, '../public/aeo-thatworkx-logo-jpg.jpg'),
    path.join(__dirname, '../public/thatworkx-logo.jpg'),
    path.join(__dirname, '../../frontend/public/thatworkx-logo.jpg'),
    path.join(process.cwd(), 'public/thatworkx-logo.jpg')
  ];
  
  let logoPath = null;
  for (const p of logoPaths) {
    if (fs.existsSync(p)) {
      logoPath = p;
      break;
    }
  }
  
  const logoY = doc.page.height / 2 - 120; // Moved up slightly for more space
  
  if (logoPath) {
    try {
      doc.image(logoPath, 200, logoY, { width: 200 });
    } catch (e) {
      console.log('Logo load error:', e.message);
    }
  }
  
  doc.y = logoY + 220; // Significant space below logo
  
  doc.fontSize(12)
     .fillColor(COLORS.charcoal)
     .font('Helvetica-Bold')
     .text('All Rights Reserved', { align: 'center' });
  
  doc.moveDown(0.5);
  
  doc.fontSize(10)
     .fillColor(COLORS.lightGray)
     .font('Helvetica')
     .text(`© ${new Date().getFullYear()} Thatworkx Solutions`, { align: 'center' });
  
  doc.moveDown(2.5);
  
  // URL in Professional Dark Blue
  doc.fontSize(10)
     .fillColor('#1E40AF') 
     .text('https://aeo.thatworkx.com', { align: 'center', link: 'https://aeo.thatworkx.com' });
  
  doc.moveDown(6); // Increased space before footer text
  
  doc.fontSize(9)
     .fillColor(COLORS.lightGray)
     .text(
       'This report is confidential and intended solely for the use of the recipient.',
       50,
       doc.y,
       { align: 'center', width: 512 }
     );
}

/**
 * Helper function to format detail values with proper character encoding
 */
function formatDetailValueWithEncoding(value) {
  // Handle booleans
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }
  if (value === 'true' || value === 1 || value === '1') {
    return 'Yes';
  }
  if (value === 'false' || value === 0 || value === '0' || value === '') {
    return 'No';
  }
  
  // Handle null/undefined
  if (value === null || value === undefined) {
    return 'None';
  }
  
  // Handle arrays
  if (Array.isArray(value)) {
    if (value.length === 0) return 'None';
    
    // Check if it's an array of objects
    if (typeof value[0] === 'object' && value[0] !== null) {
      // Specialized formatting for markdown files list
      if ('path' in value[0] && 'status' in value[0]) {
        return value
          .map(file => `${file.path} (${file.status})`)
          .join(', ');
      }
      
      // Generic fallback for other object arrays
      try {
        return value.map(item => JSON.stringify(item)).join(', ');
      } catch (e) {
        return `${value.length} items`;
      }
    }

    if (value.length === 1) return String(value[0]);
    return value.join(', ');
  }
  
  // Handle objects
  if (typeof value === 'object' && value !== null) {
    // SPECIAL HANDLING: AI Context File status
    if ('present' in value && Object.keys(value).length === 2 && 'score' in value) {
      return value.present ? 'Detected (15pt Bonus)' : 'Not Found';
    }
    if ('present' in value && Object.keys(value).length === 1) {
      return value.present ? 'Detected (15pt Bonus)' : 'Not Found';
    }

    // SPECIAL HANDLING: Heading counts (handle 0 counts)
    if (value.h1 !== undefined || value.h2 !== undefined || value.h3 !== undefined) {
      const parts = [];
      if (value.h1 !== undefined) parts.push(`H1: ${value.h1}`);
      if (value.h2 !== undefined) parts.push(`H2: ${value.h2}`);
      if (value.h3 !== undefined) parts.push(`H3: ${value.h3}`);
      return parts.length > 0 ? parts.join(', ') : 'None';
    }
    
    const keys = Object.keys(value);
    if (keys.length === 0) return 'None';
    return `${keys.length} items`;
  }
  
  // Handle strings and numbers
  const str = String(value);
  if (str === 'found') return 'Found';
  if (str === 'missing') return 'Missing';
  
  if (str.startsWith('http') && str.length > 50) {
    return str.substring(0, 47) + '...';
  }
  if (str.length > 60) {
    return str.substring(0, 57) + '...';
  }
  return str;
}

/**
 * Generate Summary PDF
 */
function generateSummaryPDF(analysisData, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      console.log('[PDF] Starting summary PDF generation');
      console.log('[PDF] Analysis data keys:', Object.keys(analysisData));
      
      const doc = new PDFDocument({
        size: 'LETTER',
        margin: 50,
        bufferPages: true
      });
      
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);
      
      // Page 1: Title
      addTitlePage(doc, 'AEO Analysis Report', analysisData);
      
      // Page 2: Overall Score
      addOverallScorePage(doc, analysisData);
      
      // Page 3+: Top Recommendations
      addTopRecommendationsPage(doc, analysisData);
      
      // Copyright page
      addCopyrightPage(doc);
      
      // Add headers/footers
      //const range = doc.bufferedPageRange();
      //for (let i = 0; i < range.count; i++) {
      //  doc.switchToPage(i);
      //  addPageHeader(doc, i + 1, range.count, i === 0);
      //}
      
      doc.end();
      
      stream.on('finish', () => {
        console.log('[PDF] Summary PDF generated successfully');
        resolve(outputPath);
      });
      
      stream.on('error', (err) => {
        console.error('[PDF] Stream error:', err);
        reject(err);
      });
      
    } catch (error) {
      console.error('[PDF] Generation error:', error);
      reject(error);
    }
  });
}

/**
 * Generate Detailed PDF
 */
function generateDetailedPDF(analysisData, outputPath) {
  return new Promise((resolve, reject) => {
    try {
      console.log('[PDF] Starting detailed PDF generation');
      
      const doc = new PDFDocument({
        size: 'LETTER',
        margin: 50,
        bufferPages: true
      });
      
      const stream = fs.createWriteStream(outputPath);
      doc.pipe(stream);
      
      // Page 1: Title
      addTitlePage(doc, 'AEO Detailed Analysis Report', analysisData);
      
      // Page 2: Overall Score
      addOverallScorePage(doc, analysisData);
      
      // Use weights from analysis data if available
      const weights = analysisData.weights || {
        technicalFoundation: 0.20,
        contentStructure: 0.20,
        pageLevelEEAT: 0.15,
        siteLevelEEAT: 0.15,
        aiVisibility: 0.10,
        robotsTxt: 0.10,
        markdownFiles: 0.10,
        queryMatch: 0.00
      };

      const analyzersData = analysisData.analyzers || analysisData;

      // Iterate through Pillars
      PILLARS.forEach(pillar => {
        // Add Pillar Separator Page
        doc.addPage();
        
        doc.rect(0, 0, 612, 100).fill(COLORS.dark);
        
        doc.fontSize(10)
           .fillColor(COLORS.primary)
           .font('Helvetica-Bold')
           .text('VISIBILITY PILLAR', 50, 35);
        
        doc.fontSize(28)
           .fillColor(COLORS.white)
           .text(pillar.name.toUpperCase(), 50, 50);
        
        doc.fontSize(12)
           .fillColor(COLORS.primary)
           .font('Helvetica')
           .text(pillar.description, 50, 85);
        
        // Dynamic Logic: 
        // Discovery Pillar includes first 2 on same page.
        // Other pillars include first 1 on same page.
        const numOnHeaderPage = pillar.id === 'discovery' ? 2 : 1;

        // Render each analyzer in this pillar
        pillar.analyzers.forEach((key, index) => {
          const data = analyzersData[key];
          if (data && data.status !== 'skipped') {
            const metadata = ANALYZER_METADATA[key] || { name: key };
            const weightValue = (weights[key] || 0) * 100;
            
            // Skip page break if it's within the count for the header page
            const skipPageBreak = index < numOnHeaderPage;
            
            addAnalyzerDetailPage(doc, metadata.name, key, data, weightValue, metadata.importance, skipPageBreak);
          } else {
            console.log(`[PDF] Skipping detail page for ${key} (No data or skipped)`);
          }
        });
      });
      
      // Copyright page
      addCopyrightPage(doc);
      
      doc.end();
      
      stream.on('finish', () => {
        console.log('[PDF] Detailed PDF generated successfully');
        resolve(outputPath);
      });
      
      stream.on('error', (err) => {
        console.error('[PDF] Stream error:', err);
        reject(err);
      });
      
    } catch (error) {
      console.error('[PDF] Generation error:', error);
      reject(error);
    }
  });
}

module.exports = {
  generateSummaryPDF,
  generateDetailedPDF,
  formatDetailValueWithEncoding
};