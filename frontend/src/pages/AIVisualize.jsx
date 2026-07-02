import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, Sparkles, Loader2, ShieldCheck, Zap, FileText, 
  CheckCircle, AlertTriangle, HelpCircle, ExternalLink, 
  Globe, Lock, Code, Award, Check, RefreshCw, Eye 
} from 'lucide-react';
import AuthModal from '../components/AuthModal';
import PricingModal from '../components/PricingModal';
import UserMenu from '../components/UserMenu';
import VersionFooter from '../components/VersionFooter';
import apiService from '../services/api';
import { isValidUrl, reconstructFreePages, getWorkspacePages } from '../utils/helpers';
import useCanonical from '../hooks/useCanonical';

const AIVisualize = ({ user, onUserUpdate, onLogout }) => {
  useCanonical('https://aeo.thatworkx.com/');
  const navigate = useNavigate();

  // Core Form & UI State
  const [url, setUrl] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('extracted'); // 'extracted' or 'edge'
  const [error, setError] = useState(null);
  const [remainingScans, setRemainingScans] = useState(1);
  const [showPricingModal, setShowPricingModal] = useState(false);
  
  // Auth state
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authPurpose, setAuthPurpose] = useState('signin'); // 'signin' or 'upsell'
  
  // Rate limiting keys
  const RATE_LIMIT_KEY = 'aeo_visualize_scans';

  // Check rate limit on mount and whenever user log in state changes
  useEffect(() => {
    checkScanLimit();
  }, [user]);

  const checkScanLimit = () => {
    try {
      const scansStr = localStorage.getItem(RATE_LIMIT_KEY);
      if (!scansStr) {
        setRemainingScans(1);
        return true;
      }
      
      const scans = JSON.parse(scansStr);
      const now = Date.now();
      const oneDayAgo = now - 24 * 60 * 60 * 1000;
      
      // Filter scans in last 24h
      const recentScans = scans.filter(timestamp => timestamp > oneDayAgo);
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recentScans));
      
      const remaining = Math.max(0, 1 - recentScans.length);
      setRemainingScans(remaining);
      return remaining > 0;
    } catch (err) {
      console.error('Error checking scan limit:', err);
      return true;
    }
  };

  const recordScan = () => {
    try {
      const scansStr = localStorage.getItem(RATE_LIMIT_KEY) || '[]';
      const scans = JSON.parse(scansStr);
      scans.push(Date.now());
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(scans));
      checkScanLimit();
    } catch (err) {
      console.error('Error recording scan:', err);
    }
  };

  const handleAuthSuccess = async (userData) => {
    setShowAuthModal(false);
    try {
      const sessionData = await apiService.auth.getSession();
      if (sessionData.authenticated && sessionData.user) {
        onUserUpdate(sessionData.user);
        
        // If purpose was the upsell bridge, route to dashboard
        if (authPurpose === 'upsell') {
          navigate('/dashboard');
        }
      } else {
        onUserUpdate(userData);
      }
    } catch (err) {
      console.error('Session update after auth failed:', err);
      onUserUpdate(userData);
    }
  };

  const handleUpsellClick = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      setAuthPurpose('upsell');
      setShowAuthModal(true);
    }
  };

  const initiateScan = async (e) => {
    e.preventDefault();
    if (!url.trim()) return;

    let targetUrl = url.trim();
    if (!targetUrl.startsWith('http://') && !targetUrl.startsWith('https://')) {
      targetUrl = 'https://' + targetUrl;
    }

    if (!isValidUrl(targetUrl)) {
      setError('Please enter a valid URL (e.g. example.com)');
      return;
    }

    // Check rate limit if not logged in
    if (!user && remainingScans <= 0) {
      setError('Daily limit of 1 free scan reached. Please Sign In or Register to continue scanning.');
      setAuthPurpose('signin');
      setShowAuthModal(true);
      return;
    }

    setError(null);
    setScanning(true);
    setResults(null);
    setScanStep(0);

    // Timeline of simulated waterfall logging
    const stepIntervals = [
      setTimeout(() => setScanStep(1), 1000), // Fetching robots.txt
      setTimeout(() => setScanStep(2), 2200), // Injecting skeletons / crawling
      setTimeout(() => setScanStep(3), 3500)  // Injecting route payloads
    ];

    try {
      // Determine email to use
      let emailToUse;
      if (user) {
        emailToUse = user.email;
      } else {
        // Generate persistent guest email for anonymous tracking
        let guestId = localStorage.getItem('aeo_guest_id');
        if (!guestId) {
          guestId = 'guest_' + Math.random().toString(36).substring(2, 11);
          localStorage.setItem('aeo_guest_id', guestId);
        }
        emailToUse = `${guestId}@thatworkx.com`;
      }

      // Call API
      const response = await apiService.analysis.runAnalysis(targetUrl, [], emailToUse);
      
      // Clean up intervals
      stepIntervals.forEach(clearTimeout);
      
      // Fast-forward animation step to finish
      setScanStep(3);
      
      // Artificially wait another 500ms to let the animation feel smooth
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setResults(response.results);
      setScanning(false);

      if (!user) {
        recordScan();
        setTimeout(() => {
          setAuthPurpose('signin');
          setShowAuthModal(true);
        }, 1500);
      }
    } catch (err) {
      stepIntervals.forEach(clearTimeout);
      setScanning(false);
      
      // Check if blocked by Cloudflare or standard network error
      if (err.blockDetection?.isBlocked) {
        setError({
          message: err.message || 'Scan failed because the website blocked our crawler.',
          blockDetection: err.blockDetection,
          aeoImpact: err.aeoImpact,
          recommendation: err.recommendation
        });
      } else {
        setError({
          message: err.message || 'An error occurred during scanning. Please try again.'
        });
      }
    }
  };

  // Reconstruct extracted markdown from analyzer results
  const renderReconstructedMarkdown = () => {
    if (!results) return '';

    const pages = getWorkspacePages(results);
    const tier = user ? user.subscription?.type : 'free';
    const pageCeiling = tier === 'visualize_enterprise' || tier === 'enterprise' ? 100 : (tier === 'visualize_pro' || tier === 'pro' ? 20 : 3);
    const pagesToShow = pages.slice(0, pageCeiling);
    let md = '';

    // Render Page 1 (scanned page)
    const p1 = pagesToShow[0];
    if (p1) {
      md += `[ GET 200 ] ${p1.url}\n`;
      md += `======================================================\n`;
      if (p1.isSpaTrap) {
        md += `[ ⚠️ Client-Side Render Detected ] ${p1.url}\n\n`;
        md += `Extraction Failed: 0 Bytes of Static Text.\n`;
        md += `> This route relies heavily on unrendered JavaScript. Budget-constrained AI crawlers (like GPTBot, ClaudeBot, and Google-Extended) will likely abandon this page before client-side script execution completes, leaving your content invisible to Answer Engines.\n\n`;
      } else {
        md += `# ${p1.title}\n`;
        if (p1.description) md += `> ${p1.description}\n\n`;
        
        if (p1.headings && p1.headings.length > 0) {
          p1.headings.forEach(h => {
            const level = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
            md += `${level} ${h.text}\n\n`;
          });
        } else {
          md += `*No structural headings detected. AI crawlers prefer semantic hierarchies to parse facts without computational friction.*\n\n`;
        }
        md += `## Technical Summary\n`;
        md += `- Factual Density Score: ${results.analyzers?.contentStructure?.score || 0}/100\n`;
        md += `- Word Count: ${p1.wordCount} words\n\n`;
      }
    }

    // Render Subpages dynamically
    if (pagesToShow.length > 1) {
      for (let i = 1; i < pagesToShow.length; i++) {
        const p = pagesToShow[i];
        md += `[ GET ${p.status || 200} ] ${p.url}\n`;
        md += `======================================================\n`;
        
        if (p.status !== undefined && p.status !== 200) {
          md += `[ ❌ Extraction Failed ] Inaccessible or Timeout\n\n`;
          md += `Extraction Failed: Page returned HTTP ${p.status} or timed out.\n`;
          if (p.status === 403) {
            md += `> AI agents and scrapers were blocked from accessing this URL (HTTP 403 Forbidden). Budget-constrained AI engines will ignore this page, hurting your Answer Engine visibility.\n\n`;
          } else if (p.status === 404) {
            md += `> This route returned HTTP 404 Not Found. Dead links waste search crawl budgets and block ingestion pipelines.\n\n`;
          } else {
            md += `> The page returned an HTTP error or timed out during crawling. This indicates server-side bottlenecks or anti-scraping checks blocking automatic extraction.\n\n`;
          }
        } else if (p.real) {
          md += `# ${p.title}\n`;
          if (p.description) md += `> ${p.description}\n\n`;
          if (p.headings && p.headings.length > 0) {
            p.headings.forEach(h => {
              const level = h.level === 'h1' ? '#' : h.level === 'h2' ? '##' : '###';
              md += `${level} ${h.text}\n\n`;
            });
          }
          md += `## Technical Summary\n`;
          md += `- Status: Real page crawled dynamically\n`;
          md += `- Word Count: ${p.wordCount} words\n\n`;
        } else {
          // Fallback padded pages
          md += `# ${p.title || 'Fallback Page'}\n`;
          if (p.description) md += `> ${p.description}\n\n`;
          md += `## Technical Summary\n`;
          md += `- Status: Simulated fallback route (not found or uncrawled)\n`;
          md += `- Word Count: ${p.wordCount || 300} words\n\n`;
        }
      }
    }

    // Render Actual /ai-context.md Content
    if (results.aiContextContent) {
      md += `[ GET 200 ] /ai-context.md\n`;
      md += `======================================================\n`;
      md += `${results.aiContextContent}\n\n`;
    } else {
      md += `[ GET 404 ] /ai-context.md\n`;
      md += `======================================================\n`;
      md += `* File is missing. Creating an "ai-context.md" file is highly recommended for AEO mapping.\n\n`;
    }

    // Render Actual /llms.txt Content
    if (results.llmsContent) {
      md += `[ GET 200 ] /llms.txt\n`;
      md += `======================================================\n`;
      md += `${results.llmsContent}\n\n`;
    }

    // Render Locked Pages indicator based on real links count
    const detected = results.detectedLinks || [];
    // Filter out scanned subpages to see which ones are locked (not shown in current ceiling slice)
    const shownUrls = pagesToShow.map(p => {
      try {
        const cleanObj = new URL(p.url);
        cleanObj.hash = '';
        cleanObj.search = '';
        let clean = cleanObj.href;
        if (clean.endsWith('/')) clean = clean.slice(0, -1);
        return clean;
      } catch(e) {
        return p.url;
      }
    });

    const lockedLinks = detected.filter(link => !shownUrls.includes(link));

    if (lockedLinks.length > 0) {
      md += `[ 🔒 Locked - Pro Upgrade Required ] Remaining website pages ignored\n`;
      md += `======================================================\n`;
      lockedLinks.slice(0, 5).forEach(link => {
        try {
          const path = new URL(link).pathname;
          md += `* [🔒 Locked] ${path}\n`;
        } catch(e) {
          md += `* [🔒 Locked] ${link}\n`;
        }
      });
      if (lockedLinks.length > 5) {
        md += `* ... and ${lockedLinks.length - 5} other unique routes.\n`;
      }
      md += `\n* AI Visualize free tier is capped at the first 3 pages and AI directories.\n`;
      md += `* Upgrade to a Pro or Enterprise subscription to crawl all ${detected.length + 1} pages and run full-site deep vector scans.`;
    }

    return md;
  };

  // Extract Edge diagnostics status
  const getEdgeDiagnostics = () => {
    if (!results) return { cdn: 'PENDING', robots: 'PENDING', llms: 'PENDING' };

    const tf = results.analyzers.technicalFoundation?.findings || {};
    const robots = results.analyzers.robotsTxt?.findings || {};
    const markdown = results.analyzers.markdownFiles?.findings || {};

    // 1. CDN/WAF
    let cdnStatus = 'PASS';
    if (tf.blockDetection?.isBlocked) {
      cdnStatus = 'FAIL';
    }

    // 2. X-Robots-Tag / Meta Robots
    let xRobotsStatus = 'NONE';
    const metaRobots = tf.crawlability?.details?.metaRobots || '';
    if (metaRobots.toLowerCase().includes('noindex')) {
      xRobotsStatus = 'BLOCKED';
    } else if (metaRobots) {
      xRobotsStatus = 'DETECTED';
    }

    // 3. /llms.txt
    let llmsStatus = 'FALSE';
    const files = markdown.files || [];
    const hasLlms = files.some(f => f.path.includes('llms.txt') && f.status === 'found');
    const hasAiContext = files.some(f => f.path.includes('ai-context.md') && f.status === 'found');
    if (hasLlms || hasAiContext) {
      llmsStatus = 'TRUE';
    }

    return {
      cdn: cdnStatus,
      robots: xRobotsStatus,
      llms: llmsStatus
    };
  };

  const edge = getEdgeDiagnostics();
  const tier = user ? user.subscription?.type : 'free';
  const pageCeiling = tier === 'visualize_enterprise' || tier === 'enterprise' ? 100 : (tier === 'visualize_pro' || tier === 'pro' ? 20 : 3);
  
  const totalDetectedLinks = results?.detectedLinks?.length || 0;
  const pagesAudited = Math.min(pageCeiling, totalDetectedLinks + 1);
  const remainingPagesCount = Math.max(0, totalDetectedLinks + 1 - pagesAudited);

  return (
    <div className="min-h-screen bg-dark-950 text-white flex flex-col font-sans">
      {/* Universal Sticky Top Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-dark-950/80 border-b border-dark-800 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-lg font-extrabold tracking-wider bg-gradient-to-r from-primary-400 to-sky-600 bg-clip-text text-transparent">
              Thatworkx AEO Hub
            </span>
            
            {/* Product Switcher Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 bg-dark-900 border border-dark-700 px-3 py-1.5 rounded-lg text-xs font-semibold hover:border-primary-500 hover:text-white transition-all">
                <span className="text-primary-400">👁️</span> AI Visualize
              </button>
              <div className="absolute left-0 mt-2 w-48 bg-dark-900 border border-dark-800 rounded-lg shadow-xl py-1 hidden group-hover:block z-50">
                <button
                  onClick={() => navigate('/')}
                  className="w-full text-left px-4 py-2 text-xs font-bold text-white bg-dark-800 flex items-center gap-2"
                >
                  <Eye size={12} className="text-primary-500" />
                  AI Visualize (Scanner)
                </button>
                <button
                  onClick={handleUpsellClick}
                  className="w-full text-left px-4 py-2 text-xs text-dark-300 hover:bg-dark-800 hover:text-white flex items-center gap-2 transition-colors"
                >
                  <Sparkles size={12} className="text-amber-500" />
                  AIOptimize (Dashboard)
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {user ? (
              <UserMenu user={user} onLogout={onLogout} />
            ) : (
              <button 
                onClick={() => { setAuthPurpose('signin'); setShowAuthModal(true); }}
                className="bg-dark-900 hover:bg-dark-800 border border-dark-700 hover:border-dark-600 text-dark-100 hover:text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-all"
              >
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 w-full flex flex-col justify-center">
        
        {/* Hero Section */}
        {!results && !scanning && (
          <div className="text-center mb-12">
            <h1 className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight mb-4 leading-tight">
              See What AI-Bots See in Your Data
            </h1>
            <p className="text-lg text-dark-300 max-w-2xl mx-auto">
              Scan any URL to inspect how search agents (like ChatGPT, Claude, and Gemini) extract and render your site content. Identify indexability roadblocks instantly.
            </p>
          </div>
        )}

        {/* URL Input Form */}
        {!scanning && (
          <div className="max-w-3xl mx-auto w-full mb-12">
            <form onSubmit={initiateScan} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Search size={18} className="text-dark-500" />
                </div>
                <input
                  type="text"
                  placeholder="https://example.com/blog-post"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3.5 bg-dark-900/60 backdrop-blur border border-dark-700 rounded-xl text-white placeholder-dark-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500 transition-all font-mono shadow-inner"
                />
              </div>
              <button
                type="submit"
                className="bg-primary-500 hover:bg-primary-600 active:scale-95 text-white font-bold px-8 py-3.5 rounded-xl transition-all shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Zap size={16} />
                Initiate Scan
              </button>
            </form>
            
            {/* Rate limiting info */}
            {!user && (
              <div className="text-center mt-3 text-xs text-dark-400">
                Anonymous Allowance: <span className="font-semibold text-primary-400">{remainingScans}/5</span> scans remaining today.
              </div>
            )}
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="max-w-3xl mx-auto w-full mb-8">
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 flex gap-4 text-left">
              <AlertTriangle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="font-bold text-white text-sm mb-1">Scan Failed</h3>
                <p className="text-xs text-dark-300 leading-relaxed">
                  {typeof error === 'object' ? error.message : error}
                </p>
                {typeof error === 'object' && error.blockDetection && (
                  <div className="mt-4 pt-4 border-t border-red-500/10">
                    <p className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2">Block Details</p>
                    <div className="grid grid-cols-2 gap-4 text-[11px] mb-3">
                      <div>
                        <span className="text-dark-400 block">Status Code:</span>
                        <span className="text-white font-mono">{error.blockDetection.evidence?.httpStatusCode || 'Blocked'}</span>
                      </div>
                      <div>
                        <span className="text-dark-400 block">Type:</span>
                        <span className="text-white font-mono">{error.blockDetection.blockingType}</span>
                      </div>
                    </div>
                    <p className="text-xs font-semibold text-white mb-1">Recommendation:</p>
                    <pre className="bg-dark-900 p-3 rounded border border-dark-700 text-xs text-dark-100 overflow-x-auto font-mono whitespace-pre-wrap">
                      {error.recommendation}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Waterfall Crawl Animation */}
        {scanning && (
          <div className="max-w-3xl mx-auto w-full">
            <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 font-mono text-xs leading-relaxed text-left shadow-2xl relative overflow-hidden">
              {/* Pulse scanline effect */}
              <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary-500 to-transparent animate-pulse-slow"></div>

              <div className="flex items-center gap-3 border-b border-dark-800 pb-4 mb-4">
                <Loader2 size={16} className="text-primary-500 animate-spin" />
                <span className="font-bold text-white uppercase tracking-wider text-[10px]">CRAWLER CONSOLE</span>
              </div>

              <div className="space-y-3 min-h-[180px]">
                {scanStep >= 0 && (
                  <div className="flex items-center justify-between text-dark-200">
                    <div className="flex items-center gap-2">
                      <span className="text-primary-500">▶</span>
                      <span>Initiating HTTP socket request to target...</span>
                    </div>
                    <span className="text-green-500 font-semibold">[OK]</span>
                  </div>
                )}

                {scanStep >= 1 && (
                  <div className="flex items-center justify-between text-dark-200 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <span className="text-primary-500">▶</span>
                      <span>Fetching /robots.txt directives...</span>
                    </div>
                    {scanStep > 1 ? (
                      <span className="text-green-500 font-semibold">[CRAWLED]</span>
                    ) : (
                      <Loader2 size={12} className="text-primary-400 animate-spin" />
                    )}
                  </div>
                )}

                {scanStep >= 2 && (
                  <div className="space-y-1.5 animate-fade-in">
                    <div className="flex items-center gap-2 text-dark-200">
                      <span className="text-primary-500">▶</span>
                      <span>Mapping route architecture...</span>
                    </div>
                    <div className="pl-6 space-y-1 font-mono text-dark-400">
                      <div className="flex items-center gap-2 text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span>[GET] Page 1 of {pageCeiling}: Probing primary path...</span>
                      </div>
                      {pageCeiling > 1 && (
                        <div className="flex items-center gap-2 text-green-400">
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                          <span>[GET] Page 2 of {pageCeiling}: Resolving secondary route...</span>
                        </div>
                      )}
                      {pageCeiling > 2 && (
                        <div className="flex items-center gap-2 text-green-400">
                          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                          <span>[GET] Page 3 of {pageCeiling}: Resolving tertiary route...</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span>[GET] /robots.txt (Extracting user-agent list)</span>
                      </div>
                      <div className="flex items-center gap-2 text-green-400">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                        <span>[GET] /llms.txt (Probing AI-shortcut directories)</span>
                      </div>
                      {pageCeiling < 100 && (
                        <div className="flex items-center gap-2 text-dark-500">
                          <span className="w-2 h-2 rounded-full bg-yellow-600 animate-pulse"></span>
                          <span>[🔒 Locked - {user ? 'Upgrade to Pro/Enterprise' : 'Register/Upgrade'}] remaining website pages ignored</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {scanStep >= 3 && (
                  <div className="flex items-center justify-between text-dark-200 animate-fade-in">
                    <div className="flex items-center gap-2">
                      <span className="text-primary-500">▶</span>
                      <span>Injecting parse payloads...</span>
                    </div>
                    <span className="text-green-500 font-semibold">[SUCCESS]</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Diagnostic Workspace (Results) */}
        {results && !scanning && (
          <div className="w-full flex flex-col gap-8 animate-fade-in">
            {/* Sleek Overlay Card for Anonymous User Lockout */}
            {!user && remainingScans <= 0 && (
              <div className="bg-gradient-to-r from-red-950/20 via-primary-950/20 to-red-950/20 border border-primary-500/30 rounded-2xl p-8 text-center shadow-glow-lg">
                <h3 className="text-xl font-bold text-white mb-2">
                  🔒 Public Scan Limit Reached
                </h3>
                <p className="text-sm text-dark-300 mb-6 max-w-xl mx-auto">
                  Want to analyze up to 3 pages for hidden architectural errors and unlock free single-page optimization auditing? Register your free account now.
                </p>
                <button
                  onClick={() => { setAuthPurpose('signin'); setShowAuthModal(true); }}
                  className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm px-8 py-3.5 rounded-xl transition-all shadow-glow"
                >
                  Register Free Account
                </button>
              </div>
            )}

            {/* Scanned URL header details */}
            <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left shadow-lg">
              <div>
                <span className="text-[10px] font-bold text-primary-400 uppercase tracking-widest block mb-1">SCAN COMPLETE</span>
                <h2 className="text-xl font-bold text-white truncate max-w-xl">{results.url}</h2>
                <div className="flex gap-4 mt-2 text-xs text-dark-400 font-mono">
                  <span>Score: <span className="font-semibold text-white">{results.overallScore}/100</span></span>
                  <span>Grade: <span className="font-semibold text-white">{results.overallGrade}</span></span>
                  <span>Time: <span className="font-semibold text-white">{(results.processingTime / 1000).toFixed(2)}s</span></span>
                </div>
              </div>
              <button 
                onClick={() => { setUrl(''); setResults(null); }}
                className="self-start md:self-auto bg-dark-800 hover:bg-dark-750 text-xs font-semibold px-4 py-2.5 rounded-lg border border-dark-700 hover:border-dark-600 transition-all flex items-center gap-2 whitespace-nowrap"
              >
                <RefreshCw size={12} />
                Scan Another URL
              </button>
            </div>

            {/* Workspace Tabs */}
            <div className="border-b border-dark-800 flex gap-2">
              <button
                onClick={() => setActiveTab('extracted')}
                className={`pb-3 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${activeTab === 'extracted' ? 'border-primary-500 text-white' : 'border-transparent text-dark-400 hover:text-dark-200'}`}
              >
                <FileText size={16} />
                Extracted Markdown
              </button>
              <button
                onClick={() => setActiveTab('edge')}
                className={`pb-3 px-4 font-bold text-sm border-b-2 transition-all flex items-center gap-2 ${activeTab === 'edge' ? 'border-primary-500 text-white' : 'border-transparent text-dark-400 hover:text-dark-200'}`}
              >
                <Globe size={16} />
                Edge Diagnostics
              </button>
            </div>

            {/* Tab 1: Extracted Markdown */}
            {activeTab === 'extracted' && (
              <div className="text-left bg-dark-900 border border-dark-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="bg-dark-950 px-6 py-3 border-b border-dark-800 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-dark-400 uppercase tracking-widest font-mono">RENDERED AI BOT MARKDOWN</span>
                  <div className="flex gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-green-500/80"></span>
                  </div>
                </div>
                <div className="p-6 overflow-x-auto max-h-[450px] scrollbar-thin">
                  <pre className="font-mono text-xs leading-relaxed text-dark-200 whitespace-pre-wrap select-all">
                    {renderReconstructedMarkdown()}
                  </pre>
                </div>

                {remainingPagesCount > 0 && (
                  <div className="border-t border-dark-800 bg-dark-950/50 p-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-yellow-500 text-xs font-bold uppercase tracking-wider mb-1">
                          <Lock size={12} />
                          Locked Pages ({remainingPagesCount} Remaining)
                        </div>
                        <h4 className="text-sm font-bold text-white mb-1">
                          Showing {pagesAudited} of {totalDetectedLinks + 1} pages. Upgrade to view full crawl outputs.
                        </h4>
                        <p className="text-xs text-dark-400 max-w-xl">
                          {tier === 'free' 
                            ? `Free tier is capped at 3 pages. Upgrade to Visualizer Pro to unlock up to 20 pages on ${results.url}.` 
                            : `Visualize Pro is capped at 20 pages. Upgrade to Visualize Enterprise to unlock up to 100 pages.`}
                        </p>
                      </div>
                      <button
                        onClick={() => setShowPricingModal(true)}
                        className="bg-primary-500 hover:bg-primary-600 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-all"
                      >
                        Upgrade Subscription
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Edge Diagnostics (Bento Grid) */}
            {activeTab === 'edge' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                {/* CDN Status */}
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[180px]">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
                      <ShieldCheck className="text-primary-400" size={20} />
                    </div>
                    <h3 className="font-bold text-white text-sm mb-1">CDN/WAF Firewall Status</h3>
                    <p className="text-xs text-dark-400 leading-relaxed">
                      Checks if CDN rules or firewall challenge pages block automated user-agents.
                    </p>
                  </div>
                  <div className="mt-4">
                    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded border ${edge.cdn === 'PASS' ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-red-400 bg-red-500/10 border-red-500/20'}`}>
                      {edge.cdn === 'PASS' ? '✅ PASS' : '❌ FAIL'}
                    </span>
                  </div>
                </div>

                {/* X-Robots-Tag */}
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[180px]">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
                      <Lock className="text-primary-400" size={20} />
                    </div>
                    <h3 className="font-bold text-white text-sm mb-1">X-Robots-Tag / Meta</h3>
                    <p className="text-xs text-dark-400 leading-relaxed">
                      Scans HTTP response headers and head meta tags for indexing constraints.
                    </p>
                  </div>
                  <div className="mt-4">
                    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded border ${edge.robots === 'BLOCKED' ? 'text-red-400 bg-red-500/10 border-red-500/20' : edge.robots === 'NONE' ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20'}`}>
                      {edge.robots === 'BLOCKED' ? '⚠️ BLOCKED' : edge.robots === 'NONE' ? '✅ PASS (Indexable)' : 'ℹ️ DETECTED'}
                    </span>
                  </div>
                </div>

                {/* llms.txt */}
                <div className="bg-dark-900 border border-dark-800 rounded-2xl p-6 shadow-md flex flex-col justify-between min-h-[180px]">
                  <div>
                    <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/20 flex items-center justify-center mb-4">
                      <Code className="text-primary-400" size={20} />
                    </div>
                    <h3 className="font-bold text-white text-sm mb-1">llms.txt / ai-context</h3>
                    <p className="text-xs text-dark-400 leading-relaxed">
                      Detects target machine-readable text directories in your domain root.
                    </p>
                  </div>
                  <div className="mt-4">
                    <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded border ${edge.llms === 'TRUE' ? 'text-green-400 bg-green-500/10 border-green-500/20' : 'text-dark-400 bg-dark-800 border-dark-700'}`}>
                      {edge.llms === 'TRUE' ? '✓ TRUE (Detected)' : '✗ FALSE'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Inter-App CTA Upsell Bridge */}
            <div className="bg-dark-900 border border-primary-500/30 rounded-2xl p-8 text-left shadow-glow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6 transition-all duration-300">
              <div className="flex-1">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold text-yellow-500 tracking-wider uppercase bg-yellow-500/10 border border-yellow-500/20 px-2.5 py-1 rounded-full mb-3 shadow-sm">
                  <Sparkles size={10} />
                  Unlock Full AEO Audit Suite
                </span>
                <h3 className="text-xl font-bold text-white mb-2">
                  Ready to audit your entire website's search readiness?
                </h3>
                <p className="text-xs text-dark-300 leading-relaxed max-w-xl">
                  AI Visualize shows how AI search crawlers index and structure your pages. Upgrade to **AIOptimize** to perform full prescriptive site-level E-E-A-T scoring, analyze natural language search query intent matches, and download professional PDF reports.
                </p>
              </div>
              <button
                onClick={handleUpsellClick}
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-extrabold text-sm px-6 py-3.5 rounded-xl transition-all shadow-glow hover:shadow-glow-lg whitespace-nowrap self-stretch md:self-auto text-center"
              >
                👉 Launch AIOptimize Suite
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Version Footer */}
      <VersionFooter />

      {/* Centered Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Pricing Modal */}
      <PricingModal
        isOpen={showPricingModal}
        onClose={() => setShowPricingModal(false)}
        initialTab="subscription"
        user={user}
      />
    </div>
  );
};

export default AIVisualize;
