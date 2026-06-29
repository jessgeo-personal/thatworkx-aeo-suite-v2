import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import RobotsTxtDisplay from './RobotsTxtDisplay';

describe('RobotsTxtDisplay', () => {
  it('should render missing status correctly', () => {
    const findings = { status: 'missing' };
    render(<RobotsTxtDisplay findings={findings} />);
    
    expect(screen.getByText(/❌/)).toBeDefined();
    expect(screen.getByText(/Missing/i)).toBeDefined();
  });

  it('should render found status with bot list and dark theme', () => {
    const findings = { 
      status: 'found', 
      aiOptimizeBotAllowed: true,
      allowedBots: ['GPTBot', 'ClaudeBot'],
      blockedBots: ['EvilBot']
    };
    render(<RobotsTxtDisplay findings={findings} />);
    
    expect(screen.getByText(/✅/)).toBeDefined();
    expect(screen.getByText(/AI-OptimizeBot Allowed/i)).toBeDefined();
    expect(screen.getAllByText(/GPTBot/)[0]).toBeDefined();
    expect(screen.getByText(/EvilBot/)).toBeDefined(); // Now in the main section
    const heading = screen.getByText('Robots.txt Analysis');
    const container = heading.closest('.bg-dark-800');
    expect(container).toBeDefined();
  });

  it('should render "How to Fix" when AI-OptimizeBot is blocked', () => {
    const findings = { 
      status: 'found', 
      aiOptimizeBotAllowed: false,
      blockedBots: ['AI-OptimizeBot']
    };
    render(<RobotsTxtDisplay findings={findings} />);
    
    expect(screen.getByText(/⚠️/)).toBeDefined();
    expect(screen.getByText(/AI-OptimizeBot Blocked/i)).toBeDefined();
    expect(screen.getByText(/How to Fix/i)).toBeDefined();
    expect(screen.getByText(/User-agent: AI-OptimizeBot/i)).toBeDefined();
    // Why this matters is now in the parent card
  });

  it('should render raw content expandable section when content is present', () => {
    const findings = { 
      status: 'found', 
      aiOptimizeBotAllowed: true,
      content: 'User-agent: *\nDisallow: /admin'
    };
    render(<RobotsTxtDisplay findings={findings} />);
    
    expect(screen.getByText(/View Raw robots.txt/i)).toBeDefined();
    expect(screen.getByText(/User-agent: \*/i)).toBeDefined();
    expect(screen.getByText(/Disallow: \/admin/i)).toBeDefined();
  });
});
