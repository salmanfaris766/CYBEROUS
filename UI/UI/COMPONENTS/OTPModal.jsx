import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { verifyOtp } from './api';

export default function OTPModal({ isOpen, onClose, onSuccess, contextMessage }) {
  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const inputRefs = useRef([]);

  useEffect(() => {
    if (isOpen) {
      setDigits(['', '', '', '', '', '']);
      setError('');
      setTimeout(() => {
        if (inputRefs.current[0]) {
          inputRefs.current[0].focus();
        }
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleChange = (index, value) => {
    const cleanVal = value.replace(/[^0-9]/g, '');
    if (!cleanVal) {
      const newDigits = [...digits];
      newDigits[index] = '';
      setDigits(newDigits);
      return;
    }

    // Single digit input
    const newDigits = [...digits];
    newDigits[index] = cleanVal.slice(-1);
    setDigits(newDigits);

    // Auto-advance
    if (index < 5 && cleanVal) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim().replace(/[^0-9]/g, '').slice(0, 6);
    if (pasteData) {
      const newDigits = [...digits];
      for (let i = 0; i < 6; i++) {
        newDigits[i] = pasteData[i] || '';
      }
      setDigits(newDigits);
      const focusIndex = Math.min(pasteData.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleVerify = async (e) => {
    if (e) e.preventDefault();
    const otp = digits.join('');
    if (otp.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await verifyOtp({ otp });
      if (res && (res.success || res.new_token)) {
        if (res.new_token) {
          localStorage.setItem('token', res.new_token);
        }
        localStorage.removeItem('frozen');
        localStorage.removeItem('freeze_reason');
        if (onSuccess) onSuccess();
        if (onClose) onClose();
      } else {
        setError(res.message || 'Invalid verification code. Use 123456 for demo.');
      }
    } catch (err) {
      setError('Verification failed. Try demo code: 123456');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div
        id="otp-modal-backdrop"
        style={{
          position: 'fixed',
          inset: 0,
          backgroundColor: 'rgba(30, 8, 14, 0.85)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '20px',
        }}
        onClick={onClose}
      >
        <motion.div
          id="otp-modal-dialog"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ duration: 0.3, type: 'spring', stiffness: 350, damping: 25 }}
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: '460px',
            padding: '36px 32px',
            borderRadius: '24px',
            background: 'rgba(74, 25, 36, 0.92)',
            border: '1px solid rgba(252, 143, 143, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(252, 143, 143, 0.2)',
            textAlign: 'center',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              width: '56px',
              height: '56px',
              margin: '0 auto 16px',
              borderRadius: '16px',
              background: 'rgba(252, 143, 143, 0.15)',
              border: '1px solid rgba(252, 143, 143, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '26px',
            }}
          >
            <span style={{ fontSize: '26px' }}>●</span>
          </div>

          <h2
            id="otp-modal-title"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '22px',
              color: '#FFFFFF',
              marginBottom: '8px',
            }}
          >
            Step-Up Verification
          </h2>

          <p
            style={{
              fontSize: '13.5px',
              color: '#DFD9D8',
              lineHeight: '1.5',
              marginBottom: '24px',
            }}
          >
            {contextMessage ||
              'Cyberous detected an elevated behavioral risk score. Enter the 6-digit OTP code to verify your human biometric identity.'}
          </p>

          {/* 6 Digit Input Boxes */}
          <div
            id="otp-digits-container"
            style={{
              display: 'flex',
              justifyContent: 'center',
              gap: '8px',
              marginBottom: '20px',
            }}
          >
            {digits.map((digit, index) => (
              <input
                key={index}
                id={`otp-input-digit-${index}`}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                style={{
                  width: '46px',
                  height: '56px',
                  borderRadius: '12px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: digit ? '2px solid #FC8F8F' : '1px solid rgba(255, 255, 255, 0.2)',
                  color: '#FFFFFF',
                  fontSize: '22px',
                  fontWeight: 700,
                  fontFamily: 'Space Grotesk, sans-serif',
                  textAlign: 'center',
                  boxShadow: digit ? '0 0 12px rgba(252, 143, 143, 0.3)' : 'none',
                  transition: 'all 0.2s ease',
                }}
              />
            ))}
          </div>

          <div style={{ fontSize: '12px', color: 'rgba(223, 217, 216, 0.6)', marginBottom: '20px' }}>
            Demo OTP Code: <strong style={{ color: '#FC8F8F' }}>123456</strong>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                background: 'rgba(255, 71, 87, 0.15)',
                border: '1px solid rgba(255, 71, 87, 0.4)',
                borderRadius: '10px',
                padding: '8px 12px',
                color: '#FF4757',
                fontSize: '12.5px',
                marginBottom: '18px',
              }}
            >
              {error}
            </motion.div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              id="btn-otp-cancel"
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '12px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.15)',
                color: '#DFD9D8',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              id="btn-otp-confirm"
              type="button"
              disabled={loading || digits.join('').length !== 6}
              onClick={handleVerify}
              className="cyber-btn-primary"
              style={{
                flex: 1,
                padding: '12px',
                fontSize: '14px',
              }}
            >
              {loading ? 'Verifying...' : 'Authenticate'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
