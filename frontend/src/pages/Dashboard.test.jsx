import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Dashboard from './Dashboard';

// Mock react-router-dom hooks
const mockUseLocation = vi.fn();
const mockUseNavigate = vi.fn();

// The vi.mock call needs to be at the top level and define how the module behaves
vi.mock('react-router-dom', () => ({
  useLocation: () => mockUseLocation(),
  useNavigate: () => mockUseNavigate(),
  MemoryRouter: ({ children }) => <>{children}</>, // Mock MemoryRouter
  Route: ({ children }) => <>{children}</>, // Mock Route
  Routes: ({ children }) => <>{children}</>, // Mock Routes
}));

describe('Dashboard Page', () => {
  beforeEach(() => {
    // Reset mocks before each test
    mockUseLocation.mockReset();
    mockUseNavigate.mockReset();

    mockUseLocation.mockReturnValue({
      state: {
        result: {
          analysisId: 'mock-analysis-id',
          results: {
            url: 'https://mock-website.com',
            overallScore: 85,
            overallGrade: 'B',
            processingTime: 1234,
            timestamp: new Date().toISOString(),
            analyzers: {
              technicalFoundation: { score: 90, grade: 'A', findings: {}, recommendations: [] },
              contentStructure: { score: 80, grade: 'B', findings: {}, recommendations: [] },
              pageLevelEEAT: { score: 75, grade: 'C', findings: {}, recommendations: [] },
              queryMatch: { score: 88, grade: 'B', findings: {}, recommendations: [] },
              aiVisibility: { score: 92, grade: 'A', findings: {}, recommendations: [] },
              robotsTxt: { score: 100, grade: 'A', findings: { status: 'found', aiOptimizeBotAllowed: true }, recommendations: [] },
              markdownFiles: { score: 70, grade: 'C', findings: { files: [{ path: '/ai-context.md', status: 'found', accessible: true }] }, recommendations: [] },
              siteLevelEEAT: { status: 'skipped', message: 'Premium feature' }
            },
            recommendations: [{ text: 'Improve image alt tags', priority: 'medium', analyzer: 'Technical Foundation' }],
            weights: {
              technicalFoundation: 0.20,
              contentStructure: 0.20,
              pageLevelEEAT: 0.15,
              queryMatch: 0.15,
              aiVisibility: 0.10,
              robotsTxt: 0.10,
              markdownFiles: 0.10
            }
          }
        }
      }
    });
    mockUseNavigate.mockReturnValue(vi.fn());
  });

  it('should render the dashboard with analysis results without crashing', () => {
    render(
      <Dashboard user={{}} onLogout={() => {}} />
    );

    expect(screen.getByText('Analysis Complete')).toBeInTheDocument();
    expect(screen.getByText('Overall Score')).toBeInTheDocument();
    expect(screen.getAllByText('Grade B')[0]).toBeInTheDocument(); // Use getAllByText as multiple Grade B elements exist
    expect(screen.getAllByText(/Robots.txt Analysis/i)[0]).toBeInTheDocument();
    expect(screen.getByText(/Optimized Markdown/i)).toBeInTheDocument();
  });

  it('should render the new analyzer groups and Pro Feature badge', () => {
    render(
      <Dashboard user={{}} onLogout={() => {}} />
    );

    // Verify groups
    expect(screen.getByText('Discovery Pillar')).toBeInTheDocument();
    expect(screen.getByText('Clarity Pillar')).toBeInTheDocument();
    expect(screen.getByText('Trust Pillar')).toBeInTheDocument();
    expect(screen.getByText('Relevance Pillar')).toBeInTheDocument();

    expect(screen.getByText('Pro Feature')).toBeInTheDocument();
    expect(screen.getByText(/Unlock Site-Level Analysis & more/i)).toBeInTheDocument();
  });

  it('should render PDF export buttons as Pro teasers for free users', () => {
    // Override the beforeEach mock to ensure user is free
    mockUseLocation.mockReturnValue({
      state: {
        result: {
          results: {
            url: 'https://mock-website.com',
            analyzers: {
              technicalFoundation: { score: 90, grade: 'A' },
              siteLevelEEAT: { status: 'skipped', message: 'Premium feature' }
            },
            weights: { technicalFoundation: 1.0 }
          }
        }
      }
    });

    render(
      <Dashboard user={{ subscription: { type: 'free' } }} onLogout={() => {}} />
    );

    // Should see both top buttons and bottom button with Pro indicators
    expect(screen.getByText('Summary PDF')).toBeInTheDocument();
    expect(screen.getByText('Detailed PDF')).toBeInTheDocument();
    expect(screen.getAllByText('Pro').length).toBeGreaterThan(0);
  });

  it('should render Bot Blocking Alert if blockDetection is present', () => {
    mockUseLocation.mockReturnValueOnce({
      state: {
        result: {
          error: {
            blockDetection: {
              isBlocked: true,
              blockingType: 'IP Blocking',
              aeoImpact: 'Site cannot be crawled',
              recommendation: 'Contact hosting provider'
            }
          },
          url: 'https://blocked.com'
        }
      }
    });

    render(
      <Dashboard user={{}} onLogout={() => {}} />
    );

    expect(screen.getByText(/Bot Blocking Detected/i)).toBeInTheDocument();
    expect(screen.getByText(/IP Blocking/i)).toBeInTheDocument();
  });
});

