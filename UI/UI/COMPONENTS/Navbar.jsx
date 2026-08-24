import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import CyberousToggle from './cyberoustoggle';

export default function Navbar({ cyberousEnabled, setCyberousEnabled, onHistoryClick }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const username = localStorage.getItem('username') || 'Alice';
  const initial = username.charAt(0).toUpperCase();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Transfer', path: '/transfer' },
    { name: 'History', path: '#history', action: onHistoryClick },
  ];

  const handleNavClick = (item) => {
    if (item.action) {
      item.action();
    } else if (item.path.startsWith('/')) {
      navigate(item.path);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('balance');
    localStorage.removeItem('trust_score');
    localStorage.removeItem('cyberous_enabled');
    localStorage.removeItem('frozen');
    localStorage.removeItem('freeze_reason');
    sessionStorage.removeItem('login_agents');
    sessionStorage.removeItem('audit_logs');
    navigate('/login');
  };

  return (
    <header
      id="main-navigation-bar"
      style={{
        position: 'fixed',
        top: '16px',
        left: '0',
        right: '0',
        zIndex: 50,
        display: 'flex',
        justifyContent: 'center',
        padding: '0 16px',
        pointerEvents: 'none',
      }}
    >
      <motion.div
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        style={{
          width: '100%',
          maxWidth: '1200px',
          height: '64px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          borderRadius: '32px',
          background: scrolled ? 'rgba(45, 16, 24, 0.75)' : 'rgba(255, 255, 255, 0.07)',
          backdropFilter: 'blur(24px) saturate(190%)',
          WebkitBackdropFilter: 'blur(24px) saturate(190%)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          boxShadow: scrolled
            ? '0 12px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(180, 68, 70, 0.2)'
            : '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          pointerEvents: 'auto',
        }}
      >
        {/* Left: Brand Logo */}
        <div
          id="nav-brand-logo"
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            cursor: 'pointer',
          }}
        >
          <span
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '20px',
              letterSpacing: '-0.02em',
            }}
            className="text-coral-gradient"
          >
            Cyberous
          </span>
        </div>

        {/* Center: Navigation Links */}
        <nav
          id="nav-links-menu"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                id={`nav-link-${item.name.toLowerCase()}`}
                onClick={() => handleNavClick(item)}
                style={{
                  position: 'relative',
                  padding: '8px 18px',
                  background: 'transparent',
                  border: 'none',
                  color: isActive ? '#FFFFFF' : '#DFD9D8',
                  fontFamily: 'Inter, sans-serif',
                  fontWeight: isActive ? 600 : 500,
                  fontSize: '14px',
                  cursor: 'pointer',
                  borderRadius: '20px',
                  transition: 'color 0.2s ease',
                  outline: 'none',
                }}
              >
                <span style={{ position: 'relative', zIndex: 2 }}>{item.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-active-pill"
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: 'rgba(252, 143, 143, 0.16)',
                      border: '1px solid rgba(252, 143, 143, 0.3)',
                      borderRadius: '20px',
                      zIndex: 1,
                    }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    style={{
                      position: 'absolute',
                      bottom: '2px',
                      left: '25%',
                      right: '25%',
                      height: '2px',
                      borderRadius: '2px',
                      backgroundColor: '#FC8F8F',
                      boxShadow: '0 0 8px #FC8F8F',
                      zIndex: 2,
                    }}
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: CYBEROUS Toggle + Avatar / Sign Out */}
        <div
          id="nav-right-actions"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
          }}
        >
          <CyberousToggle
            enabled={cyberousEnabled}
            onToggle={(newVal) => {
              setCyberousEnabled(newVal);
              localStorage.setItem('cyberous_enabled', newVal.toString());
            }}
            size="small"
          />

          <div
            id="nav-user-avatar-group"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              paddingLeft: '6px',
              borderLeft: '1px solid rgba(255, 255, 255, 0.15)',
            }}
          >
            <div
              id="user-avatar-badge"
              title={`Logged in as ${username}`}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #FC8F8F 0%, #64242F 100%)',
                border: '2px solid rgba(255, 255, 255, 0.25)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 700,
                fontSize: '15px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
              }}
            >
              {initial}
            </div>

            <button
              id="btn-sign-out"
              onClick={handleSignOut}
              title="Sign Out"
              style={{
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                borderRadius: '12px',
                padding: '6px 12px',
                color: '#DFD9D8',
                fontSize: '12px',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = '#FC8F8F';
                e.currentTarget.style.borderColor = 'rgba(252, 143, 143, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = '#DFD9D8';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              }}
            >
              Exit
            </button>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
