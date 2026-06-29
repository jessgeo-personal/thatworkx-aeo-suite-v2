import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import ImprovedAnalyzerCard from './ImprovedAnalyzerCard';

describe('ImprovedAnalyzerCard', () => {
  const mockData = {
    score: 85,
    grade: 'B',
    findings: {
      testFinding: {
        status: 'good',
        message: 'Everything is fine'
      }
    },
    recommendations: [
      {
        text: 'Fix this issue',
        priority: 'high',
        why: 'Because it matters',
        howToFix: 'Do it this way'
      }
    ],
    details: {
      breakdown: {
        performance: { score: 8, max: 10 }
      }
    }
  };

  it('renders correctly in collapsed state', () => {
    render(
      <ImprovedAnalyzerCard
        analyzerKey="technicalFoundation"
        analyzerData={mockData}
        weight={0.15}
      />
    );

    expect(screen.getByText('Technical Foundation')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('Grade B')).toBeInTheDocument();
    
    // Verify educational importance text is visible in collapsed state
    expect(screen.getByText(/Why this matters:/i)).toBeInTheDocument();
    expect(screen.getByText(/Builds your Golden Record/i)).toBeInTheDocument();

    expect(screen.queryByText('Score Breakdown')).not.toBeInTheDocument();
  });

  it('expands to show content when clicked', () => {
    render(
      <ImprovedAnalyzerCard
        analyzerKey="technicalFoundation"
        analyzerData={mockData}
        weight={0.15}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Score Breakdown')).toBeInTheDocument();
    expect(screen.getByText('Key Findings')).toBeInTheDocument();
    expect(screen.getByText('Recommendations (1)')).toBeInTheDocument();
  });

  it('renders specialized RobotsTxtDisplay when expanded for robotsTxt key', () => {
    const robotsData = {
      score: 100,
      grade: 'A',
      findings: {
        status: 'found',
        aiOptimizeBotAllowed: true,
        allowedBots: ['GPTBot'],
        blockedBots: []
      },
      recommendations: []
    };

    render(
      <ImprovedAnalyzerCard
        analyzerKey="robotsTxt"
        analyzerData={robotsData}
        weight={0.10}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    
    // Check for unique text in RobotsTxtDisplay
    expect(screen.getByText('AI-OptimizeBot Allowed')).toBeInTheDocument();
    expect(screen.getByText('Allowed Bots')).toBeInTheDocument();
  });

  it('renders specialized MarkdownList when expanded for markdownFiles key', () => {
    const markdownData = {
      score: 70,
      grade: 'C',
      findings: {
        files: [{ path: '/ai-context.md', status: 'found', accessible: true }]
      },
      recommendations: []
    };

    render(
      <ImprovedAnalyzerCard
        analyzerKey="markdownFiles"
        analyzerData={markdownData}
        weight={0.10}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    
    expect(screen.getByText('Optimized Markdown Files')).toBeInTheDocument();
    expect(screen.getByText('/ai-context.md')).toBeInTheDocument();
  });
});
