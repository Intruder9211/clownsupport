'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AppProvider, useApp } from '@/context/AppContext';

function NavigationHeader() {
  const pathname = usePathname();
  const { user, points, logout, resetState } = useApp();
  const [isOpen, setIsOpen] = React.useState(false);

  const isActive = (path: string) => pathname === path;

  const handleLinkClick = () => {
    setIsOpen(false);
  };

  return (
    <header className="header glass-panel">
      <div className="header-container">
        <Link href="/" className="logo-area" onClick={handleLinkClick}>
          <span className="logo-heart">🌍</span>
          <span className="logo-text">CLOWNSUPPORT</span>
        </Link>

        {/* Desktop Nav Links (Clean, minimalist list) */}
        <nav className="nav-links desktop-only">
          <Link href="/" className={`nav-link ${isActive('/') ? 'active' : ''}`}>
            Home
          </Link>
          <Link href="/explore" className={`nav-link ${isActive('/explore') ? 'active' : ''}`}>
            Explore Causes
          </Link>
          <Link href="/rewards" className={`nav-link ${isActive('/rewards') ? 'active' : ''}`}>
            Rewards & Badges
          </Link>
        </nav>

        {/* Desktop Header Actions */}
        <div className="header-actions desktop-only">
          {user ? (
            <>
              <div className="points-badge" title="Your Impact Points">
                <span className="badge-star">✨</span>
                <span className="badge-value">{points.toLocaleString()} pts</span>
              </div>
              <Link href="/dashboard" className="btn-dashboard-cta">
                Go to Dashboard
              </Link>
              <div className="avatar-header" title={`Logged in as ${user.name}`}>
                {user.name.split(' ').map((n) => n[0]).join('').toUpperCase()}
              </div>
              <button onClick={logout} className="btn-logout-header" title="Sign Out">
                🚪
              </button>
            </>
          ) : (
            <>
              <Link href="/auth?tab=login" className="btn-signin-header">
                Sign In
              </Link>
              <Link href="/auth?tab=register" className="btn-signup-header">
                Create Account
              </Link>
            </>
          )}
          <button onClick={resetState} className="btn-reset" title="Reset Sandbox Data">
            🔄 Reset
          </button>
        </div>

        {/* Mobile Header Elements */}
        <div className="mobile-actions">
          {user && (
            <div className="points-badge" title="Your Impact Points">
              <span className="badge-star">✨</span>
              <span className="badge-value">{(user.impactScore).toLocaleString()}</span>
            </div>
          )}
          <button 
            className={`hamburger-btn ${isOpen ? 'open' : ''}`} 
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
          >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      <div className={`mobile-drawer glass-panel ${isOpen ? 'open' : ''}`}>
        <nav className="mobile-nav-links">
          <Link href="/" className={`mobile-nav-link ${isActive('/') ? 'active' : ''}`} onClick={handleLinkClick}>
            Home
          </Link>
          <Link href="/explore" className={`mobile-nav-link ${isActive('/explore') ? 'active' : ''}`} onClick={handleLinkClick}>
            Explore Causes
          </Link>
          <Link href="/rewards" className={`mobile-nav-link ${isActive('/rewards') ? 'active' : ''}`} onClick={handleLinkClick}>
            Rewards & Badges
          </Link>
          
          <div className="drawer-actions-container">
            {user ? (
              <div className="mobile-user-box">
                <div className="mobile-user-info">
                  <div className="avatar-header">
                    {user.name.split(' ').map((n) => n[0]).join('').toUpperCase()}
                  </div>
                  <div>
                    <h4>{user.name}</h4>
                    <p>{user.email}</p>
                  </div>
                </div>
                <Link href="/dashboard" className="btn-dashboard-cta mobile-cta" onClick={handleLinkClick}>
                  Go to Dashboard
                </Link>
                <button onClick={() => { logout(); handleLinkClick(); }} className="btn-reset drawer-reset logout-btn-mob">
                  Logout
                </button>
              </div>
            ) : (
              <div className="mobile-auth-buttons">
                <Link href="/auth?tab=login" className="btn-signin-header mob-btn" onClick={handleLinkClick}>
                  Sign In
                </Link>
                <Link href="/auth?tab=register" className="btn-signup-header mob-btn" onClick={handleLinkClick}>
                  Create Account
                </Link>
              </div>
            )}
            
            <div className="drawer-actions">
              <button onClick={() => { resetState(); handleLinkClick(); }} className="btn-reset drawer-reset">
                🔄 Reset Sandbox Data
              </button>
            </div>
          </div>
        </nav>
      </div>

      <style jsx>{`
        .header {
          position: sticky;
          top: 0;
          z-index: 100;
          border-bottom: 1px solid rgba(16, 185, 129, 0.08);
          padding: 1rem 2rem;
          margin-bottom: 2.5rem;
          background: rgba(255, 255, 255, 0.75) !important;
          backdrop-filter: blur(20px);
          -webkit-backdrop-filter: blur(20px);
          box-shadow: 0 4px 30px rgba(6, 78, 59, 0.02);
        }
        .header-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          width: 100%;
        }
        .logo-area {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          font-family: var(--font-heading);
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--color-primary);
          transition: transform var(--transition-fast);
          z-index: 102;
        }
        .logo-area:hover {
          transform: scale(1.02);
        }
        .logo-heart {
          font-size: 1.6rem;
          animation: pulse 2.2s infinite ease-in-out;
        }
        .logo-text {
          background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-medium) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.02em;
        }
        .nav-links {
          display: flex;
          gap: 2.5rem;
          background: rgba(244, 252, 248, 0.85);
          padding: 0.3rem 1.2rem;
          border-radius: var(--border-radius-full);
          border: 1px solid rgba(16, 185, 129, 0.08);
          box-shadow: inset 0 2px 4px rgba(6, 78, 59, 0.01);
        }
        .nav-link {
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 0.95rem;
          padding: 0.55rem 1.15rem;
          border-radius: var(--border-radius-full);
          color: var(--text-secondary);
          transition: all var(--transition-normal);
        }
        .nav-link:hover {
          color: var(--color-primary-medium);
          background: rgba(16, 185, 129, 0.04);
          transform: translateY(-1px);
        }
        .nav-link.active {
          background-color: var(--color-primary-medium);
          color: #ffffff;
          box-shadow: 0 4px 14px rgba(15, 118, 110, 0.22);
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .points-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          background: linear-gradient(135deg, var(--color-accent-light) 0%, #fef08a 100%);
          border: 1px solid #fde047;
          color: #854d0e;
          padding: 0.55rem 1rem;
          border-radius: var(--border-radius-full);
          font-weight: 750;
          font-family: var(--font-heading);
          box-shadow: var(--shadow-sm);
          transition: transform var(--transition-fast), box-shadow var(--transition-fast);
        }
        .points-badge:hover {
          transform: translateY(-2px) scale(1.02);
          box-shadow: var(--shadow-md);
        }
        .badge-star {
          font-size: 1.1rem;
          animation: spinStar 4s infinite linear;
        }
        
        /* Premium Gradient "Go to Dashboard" CTA Button */
        .btn-dashboard-cta {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 0.95rem;
          background: linear-gradient(135deg, var(--color-primary-light) 0%, var(--color-primary-medium) 50%, var(--color-primary) 100%);
          color: #ffffff;
          padding: 0.65rem 1.5rem;
          border-radius: var(--border-radius-full);
          border: none;
          cursor: pointer;
          transition: all var(--transition-normal);
          box-shadow: 0 4px 15px rgba(16, 185, 129, 0.25), 0 0 10px rgba(16, 185, 129, 0.15);
          position: relative;
          overflow: hidden;
          text-align: center;
        }
        .btn-dashboard-cta:hover {
          transform: translateY(-2.5px);
          box-shadow: 0 8px 24px rgba(16, 185, 129, 0.4), 0 0 20px rgba(16, 185, 129, 0.3);
        }
        .btn-dashboard-cta:active {
          transform: translateY(-1px);
        }

        /* Profile Avatar Header */
        .avatar-header {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          font-weight: 700;
          font-family: var(--font-heading);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: var(--shadow-sm);
          border: 2px solid white;
          font-size: 0.9rem;
        }

        /* Standard buttons */
        .btn-signin-header {
          font-family: var(--font-heading);
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-secondary);
          padding: 0.6rem 1.2rem;
          border-radius: var(--border-radius-full);
          transition: all var(--transition-fast);
        }
        .btn-signin-header:hover {
          color: var(--color-primary);
          background: rgba(16, 185, 129, 0.05);
        }

        .btn-signup-header {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 0.9rem;
          color: #ffffff;
          background: var(--color-primary);
          padding: 0.6rem 1.3rem;
          border-radius: var(--border-radius-full);
          transition: all var(--transition-fast);
          box-shadow: var(--shadow-sm);
        }
        .btn-signup-header:hover {
          background: var(--color-primary-medium);
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
        }

        .btn-logout-header {
          background: none;
          border: none;
          font-size: 1.25rem;
          cursor: pointer;
          padding: 0.2rem;
          transition: transform 0.2s ease;
        }
        .btn-logout-header:hover {
          transform: scale(1.15);
        }

        .btn-reset {
          background: rgba(255, 255, 255, 0.6);
          border: 1px solid rgba(100, 116, 139, 0.25);
          color: var(--text-secondary);
          padding: 0.5rem 1rem;
          border-radius: var(--border-radius-full);
          font-size: 0.85rem;
          cursor: pointer;
          font-weight: 500;
          font-family: var(--font-body);
          display: flex;
          align-items: center;
          gap: 0.3rem;
          transition: all var(--transition-normal);
        }
        .btn-reset:hover {
          background-color: var(--bg-tertiary);
          color: var(--color-primary);
          border-color: var(--color-primary-light);
          transform: translateY(-1px);
        }

        /* Mobile actions style */
        .mobile-actions {
          display: none;
          align-items: center;
          gap: 0.75rem;
          z-index: 102;
        }
        
        .hamburger-btn {
          display: flex;
          flex-direction: column;
          justify-content: space-around;
          width: 28px;
          height: 20px;
          background: transparent;
          border: none;
          cursor: pointer;
          padding: 0;
          z-index: 102;
        }
        .hamburger-btn .bar {
          width: 28px;
          height: 3px;
          background-color: var(--color-primary);
          border-radius: 10px;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
          transform-origin: 1px;
        }
        
        .hamburger-btn.open .bar:nth-child(1) {
          transform: rotate(45deg) translate(2px, 2px);
        }
        .hamburger-btn.open .bar:nth-child(2) {
          opacity: 0;
          transform: scale(0);
        }
        .hamburger-btn.open .bar:nth-child(3) {
          transform: rotate(-45deg) translate(1px, -3px);
        }

        /* Mobile Drawer Overlay */
        .mobile-drawer {
          position: absolute;
          top: 100%;
          left: 0;
          width: 100%;
          background: rgba(255, 255, 255, 0.96) !important;
          backdrop-filter: blur(25px);
          -webkit-backdrop-filter: blur(25px);
          border-bottom: 1px solid rgba(16, 185, 129, 0.10);
          padding: 2rem;
          transform: translateY(-20px);
          opacity: 0;
          visibility: hidden;
          transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease, visibility 0.3s;
          z-index: 99;
          box-shadow: 0 15px 30px rgba(6, 78, 59, 0.05);
        }
        .mobile-drawer.open {
          transform: translateY(0);
          opacity: 1;
          visibility: visible;
        }
        .mobile-nav-links {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }
        .mobile-nav-link {
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.35rem;
          padding: 0.75rem 1.25rem;
          border-radius: var(--border-radius-sm);
          color: var(--text-secondary);
          transition: all var(--transition-normal);
          border-left: 3px solid transparent;
        }
        .mobile-nav-link:hover, .mobile-nav-link.active {
          color: var(--color-primary);
          background: rgba(16, 185, 129, 0.05);
          border-left-color: var(--color-primary-light);
          padding-left: 1.75rem;
        }
        
        .drawer-actions-container {
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(100, 116, 139, 0.1);
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }
        
        .mobile-user-box {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: rgba(16, 185, 129, 0.04);
          padding: 1.25rem;
          border-radius: var(--border-radius-md);
          border: 1px solid rgba(16, 185, 129, 0.08);
        }
        .mobile-user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .mobile-user-info h4 {
          font-family: var(--font-heading);
          color: var(--color-primary);
          font-size: 1.05rem;
          font-weight: 700;
        }
        .mobile-user-info p {
          font-size: 0.8rem;
          color: var(--text-muted);
        }
        .mobile-cta {
          width: 100%;
          padding: 0.8rem;
          font-size: 1rem;
        }
        
        .mobile-auth-buttons {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .mob-btn {
          width: 100%;
          text-align: center;
          padding: 0.8rem;
          font-size: 1rem;
        }

        .drawer-actions {
          margin-top: 0.5rem;
        }
        .drawer-reset {
          width: 100%;
          justify-content: center;
          padding: 0.8rem;
          font-size: 1rem;
        }
        .logout-btn-mob {
          background: rgba(239, 68, 68, 0.08);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.2);
        }
        .logout-btn-mob:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
        @keyframes spinStar {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* TABLET MENU BREAKPOINT (768px as requested by user) */
        @media (max-width: 768px) {
          .header {
            padding: 1rem 1.5rem;
            margin-bottom: 1.5rem;
          }
          .desktop-only {
            display: none !important;
          }
          .mobile-actions {
            display: flex;
          }
        }
      `}</style>
    </header>
  );
}

function NavigationFooter() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Col 1: Brand Info & Certifications */}
        <div className="footer-info">
          <div className="footer-logo">
            <span className="logo-heart">💚</span>
            <span className="footer-logo-text">ClownSupport</span>
          </div>
          <p className="footer-desc">
            Connecting generous hearts with direct verified impacts worldwide. Tracing every aid stream securely.
          </p>
          <div className="footer-certs">
            <span className="cert-tag" title="Verified Charitable Status">🛡️ 501(c)(3) Compliant</span>
            <span className="cert-tag" title="100% Secure Payments">🔒 SSL Secured</span>
          </div>
        </div>

        {/* Col 2: Navigation Links */}
        <div className="footer-links-col">
          <h4>Explore Platform</h4>
          <div className="links-grid">
            <Link href="/">Home Page</Link>
            <Link href="/explore">Active Causes</Link>
            <Link href="/rewards">Rewards & Badges</Link>
            <Link href="/dashboard">User Dashboard</Link>
            <Link href="/auth">Auth Service</Link>
            <Link href="/#events">Upcoming Events</Link>
            <Link href="/#faq">Common FAQs</Link>
          </div>
        </div>

        {/* Col 3: Contact coordinates */}
        <div className="footer-contact-col">
          <h4>Contact & Support</h4>
          <p>📧 support@clownsupport.org</p>
          <p>📞 +1 (800) 555-CARE</p>
          <p>📍 742 Care Boulevard, Suite 100, New York, NY 10001</p>
        </div>

        {/* Col 4: Social Connections */}
        <div className="footer-social-col">
          <h4>Join the Community</h4>
          <p className="social-desc">Receive real-time impact alerts and updates from the field.</p>
          <div className="social-icons">
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="social-icon" title="Twitter / X">𝕏</a>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="social-icon" title="GitHub">🐙</a>
            <a href="https://discord.com" target="_blank" rel="noreferrer" className="social-icon" title="Discord">💬</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="social-icon" title="LinkedIn">💼</a>
          </div>
        </div>

        {/* Bottom copyright & policies row */}
        <div className="footer-copy">
          <div className="footer-copy-text">
            &copy; {new Date().getFullYear()} ClownSupport NGO. All rights reserved. Made with 💚.
          </div>
          <div className="footer-policies">
            <a href="#privacy">Privacy Policy</a>
            <span className="policy-divider">•</span>
            <a href="#terms">Terms of Service</a>
            <span className="policy-divider">•</span>
            <a href="#cookies">Cookie Settings</a>
          </div>
        </div>
      </div>
      <style jsx>{`
        .footer {
          margin-top: 6rem;
          background: linear-gradient(135deg, var(--color-primary) 0%, #02231b 100%);
          color: #ffffff;
          padding: 5rem 2rem 3rem 2rem;
          position: relative;
          overflow: hidden;
        }
        .footer::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; height: 4px;
          background: linear-gradient(90deg, var(--color-primary-light), var(--color-primary-medium), var(--color-accent));
        }
        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr 1fr;
          gap: 3rem;
          position: relative;
          z-index: 1;
        }
        .footer-info {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-heading);
          font-size: 1.6rem;
          font-weight: 800;
        }
        .footer-logo-text {
          background: linear-gradient(135deg, #ffffff 0%, var(--color-primary-bg) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .logo-heart {
          font-size: 1.6rem;
          animation: floatPulse 3s infinite ease-in-out;
        }
        .footer-desc {
          color: rgba(209, 250, 229, 0.7);
          font-size: 0.95rem;
          line-height: 1.6;
        }
        .footer-certs {
          display: flex;
          gap: 0.75rem;
          margin-top: 0.5rem;
          flex-wrap: wrap;
        }
        .cert-tag {
          font-size: 0.75rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: rgba(209, 250, 229, 0.9);
          padding: 0.25rem 0.65rem;
          border-radius: var(--border-radius-full);
          font-weight: 600;
        }
        .footer-links-col h4, .footer-contact-col h4, .footer-social-col h4 {
          font-family: var(--font-heading);
          color: #ffffff;
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          position: relative;
        }
        .footer-links-col h4::after, .footer-contact-col h4::after, .footer-social-col h4::after {
          content: '';
          position: absolute;
          bottom: -6px; left: 0; width: 30px; height: 2px;
          background: var(--color-primary-light);
        }
        .links-grid {
          display: flex;
          flex-direction: column;
          gap: 0.65rem;
        }
        .links-grid a {
          color: rgba(209, 250, 229, 0.75);
          font-size: 0.95rem;
          transition: all var(--transition-fast);
        }
        .links-grid a:hover {
          color: #ffffff;
          transform: translateX(4px);
        }
        .footer-contact-col p {
          color: rgba(209, 250, 229, 0.75);
          font-size: 0.95rem;
          line-height: 1.6;
          margin-bottom: 0.75rem;
        }
        .social-desc {
          color: rgba(209, 250, 229, 0.7);
          font-size: 0.9rem;
          margin-bottom: 1.25rem;
          line-height: 1.5;
        }
        .social-icons {
          display: flex;
          gap: 0.75rem;
        }
        .social-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: rgba(209, 250, 229, 0.9);
          transition: all var(--transition-normal);
          font-family: var(--font-heading);
          font-weight: 700;
          font-size: 1.1rem;
        }
        .social-icon:hover {
          background: var(--color-primary-light);
          color: #ffffff;
          border-color: var(--color-primary-light);
          transform: translateY(-3px);
          box-shadow: 0 4px 10px rgba(16, 185, 129, 0.3);
        }
        .footer-copy {
          grid-column: 1 / -1;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          padding-top: 2rem;
          margin-top: 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 0.85rem;
          color: rgba(209, 250, 229, 0.5);
          flex-wrap: wrap;
          gap: 1rem;
        }
        .footer-policies {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        .footer-policies a {
          color: rgba(209, 250, 229, 0.5);
          transition: color var(--transition-fast);
        }
        .footer-policies a:hover {
          color: #ffffff;
        }
        .policy-divider {
          opacity: 0.3;
        }
        @keyframes floatPulse {
          0%, 100% { transform: scale(1) translateY(0); }
          50% { transform: scale(1.08) translateY(-3px); }
        }
        @media (max-width: 992px) {
          .footer-container {
            grid-template-columns: 1fr 1fr;
            gap: 2.5rem;
          }
        }
        @media (max-width: 768px) {
          .footer-container {
            grid-template-columns: 1fr;
            gap: 2rem;
          }
          .footer-copy {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    };
    window.addEventListener('mousemove', handleMouseMove);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
          }
        });
      },
      { threshold: 0.05, rootMargin: '0px 0px -40px 0px' }
    );

    const elements = document.querySelectorAll('.scroll-reveal');
    elements.forEach((el) => observer.observe(el));

    const tiltElements = document.querySelectorAll('[data-tilt]');
    
    const handleMove = (e: MouseEvent) => {
      const card = e.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const xc = rect.width / 2;
      const yc = rect.height / 2;
      const angleX = (yc - y) / 16;
      const angleY = (x - xc) / 16;
      card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) scale3d(1.02, 1.02, 1.02)`;
    };
    
    const handleLeave = (e: MouseEvent) => {
      const card = e.currentTarget as HTMLElement;
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };
    
    tiltElements.forEach((el) => {
      el.addEventListener('mousemove', handleMove as any);
      el.addEventListener('mouseleave', handleLeave as any);
    });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      elements.forEach((el) => observer.unobserve(el));
      tiltElements.forEach((el) => {
        el.removeEventListener('mousemove', handleMove as any);
        el.removeEventListener('mouseleave', handleLeave as any);
      });
    };
  }, [pathname]);

  return (
    <AppProvider>
      <div className="aurora-glow glow-1"></div>
      <div className="aurora-glow glow-2"></div>
      <div className="aurora-glow glow-3"></div>

      <NavigationHeader />
      <main className="main-content-layout">{children}</main>
      <NavigationFooter />

      <style jsx global>{`
        .main-content-layout {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem 4rem 2rem;
          flex-grow: 1;
          width: 100%;
          position: relative;
        }
        .aurora-glow {
          position: fixed;
          top: var(--mouse-y, 0);
          left: var(--mouse-x, 0);
          width: 400px;
          height: 400px;
          border-radius: 50%;
          filter: blur(120px);
          opacity: 0.15;
          pointer-events: none;
          z-index: -1;
          transition: transform 0.1s ease-out;
          transform: translate(-50%, -50%);
        }
        .glow-1 { background: var(--color-primary); }
        .glow-2 { background: var(--color-accent); width: 300px; height: 300px; opacity: 0.1; }
        .glow-3 { background: var(--color-primary-light); width: 200px; height: 200px; opacity: 0.05; }
      `}</style>
    </AppProvider>
  );
}
