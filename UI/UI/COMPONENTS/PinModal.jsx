import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export default function PinModal({ isOpen, onClose, onConfirm, amount, recipient, loading = false }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setPin('');
      setError('');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.length !== 4) {
      setError('Please enter your 4-digit security PIN.');
      return;
    }
    onConfirm(pin);
  };

  return (
    <AnimatePresence>
      <div
        id="pin-modal-backdrop"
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
          id="pin-modal-dialog"
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ duration: 0.25, type: 'spring', stiffness: 350, damping: 25 }}
          className="glass-panel"
          style={{
            width: '100%',
            maxWidth: '420px',
            padding: '34px 30px',
            borderRadius: '24px',
            background: 'rgba(68, 22, 33, 0.94)',
            border: '1px solid rgba(252, 143, 143, 0.3)',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.6), 0 0 30px rgba(252, 143, 143, 0.2)',
            textAlign: 'center',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              margin: '0 auto 16px',
              borderRadius: '16px',
              background: 'rgba(252, 143, 143, 0.15)',
              border: '1px solid rgba(252, 143, 143, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
            }}
          >
            <span style={{ fontSize: '24px' }}>●</span>
          </div>

          <h2
            id="pin-modal-title"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '20px',
              color: '#FFFFFF',
              marginBottom: '6px',
            }}
          >
            Authorize Transaction
          </h2>

          <p
            style={{
              fontSize: '13px',
              color: '#DFD9D8',
              marginBottom: '20px',
            }}
          >
            Sending <strong style={{ color: '#FC8F8F' }}>₹{Number(amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</strong> to <strong style={{ color: '#FFFFFF' }}>{recipient}</strong>
          </p>

          <form onSubmit={handleSubmit}>
            {/* Hidden actual input */}
            <input
              ref={inputRef}
              id="transfer-pin-hidden-input"
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={pin}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, '').slice(0, 4);
                setPin(val);
                setError('');
              }}
              style={{
                position: 'absolute',
                opacity: 0,
                pointerEvents: 'none',
              }}
            />

            {/* Custom Dot Visualization */}
            <div
              id="pin-dots-display"
              onClick={() => inputRef.current?.focus()}
              style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '16px',
                margin: '24px 0 28px',
                cursor: 'pointer',
              }}
            >
              {[0, 1, 2, 3].map((idx) => {
                const isFilled = pin.length > idx;
                return (
                  <div
                    key={idx}
                    id={`pin-slot-${idx}`}
                    style={{
                      width: '48px',
                      height: '56px',
                      borderRadius: '12px',
                      background: 'rgba(255, 255, 255, 0.08)',
                      border: isFilled
                        ? '2px solid #FC8F8F'
                        : '1px solid rgba(255, 255, 255, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      boxShadow: isFilled ? '0 0 15px rgba(252, 143, 143, 0.4)' : 'none',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {isFilled ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        style={{
                          width: '14px',
                          height: '14px',
                          borderRadius: '50%',
                          backgroundColor: '#FC8F8F',
                          boxShadow: '0 0 8px #FC8F8F',
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '6px',
                          height: '6px',
                          borderRadius: '50%',
                          backgroundColor: 'rgba(255, 255, 255, 0.25)',
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div style={{ fontSize: '12px', color: 'rgba(223, 217, 216, 0.6)', marginBottom: '20px' }}>
              Default PIN: <strong style={{ color: '#FC8F8F' }}>1234</strong>
            </div>

            {error && (
              <div
                style={{
                  background: 'rgba(255, 71, 87, 0.15)',
                  border: '1px solid rgba(255, 71, 87, 0.4)',
                  borderRadius: '10px',
                  padding: '8px',
                  color: '#FF4757',
                  fontSize: '12px',
                  marginBottom: '18px',
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px' }}>
              <button
                id="btn-pin-cancel"
                type="button"
                onClick={onClose}
                disabled={loading}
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
                id="btn-pin-confirm"
                type="submit"
                disabled={loading || pin.length !== 4}
                className="cyber-btn-primary"
                style={{
                  flex: 1,
                  padding: '12px',
                  fontSize: '14px',
                }}
              >
                {loading ? 'Evaluating...' : 'Confirm'}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
