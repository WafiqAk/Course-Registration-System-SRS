import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <>
      <style>{`
        .llc-footer {
          background: var(--navy);
          color: #fff;
          border-top: var(--border-thick);
          padding: 5rem 0 2rem;
        }
        .llc-footer-grid {
          display: grid;
          gap: 3rem;
        }
        @media(min-width: 768px) {
          .llc-footer-grid {
            grid-template-columns: 2fr 1fr 1fr;
          }
        }
        .llc-footer-brand {
          display: flex;
          align-items: center;
          gap: 1rem;
          font-size: 1.5rem;
          font-weight: 900;
          letter-spacing: -.02em;
          margin-bottom: 1rem;
          color: #fff;
        }
        .llc-footer-brand-mark {
          width: 3.5rem;
          height: 3.5rem;
          object-fit: contain;
          border: 2px solid #fff;
          background: #fff;
        }
        .llc-footer-desc {
          color: #CBD5E1;
          max-width: 22rem;
          font-size: .9375rem;
          line-height: 1.6;
        }
        .llc-footer-title {
          font-size: .875rem;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: .1em;
          margin-bottom: 1.5rem;
          color: var(--orange);
        }
        .llc-footer-links {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }
        .llc-footer-links a {
          font-size: .9375rem;
          font-weight: 600;
          color: #fff;
          transition: color .2s;
        }
        .llc-footer-links a:hover {
          color: var(--orange);
        }
        .llc-footer-social {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .llc-footer-social a {
          width: 2.25rem;
          height: 2.25rem;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid rgba(255, 255, 255, 0.35);
          color: #fff;
          transition: color .2s, border-color .2s, transform .15s;
        }
        .llc-footer-social a:hover {
          color: var(--orange);
          border-color: var(--orange);
          transform: translateY(-2px);
        }
        .llc-footer-bottom {
          margin-top: 5rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(255,255,255,0.2);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          font-size: .875rem;
          color: #CBD5E1;
        }
      `}</style>

      <footer className="llc-footer no-print">
        <div className="llc-container">
          <div className="llc-footer-grid">
            {/* Brand column */}
            <div>
              <div className="llc-footer-brand">
                <img
                  src="/llc-logo.png"
                  alt="Language Learning Campus Logo"
                  className="llc-footer-brand-mark"
                />
                <span>Language Learning Campus</span>
              </div>
              <p className="llc-footer-desc">
                Empowering learners with language skills, professional knowledge and confidence to succeed in a global world.
              </p>
            </div>

            {/* Quick links */}
            <div>
              <div className="llc-footer-title">Platform</div>
              <div className="llc-footer-links">
                <Link to="/courses">Courses</Link>
                <Link to="/register">Apply Online</Link>
                <Link to="/login">Student Sign In</Link>
              </div>
            </div>

            {/* Contact info */}
            <div>
              <div className="llc-footer-title">Contact</div>
              <div className="llc-footer-links">
                <a href="mailto:languagelearningcampus.llc@gmail.com">languagelearningcampus.llc@gmail.com</a>
                <a href="tel:+94756206756">+94756206756</a>
                <div className="llc-footer-social" aria-label="Social Media">
                  <a
                    href="https://web.facebook.com/profile.php?id=61596799691565"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Language Learning Campus on Facebook"
                    title="Facebook"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.7v3h2.7v8h3.1z" />
                    </svg>
                  </a>
                  <a
                    href="https://www.instagram.com/language_learning_campus/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Language Learning Campus on Instagram"
                    title="Instagram"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                    </svg>
                  </a>
                  <a
                    href="https://www.tiktok.com/@languagelearningcampus?lang=en"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Language Learning Campus on TikTok"
                    title="TikTok"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
                    </svg>
                  </a>
                </div>
                <span className="text-slate-400 text-xs">Main Street, Kalmunai, Sri Lanka</span>
              </div>
            </div>
          </div>

          <div className="llc-footer-bottom">
            <span>© {currentYear} Language Learning Campus.</span>
            <span>Empowering Learners, Building Futures.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
