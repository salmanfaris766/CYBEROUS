import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import PinModal from '../components/PinModal';
import OTPModal from '../components/OTPModal';
import PipelineViz from '../components/PipelineViz';
import { executeTransfer } from '../api';

export default function Transfer({ cyberousEnabled }) {
  const navigate = useNavigate();
  const [balance, setBalance] = useState(12450.0);
  const [recipient, setRecipient] = useState('Bob Martinez');
  const [amount, setAmount] = useState('250.00');
  const [showPinModal, setShowPinModal] = useState(false);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [transferState, setTransferState] = useState(null); // 'grant' | 'verify' | 'freeze' | null
  const [resultData, setResultData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const storedBalance = parseFloat(localStorage.getItem('balance') || '12450.00');
    setBalance(storedBalance);

    if (localStorage.getItem('frozen') === 'true') {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleOpenPin = (e) => {
    e.preventDefault();
    if (!recipient || !amount || Number(amount) <= 0) return;
    setShowPinModal(true);
  };

  const handlePresetSelect = (targetRecipient, targetAmount) => {
    setRecipient(targetRecipient);
    setAmount(targetAmount);
    setTransferState(null);
    setResultData(null);
  };

  const handlePinConfirm = async (pin) => {
    setLoading(true);
    try {
      const res = await executeTransfer({
        amount: Number(amount),
        recipient,
        pin,
      });

      setShowPinModal(false);
      setResultData(res);
      setTransferState(res.decision);
      setReplayKey((k) => k + 1);

      if (res.decision === 'grant') {
        const newBal = res.new_balance !== undefined ? res.new_balance : balance - Number(amount);
        setBalance(newBal);
        localStorage.setItem('balance', newBal.toFixed(2));

        // Fire festive victory confetti
        try {
          if (typeof confetti === 'function') {
            confetti({
              particleCount: 80,
              spread: 70,
              origin: { y: 0.6 },
              colors: ['#FC8F8F', '#B44446', '#22c55e', '#FFFFFF'],
            });
          }
        } catch (e) {
          // ignore if canvas not supported
        }
      } else if (res.decision === 'verify') {
        setTimeout(() => {
          setShowOtpModal(true);
        }, 600);
      } else if (res.decision === 'freeze') {
        localStorage.setItem('frozen', 'true');
        localStorage.setItem(
          'freeze_reason',
          res.explanation || 'CRITICAL EXFILTRATION INTERCEPTED: Unauthorized transaction velocity tripped CYBEROUS Shield.'
        );
      }
    } catch (err) {
      alert('Transfer failed: ' + (err.message || 'Network error'));
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSuccess = () => {
    setTransferState('grant');
    const newBal = balance - Number(amount);
    setBalance(newBal);
    localStorage.setItem('balance', newBal.toFixed(2));
  };

  return (
    <motion.div
      id="transfer-page-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      style={{
        maxWidth: '740px',
        margin: '0 auto',
        padding: '100px 20px 80px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      {/* Top Back Button */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button
          id="btn-back-to-dashboard"
          onClick={() => navigate('/dashboard')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(255, 255, 255, 0.06)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '20px',
            padding: '8px 18px',
            color: '#DFD9D8',
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 600,
            fontSize: '13.5px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#FC8F8F';
            e.currentTarget.style.color = '#FFFFFF';
            e.currentTarget.style.transform = 'translateX(-3px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
            e.currentTarget.style.color = '#DFD9D8';
            e.currentTarget.style.transform = 'translateX(0)';
          }}
        >
          <span>←</span> Back to Dashboard
        </button>

        <div style={{ fontSize: '12px', color: 'rgba(223, 217, 216, 0.7)' }}>
          Mode: <strong style={{ color: cyberousEnabled ? '#22c55e' : '#FC8F8F' }}>{cyberousEnabled ? 'Shield Active' : 'Shield Off'}</strong>
        </div>
      </div>

      {/* Main Transfer Glass Card */}
      <div
        id="card-transfer-main"
        className="glass-panel"
        style={{
          padding: '36px 32px',
          borderRadius: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
          <span style={{ fontSize: '24px' }}>💸</span>
          <h1
            id="transfer-card-header"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '24px',
              color: '#FFFFFF',
            }}
          >
            Funds Transfer
          </h1>
        </div>

        {/* Current Balance Display Panel */}
        <div
          id="transfer-balance-panel"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '16px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '26px',
          }}
        >
          <span style={{ fontSize: '13px', color: '#DFD9D8' }}>Current Balance</span>
          <span
            className="tabular-nums font-heading"
            style={{
              fontSize: '22px',
              fontWeight: 800,
              color: '#FFFFFF',
            }}
          >
            ₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>

        {/* Transfer Form */}
        <form onSubmit={handleOpenPin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Recipient Input */}
          <div>
            <label
              htmlFor="recipient-input"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#DFD9D8',
                marginBottom: '6px',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              Beneficiary Name / Account ID
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '16px',
                  opacity: 0.75,
                }}
              >
                👤
              </span>
              <input
                id="recipient-input"
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="Enter beneficiary name"
                required
                style={{
                  width: '100%',
                  padding: '13px 14px 13px 44px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  fontSize: '14.5px',
                  fontFamily: 'Inter, sans-serif',
                }}
              />
            </div>
          </div>

          {/* Amount Input */}
          <div>
            <label
              htmlFor="amount-input"
              style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: 600,
                color: '#DFD9D8',
                marginBottom: '6px',
                fontFamily: 'Space Grotesk, sans-serif',
              }}
            >
              Transfer Amount (INR)
            </label>
            <div style={{ position: 'relative' }}>
              <span
                style={{
                  position: 'absolute',
                  left: '14px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  fontSize: '18px',
                  fontWeight: 700,
                  color: '#FC8F8F',
                }}
              >
                ₹
              </span>
              <input
                id="amount-input"
                type="number"
                step="0.01"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                style={{
                  width: '100%',
                  padding: '13px 14px 13px 38px',
                  borderRadius: '14px',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: '#FFFFFF',
                  fontSize: '16px',
                  fontWeight: 700,
                  fontFamily: 'Space Grotesk, sans-serif',
                }}
              />
            </div>
          </div>

          {/* Quick Demo Scenario Buttons */}
          <div
            style={{
              padding: '14px',
              borderRadius: '14px',
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 600, color: '#DFD9D8', marginBottom: '8px', fontFamily: 'Space Grotesk, sans-serif' }}>
              ⚡ NeuralX Test Vectors (Click to load scenario):
            </div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                id="btn-preset-small"
                onClick={() => handlePresetSelect('Bob Martinez (Friend)', '250.00')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '10px',
                  background: 'rgba(34, 197, 94, 0.12)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  color: '#22c55e',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                🟢 ₹250 (Safe → Grant)
              </button>
              <button
                type="button"
                id="btn-preset-medium"
                onClick={() => handlePresetSelect('Apex Cloud Hosting', '9500.00')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '10px',
                  background: 'rgba(251, 191, 36, 0.12)',
                  border: '1px solid rgba(251, 191, 36, 0.3)',
                  color: '#FBBF24',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                🟡 ₹9,500 (Step-Up → OTP)
              </button>
              <button
                type="button"
                id="btn-preset-large"
                onClick={() => handlePresetSelect('Unknown Dark Syndicate', '85000.00')}
                style={{
                  padding: '5px 10px',
                  borderRadius: '10px',
                  background: 'rgba(255, 71, 87, 0.15)',
                  border: '1px solid rgba(255, 71, 87, 0.4)',
                  color: '#FF4757',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                🔴 ₹85,000 (Exfiltration → Freeze)
              </button>
            </div>
          </div>

          {/* Authorize Transfer Button */}
          <button
            id="btn-authorize-transfer"
            type="submit"
            className="cyber-btn-primary"
            style={{
              padding: '16px',
              fontSize: '16px',
              marginTop: '8px',
            }}
          >
            Authorize Transfer
          </button>
        </form>
      </div>

      {/* Decision Results Container */}
      <AnimatePresence>
        {transferState && (
          <motion.div
            id="transfer-decision-result-card"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className={`glass-panel ${transferState === 'freeze' ? 'animate-pulse-red' : ''}`}
            style={{
              padding: '30px',
              borderRadius: '24px',
              background:
                transferState === 'grant'
                  ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.15) 0%, rgba(61, 22, 32, 0.8) 100%)'
                  : transferState === 'verify'
                  ? 'linear-gradient(135deg, rgba(251, 191, 36, 0.15) 0%, rgba(61, 22, 32, 0.8) 100%)'
                  : 'linear-gradient(135deg, rgba(255, 71, 87, 0.25) 0%, rgba(61, 22, 32, 0.95) 100%)',
              border:
                transferState === 'grant'
                  ? '1px solid rgba(34, 197, 94, 0.5)'
                  : transferState === 'verify'
                  ? '1px solid rgba(251, 191, 36, 0.5)'
                  : '2px solid rgba(255, 71, 87, 0.85)',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '38px', marginBottom: '10px' }}>
              {transferState === 'grant' ? '✅' : transferState === 'verify' ? '⚠️' : '🚨'}
            </div>

            <h2
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 800,
                fontSize: '22px',
                color: '#FFFFFF',
                marginBottom: '8px',
              }}
            >
              {transferState === 'grant'
                ? 'TRANSACTION GRANTED'
                : transferState === 'verify'
                ? 'STEP-UP VERIFICATION REQUIRED'
                : 'SECURITY INTERDICTION: ACCOUNT FROZEN'}
            </h2>

            <p style={{ color: '#DFD9D8', fontSize: '14px', lineHeight: '1.5', maxWidth: '560px', margin: '0 auto 20px' }}>
              {resultData?.explanation}
            </p>

            {transferState === 'grant' && (
              <button
                id="btn-return-dashboard-grant"
                onClick={() => navigate('/dashboard')}
                className="cyber-btn-primary"
                style={{ padding: '12px 28px', fontSize: '14.5px' }}
              >
                Return to Dashboard
              </button>
            )}

            {transferState === 'verify' && (
              <button
                id="btn-open-otp-verify"
                onClick={() => setShowOtpModal(true)}
                style={{
                  padding: '12px 28px',
                  borderRadius: '14px',
                  background: 'rgba(251, 191, 36, 0.2)',
                  border: '1px solid #FBBF24',
                  color: '#FBBF24',
                  fontWeight: 700,
                  fontSize: '14.5px',
                  cursor: 'pointer',
                  fontFamily: 'Space Grotesk, sans-serif',
                }}
              >
                🔐 Enter 6-Digit OTP Code
              </button>
            )}

            {transferState === 'freeze' && (
              <button
                id="btn-terminated-exit"
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('frozen');
                  localStorage.removeItem('freeze_reason');
                  navigate('/login');
                }}
                style={{
                  padding: '12px 28px',
                  borderRadius: '14px',
                  background: '#FF4757',
                  border: '1px solid rgba(255,255,255,0.3)',
                  color: '#FFFFFF',
                  fontWeight: 700,
                  fontSize: '14.5px',
                  cursor: 'pointer',
                  fontFamily: 'Space Grotesk, sans-serif',
                }}
              >
                Session Terminated — Return to Login
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Real-time Replay of 5-Agent Pipeline */}
      {resultData && resultData.agents && (
        <PipelineViz
          agents={resultData.agents}
          replayKey={replayKey}
          title="⚡ Transaction Interdiction Telemetry"
        />
      )}

      {/* Pin Modal */}
      <PinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onConfirm={handlePinConfirm}
        amount={amount}
        recipient={recipient}
        loading={loading}
      />

      {/* OTP Modal */}
      <OTPModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onSuccess={handleOtpSuccess}
        contextMessage={resultData?.explanation}
      />
    </motion.div>
  );
}
