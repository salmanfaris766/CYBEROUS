import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export default function FreezeBanner({ reason, onOpenOtp }) {
  const navigate = useNavigate();

  const handleExit = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    localStorage.removeItem('frozen');
    localStorage.removeItem('freeze_reason');
    sessionStorage.removeItem('login_agents');
    navigate('/login');
  };

  return (
    <motion.div
      id="freeze-banner-card"
      initial={{ opacity: 0, scale: 0.92, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 280, damping: 24 }}
      className="glass-panel animate-pulse-red"
      style={{
        width: '100%',
        maxWidth: '860px',
        margin: '60px auto',
        padding: '48px 40px',
        borderRadius: '24px',
        background: 'radial-gradient(circle at 50% 0%, rgba(255, 71, 87, 0.22) 0%, rgba(61, 22, 32, 0.95) 100%)',
        border: '2px solid rgba(255, 71, 87, 0.85)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 20,
      }}
    >
      {/* Interdiction Icon Shield */}
      <div
        style={{
          width: '84px',
          height: '84px',
          margin: '0 auto 24px',
          borderRadius: '50%',
          background: 'rgba(255, 71, 87, 0.2)',
          border: '2px solid #FF4757',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '42px',
          boxShadow: '0 0 30px rgba(255, 71, 87, 0.6), inset 0 0 15px rgba(255, 71, 87, 0.4)',
        }}
      >
        <span style={{ fontSize: '42px' }}>●</span>
      </div>

      <h1
        id="freeze-banner-title"
        style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 800,
          fontSize: '28px',
          color: '#FFFFFF',
          textShadow: '0 0 16px rgba(255, 71, 87, 0.8)',
          letterSpacing: '-0.02em',
          marginBottom: '16px',
        }}
      >
        SESSION INTERDICTED: ACCOUNT FROZEN
      </h1>

      <div
        style={{
          display: 'inline-block',
          padding: '6px 16px',
          borderRadius: '20px',
          background: 'rgba(255, 71, 87, 0.25)',
          border: '1px solid rgba(255, 71, 87, 0.5)',
          color: '#FF4757',
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 700,
          fontSize: '13px',
          marginBottom: '20px',
          letterSpacing: '0.05em',
        }}
      >
        CRITICAL BEHAVIORAL ANOMALY ENFORCED BY CYBEROUS
      </div>

      <p
        id="freeze-banner-reason"
        style={{
          color: '#DFD9D8',
          fontSize: '16px',
          lineHeight: '1.6',
          maxWidth: '650px',
          margin: '0 auto 32px',
        }}
      >
        {reason ||
          'Hostile biometrics, unnatural mouse kinetic velocity, or an unauthorized fund exfiltration signature was intercepted by the Cyberous multi-agent pipeline.'}
      </p>

      {/* Action Buttons */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        {onOpenOtp && (
          <button
            id="btn-verify-otp-challenge"
            onClick={onOpenOtp}
            style={{
              padding: '14px 28px',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '15px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.18)';
              e.currentTarget.style.borderColor = '#FC8F8F';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            }}
          >
            Emergency OTP Challenge
          </button>
        )}

        <button
          id="btn-acknowledge-and-exit"
          onClick={handleExit}
          style={{
            padding: '14px 32px',
            borderRadius: '14px',
            background: 'linear-gradient(135deg, #FF4757 0%, #B44446 100%)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            color: '#FFFFFF',
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 700,
            fontSize: '15px',
            cursor: 'pointer',
            boxShadow: '0 4px 20px rgba(255, 71, 87, 0.5)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 8px 25px rgba(255, 71, 87, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 20px rgba(255, 71, 87, 0.5)';
          }}
        >
          Acknowledge &amp; Exit
        </button>
      </div>
    </motion.div>
  );
}
