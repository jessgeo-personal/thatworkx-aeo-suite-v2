import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import MarkdownList from './MarkdownList';

describe('MarkdownList', () => {
  it('should render found files with ✅', () => {
    const findings = {
      files: [
        { path: '/ai-context.md', status: 'found', accessible: true }
      ]
    };
    render(<MarkdownList findings={findings} />);
    
    expect(screen.getAllByText(/✅/)).toBeDefined();
    expect(screen.getByText(/\/ai-context.md/)).toBeDefined();
  });

  it('should render missing files with ❌', () => {
    const findings = {
      files: [
        { path: '/README.md', status: 'missing', accessible: false }
      ]
    };
    render(<MarkdownList findings={findings} />);
    
    expect(screen.getByText(/❌/)).toBeDefined();
    expect(screen.getByText(/\/README.md/)).toBeDefined();
  });

  it('should render blocked files with ⚠️', () => {
    const findings = {
      files: [
        { path: '/about.md', status: 'found', accessible: false }
      ]
    };
    render(<MarkdownList findings={findings} />);
    
    expect(screen.getByText(/⚠️/)).toBeDefined();
    expect(screen.getByText(/\/about.md/)).toBeDefined();
  });
});
