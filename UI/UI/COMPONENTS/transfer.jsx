import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { SignalCollector } from '../signalCollector';
import CyberousToggle from '../components/CyberousToggle';
import OTPModal from '../components/OTPModal';
import { loginUser } from '../api';

export default function Login({ cyberousEnabled, setCyberousEnabled }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('alice');
  const [password, setPassword] = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpContext, setOtpContext] = useState('');

  const collectorRef = useRef(null);

  useEffect(() => {
    collectorRef.current = new SignalCollector();
    return () => {
      if (collectorRef.current) {
        collectorRef.current.stop();
      }
    };
  }, []);

  const handleFormFocus = () => {
    if (collectorRef.current) {
      collectorRef.current.start();
    }
  };

  const handleQuickFill = (user, pass) => {
    setUsername(user);
    setPassword(pass);
    setErrorMsg('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    let behavior_data = null;
    if (cyberousEnabled && collectorRef.current) {
      behavior_data = collectorRef.current.stop();
    }

    try {
      const response = await loginUser({
        username,
        password,
        cyberous_enabled: cyberousEnabled,
        behavior_data,
      });

      if (response && response.token) {
        localStorage.setItem('token', response.token);
        localStorage.setItem('username', response.username || username);
        localStorage.setItem('balance', response.balance?.toString() || '12450.00');
        localStorage.setItem('trust_score', response.trust_score?.toString() || '92');
        localStorage.setItem('cyberous_enabled', cyberousEnabled.toString());
        localStorage.removeItem('frozen');
        localStorage.removeItem('freeze_reason');

        if (response.agents) {
          sessionStorage.setItem('login_agents', JSON.stringify(response.agents));
        }

        navigate('/dashboard');
      }
    } catch (err) {
      if (err.status === 403 || err.response?.status === 403) {
        const freezeReason = err.data?.freeze_reason || 'Account interdicted. Biometric anomaly detected by CYBEROUS Shield.';
        localStorage.setItem('frozen', 'true');
        localStorage.setItem('freeze_reason', freezeReason);
        if (err.data?.agents) {
          sessionStorage.setItem('login_agents', JSON.stringify(err.data.agents));
        }
        setOtpContext(freezeReason);
        setErrorMsg('Account frozen. Multi-vector threat detected. OTP verification required.');
        setShowOtpModal(true);
      } else if (err.status === 401 || err.response?.status === 401) {
        setErrorMsg('Invalid credentials. Check username or password.');
      } else {
        setErrorMsg(err.message || 'Authentication error. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      id="login-page-wrapper"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
        position: 'relative',
      }}
    >
      {/* Decorative ambient glowing orb */}
      <div
        style={{
          position: 'absolute',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(180, 68, 70, 0.28) 0%, rgba(100, 36, 47, 0) 70%)',
          top: '20%',
          left: '50%',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
          filter: 'blur(40px)',
        }}
      />

      {/* Main Login Card */}
      <motion.div
        id="login-card"
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '440px',
          padding: '40px 36px',
          borderRadius: '24px',
          background: 'rgba(56, 18, 27, 0.72)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          position: 'relative',
          zIndex: 10,
        }}
      >
        {/* Top-Right Toggle inside the card */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: '16px',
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
        </div>

        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              fontSize: '38px',
              marginBottom: '6px',
              filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.3))',
            }}
          >
            🏦
          </div>
          <h1
            id="login-bank-title"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 800,
              fontSize: '30px',
              letterSpacing: '-0.03em',
              marginBottom: '4px',
            }}
            className="text-coral-gradient"
          >
            SecureBank
          </h1>
          <p
            id="login-subtitle"
            style={{
              fontSize: '13px',
              color: '#DFD9D8',
              fontFamily: 'Inter, sans-serif',
              letterSpacing: '0.02em',
            }}
          >
            Behavioral Trust Authentication
          </p>
        </div>

        {/* Error Banner */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              id="login-error-banner"
              initial={{ opacity: 0, height: 0, y: -8 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              style={{
                background: 'rgba(255, 71, 87, 0.16)',
                border: '1px solid rgba(255, 71, 87, 0.45)',
                borderRadius: '12px',
                padding: '10px 14px',
                color: '#FF4757',
                fontSize: '13px',
                lineHeight: '1.4',
                marginBottom: '20px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>⚠️</span>
              <span>{errorMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Login Form */}
        <form
          id="login-form"
          onSubmit={handleSubmit}
          onFocus={handleFormFocus}
          style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          {/* Username Input */}
          <div>
            <label
              htmlFor="username-input"
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#DFD9D8',
                marginBottom: '6px',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              Username / Account ID
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '16px',
                  opacity: 0.7,
                }}
              >
                👤
              </span>
              <input
                id="username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
                style={{
                  width: '100%',
                  padding: '13px 14px 13px 42px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.2s ease',
                }}
              />
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label
              htmlFor="password-input"
              style={{
                display: 'block',
                fontSize: '12.5px',
                fontWeight: 600,
                color: '#DFD9D8',
                marginBottom: '6px',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '16px',
                  opacity: 0.7,
                }}
              >
                🔒
              </span>
              <input
                id="password-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                style={{
                  width: '100%',
                  padding: '13px 44px 13px 42px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  fontSize: '14px',
                  fontFamily: 'Inter, sans-serif',
                  transition: 'all 0.2s ease',
                }}
              />
              <button
                id="btn-toggle-password"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontSize: '15px',
                  opacity: 0.75,
                }}
              >
                {showPassword ? '👁️' : '🙈'}
              </button>
            </div>
          </div>

          {/* Sign In Button */}
          <button
            id="btn-login-submit"
            type="submit"
            disabled={loading}
            className="cyber-btn-primary"
            style={{
              width: '100%',
              padding: '14px',
              fontSize: '15px',
              letterSpacing: '0.02em',
              marginTop: '6px',
            }}
          >
            {loading ? 'Analyzing Biometrics...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Fast Fill Pill Links */}
        <div
          id="demo-credentials-helper"
          style={{
            marginTop: '24px',
            paddingTop: '18px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            textAlign: 'center',
            fontSize: '12px',
            color: 'rgba(223, 217, 216, 0.75)',
          }}
        >
          <div style={{ marginBottom: '8px', fontWeight: 500 }}>
            Hackathon NeuralX Demo Presets:
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              id="demo-preset-alice"
              type="button"
              onClick={() => handleQuickFill('alice', 'password123')}
              style={{
                background: 'rgba(34, 197, 94, 0.12)',
                border: '1px solid rgba(34, 197, 94, 0.35)',
                color: '#22c55e',
                borderRadius: '16px',
                padding: '4px 10px',
                fontSize: '11.5px',
                cursor: 'pointer',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
              }}
            >
              👤 Alice (Legitimate)
            </button>
            <button
              id="demo-preset-attacker"
              type="button"
              onClick={() => handleQuickFill('attacker', 'password123')}
              style={{
                background: 'rgba(255, 71, 87, 0.12)',
                border: '1px solid rgba(255, 71, 87, 0.35)',
                color: '#FF4757',
                borderRadius: '16px',
                padding: '4px 10px',
                fontSize: '11.5px',
                cursor: 'pointer',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
              }}
            >
              ⚔️ Attacker (Simulated Bot)
            </button>
          </div>
        </div>
      </motion.div>

      {/* Step-up OTP Modal for recovery if frozen */}
      <OTPModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onSuccess={() => {
          setShowOtpModal(false);
          navigate('/dashboard');
        }}
        contextMessage={otpContext}
      />
    </div>
  );
}
