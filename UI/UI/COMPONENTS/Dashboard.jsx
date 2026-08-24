import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useSpring, useTransform } from 'motion/react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from 'recharts';
import PipelineViz from './PipelineViz';
import FreezeBanner from './FreezeBanner';
import OTPModal from './OTPModal';
import { fetchTransactions, fetchTrustHistory, fetchAuditLogs } from './api';

function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0 }) {
  const [displayValue, setDisplayValue] = useState(Number(value) || 0);

  useEffect(() => {
    const startVal = displayValue;
    const endVal = Number(value) || 0;
    if (startVal === endVal) return;

    const duration = 600; // ms
    const startTime = performance.now();
    let animationFrameId;

    const update = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = startVal + (endVal - startVal) * ease;
      setDisplayValue(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(update);
      }
    };

    animationFrameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value]);

  return (
    <span>
      {prefix}
      {Number(displayValue).toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

export default function Dashboard({ cyberousEnabled }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [balance, setBalance] = useState(0);
  const [trustScore, setTrustScore] = useState(0);
  const [isFrozen, setIsFrozen] = useState(false);
  const [freezeReason, setFreezeReason] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [historyData, setHistoryData] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const storedUser = localStorage.getItem('username');
    const storedBalance = localStorage.getItem('balance');
    const storedScore = localStorage.getItem('trust_score');
    const frozenState = localStorage.getItem('frozen') === 'true';
    const reason = localStorage.getItem('freeze_reason') || '';

    if (storedUser) setUsername(storedUser);
    if (storedBalance) setBalance(parseFloat(storedBalance));
    if (storedScore) setTrustScore(parseInt(storedScore, 10));
    setIsFrozen(frozenState);
    setFreezeReason(reason);

    // Format current date and time
    const now = new Date();
    setCurrentTime(
      now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' • ' +
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    );

    // Load ledger and history
    fetchTransactions().then((data) => {
      if (data && data.transactions) setTransactions(data.transactions);
    });

    fetchTrustHistory().then((data) => {
      if (data && data.history) setHistoryData(data.history);
    });

    fetchAuditLogs().then((data) => {
      if (data && data.logs) setAuditLogs(data.logs);
    });
  }, []);

  const getScoreColor = (score) => {
    if (score >= 70) return '#22c55e'; // Green
    if (score >= 40) return '#FBBF24'; // Amber
    return '#FF4757'; // Red
  };

  const getScoreStatusText = (score) => {
    if (score >= 70) return '● Normal profile — Continuous Biometrics Synced';
    if (score >= 40) return '● Elevated risk — Step-Up Verification Recommended';
    return '● Severe anomaly — Interdiction Threshold Exceeded';
  };

  const scoreColor = getScoreColor(trustScore);
  const strokeDashoffset = 283 - (283 * trustScore) / 100;

  if (isFrozen) {
    return (
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '110px 20px 60px' }}>
        <FreezeBanner
          reason={freezeReason}
          onOpenOtp={() => setShowOtpModal(true)}
        />
        <OTPModal
          isOpen={showOtpModal}
          onClose={() => setShowOtpModal(false)}
          onSuccess={() => {
            setIsFrozen(false);
            localStorage.removeItem('frozen');
            localStorage.removeItem('freeze_reason');
          }}
          contextMessage="Enter the emergency OTP code to release security hold on this account."
        />
      </div>
    );
  }

  return (
    <motion.div
      id="dashboard-container"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      style={{
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '100px 24px 70px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      {/* ROW 1: Welcome Header */}
      <div
        id="dashboard-welcome-row"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div>
          <h1
            id="dashboard-welcome-heading"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '32px',
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              lineHeight: '1.2',
            }}
          >
            Welcome back, <span className="text-coral-gradient">{username}</span>
          </h1>
          <p style={{ fontSize: '13.5px', color: '#DFD9D8', marginTop: '4px' }}>
            Account SB-8934-4521 • Real-Time AI Guardian Active
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              background: 'rgba(34, 197, 94, 0.12)',
              border: '1px solid rgba(34, 197, 94, 0.35)',
              color: '#22c55e',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 600,
              fontSize: '12.5px',
            }}
          >
            <span
              style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#22c55e',
                boxShadow: '0 0 6px #22c55e',
              }}
              className="animate-pulse-green"
            />
            Session Active
          </div>

          <div
            style={{
              fontSize: '13px',
              color: 'rgba(223, 217, 216, 0.75)',
              fontFamily: 'Inter, sans-serif',
            }}
          >
            {currentTime}
          </div>
        </div>
      </div>

      {/* ROW 2: Hero KPI Cards */}
      <div
        id="dashboard-kpi-row"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {/* CARD A: Available Balance */}
        <motion.div
          id="card-available-balance"
          whileHover={{ y: -4 }}
          className="glass-panel"
          style={{
            padding: '28px 30px',
            position: 'relative',
            overflow: 'hidden',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(100, 36, 47, 0.4) 100%)',
          }}
        >
          {/* Subtle rose-gold gradient corner glow */}
          <div
            style={{
              position: 'absolute',
              top: '-30px',
              right: '-30px',
              width: '120px',
              height: '120px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(252, 143, 143, 0.25) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              fontSize: '13px',
              color: '#DFD9D8',
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: '12px',
            }}
          >
            Available Balance
          </div>

          <div
            id="balance-amount-display"
            className="tabular-nums"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 800,
              fontSize: '44px',
              color: '#FFFFFF',
              lineHeight: '1.1',
              letterSpacing: '-0.03em',
              marginBottom: '12px',
              textShadow: '0 2px 14px rgba(0, 0, 0, 0.4)',
            }}
          >
            <AnimatedNumber value={balance} prefix="₹" decimals={2} />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '12.5px',
              color: 'rgba(223, 217, 216, 0.75)',
            }}
          >
            <span>Account: ****4521 • Savings Elite</span>
            <span style={{ color: '#FC8F8F', fontWeight: 600 }}>INR Liquid</span>
          </div>
        </motion.div>

        {/* CARD B: Live Trust Score */}
        <motion.div
          id="card-live-trust-score"
          whileHover={{ y: -4 }}
          className="glass-panel"
          style={{
            padding: '28px 30px',
            position: 'relative',
            border: `1px solid ${scoreColor}50`,
            boxShadow: `0 8px 32px rgba(0, 0, 0, 0.35), 0 0 20px ${scoreColor}20`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '8px',
            }}
          >
            <span
              style={{
                fontSize: '13px',
                color: '#DFD9D8',
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Live Trust Score
            </span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: scoreColor,
                background: `${scoreColor}18`,
                border: `1px solid ${scoreColor}40`,
                padding: '2px 8px',
                borderRadius: '10px',
              }}
            >
              CYBEROUS ML
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
            {/* Radial progress ring */}
            <div style={{ position: 'relative', width: '76px', height: '76px', flexShrink: 0 }}>
              <svg width="76" height="76" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="45"
                  stroke={scoreColor}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray="283"
                  initial={{ strokeDashoffset: 283 }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 1.2, ease: 'easeOut' }}
                  strokeLinecap="round"
                  style={{ filter: `drop-shadow(0 0 6px ${scoreColor})` }}
                />
              </svg>
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '16px',
                  fontWeight: 800,
                  fontFamily: 'Space Grotesk, sans-serif',
                  color: '#FFFFFF',
                }}
              >
                {trustScore}
              </div>
            </div>

            <div>
              <div
                className="tabular-nums"
                style={{
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 800,
                  fontSize: '40px',
                  color: scoreColor,
                  lineHeight: '1',
                  letterSpacing: '-0.02em',
                  textShadow: `0 0 12px ${scoreColor}60`,
                }}
              >
                <AnimatedNumber value={trustScore} />
                <span style={{ fontSize: '18px', color: 'rgba(255, 255, 255, 0.4)', marginLeft: '4px' }}>
                  /100
                </span>
              </div>
              <div
                id="trust-score-status-line"
                style={{
                  fontSize: '12.5px',
                  color: scoreColor,
                  fontWeight: 500,
                  marginTop: '6px',
                }}
              >
                {getScoreStatusText(trustScore)}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ROW 3: Trust Score Timeline Chart */}
      <div
        id="dashboard-trust-timeline-card"
        className="glass-panel"
        style={{
          padding: '24px 28px',
          width: '100%',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>📊</span>
            <h3
              style={{
                fontFamily: 'Space Grotesk, sans-serif',
                fontWeight: 700,
                fontSize: '17px',
                color: '#FFFFFF',
              }}
            >
              Behavioral Trust Timeline
            </h3>
          </div>
          <div style={{ fontSize: '12px', color: 'rgba(223, 217, 216, 0.65)' }}>
            7-Session Baseline Vector History
          </div>
        </div>

        <div style={{ width: '100%', height: '220px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="trustGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FC8F8F" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#FC8F8F" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="login_time"
                stroke="rgba(223, 217, 216, 0.4)"
                tick={{ fill: '#DFD9D8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                stroke="rgba(223, 217, 216, 0.4)"
                tick={{ fill: '#DFD9D8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(61, 22, 32, 0.95)',
                  borderColor: 'rgba(252, 143, 143, 0.4)',
                  borderRadius: '12px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                  color: '#FFFFFF',
                  fontSize: '12px',
                  fontFamily: 'Space Grotesk, sans-serif',
                }}
                itemStyle={{ color: '#FC8F8F', fontWeight: 700 }}
              />
              <ReferenceLine y={70} stroke="#22c55e" strokeDasharray="3 3" label={{ value: 'Safe (70)', fill: '#22c55e', fontSize: 10, position: 'right' }} />
              <ReferenceLine y={40} stroke="#FF4757" strokeDasharray="3 3" label={{ value: 'Interdict (40)', fill: '#FF4757', fontSize: 10, position: 'right' }} />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#FC8F8F"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#trustGradient)"
                dot={{ r: 4, fill: '#FC8F8F', stroke: '#64242F', strokeWidth: 2 }}
                activeDot={{ r: 7, fill: '#FFFFFF', stroke: '#FC8F8F', strokeWidth: 3 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ROW 4: 5-Agent Pipeline */}
      <PipelineViz />

      {/* ROW 5: Two-column grid (Account Info + Recent Ledger) */}
      <div
        id="dashboard-grid-row"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Account Info (1/3 approx) */}
        <div
          id="card-account-context"
          className="glass-panel"
          style={{
            padding: '24px 26px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '18px' }}>
              <span style={{ fontSize: '18px' }}>👤</span>
              <h3
                style={{
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700,
                  fontSize: '17px',
                  color: '#FFFFFF',
                }}
              >
                Account Context
              </h3>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                <span style={{ color: 'rgba(223, 217, 216, 0.7)' }}>Primary Holder</span>
                <strong style={{ color: '#FFFFFF' }}>{username}</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                <span style={{ color: 'rgba(223, 217, 216, 0.7)' }}>Account ID</span>
                <strong style={{ fontFamily: 'monospace', color: '#FC8F8F' }}>SB-8934-4521</strong>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)', paddingBottom: '8px' }}>
                <span style={{ color: 'rgba(223, 217, 216, 0.7)' }}>Auth Type</span>
                <span style={{ color: '#DFD9D8', fontWeight: 600 }}>Behavioral Continuous</span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'rgba(223, 217, 216, 0.7)' }}>Protection Status</span>
                <span
                  style={{
                    background: cyberousEnabled ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 71, 87, 0.15)',
                    border: cyberousEnabled ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(255, 71, 87, 0.4)',
                    color: cyberousEnabled ? '#22c55e' : '#FF4757',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                  }}
                >
                  {cyberousEnabled ? 'Shield Active' : 'Shield Bypassed'}
                </span>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '20px',
              padding: '10px 14px',
              borderRadius: '12px',
              background: 'rgba(252, 143, 143, 0.08)',
              border: '1px solid rgba(252, 143, 143, 0.15)',
              fontSize: '11.5px',
              color: '#DFD9D8',
              lineHeight: '1.4',
            }}
          >
            💡 NeuralX Hackathon Demo: Toggle CYBEROUS in the navbar to demonstrate comparative security outcomes.
          </div>
        </div>

        {/* Recent Ledger (2/3 approx) */}
        <div
          id="card-recent-ledger"
          className="glass-panel"
          style={{
            padding: '24px 26px',
            gridColumn: 'span 1',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '18px' }}>📋</span>
              <h3
                style={{
                  fontFamily: 'Space Grotesk, sans-serif',
                  fontWeight: 700,
                  fontSize: '17px',
                  color: '#FFFFFF',
                }}
              >
                Recent Ledger
              </h3>
            </div>
            <span style={{ fontSize: '12px', color: 'rgba(223, 217, 216, 0.6)' }}>Verified Block Hash</span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: 'rgba(223, 217, 216, 0.6)' }}>
                  <th style={{ padding: '8px 6px', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '8px 6px', fontWeight: 600 }}>Entity</th>
                  <th style={{ padding: '8px 6px', fontWeight: 600, textAlign: 'right' }}>Amount</th>
                  <th style={{ padding: '8px 6px', fontWeight: 600, textAlign: 'right' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isCredit = tx.type === 'credit';
                  return (
                    <tr
                      key={tx.id}
                      style={{
                        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                        transition: 'background 0.2s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(252, 143, 143, 0.08)')}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                    >
                      <td style={{ padding: '12px 6px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            color: isCredit ? '#22c55e' : '#FC8F8F',
                            fontWeight: 600,
                            fontSize: '12px',
                          }}
                        >
                          {isCredit ? '↓ CR' : '↑ DR'}
                        </span>
                      </td>
                      <td style={{ padding: '12px 6px', color: '#FFFFFF', fontWeight: 500 }}>{tx.recipient}</td>
                      <td
                        className="tabular-nums"
                        style={{
                          padding: '12px 6px',
                          textAlign: 'right',
                          fontWeight: 700,
                          color: isCredit ? '#22c55e' : '#FFFFFF',
                        }}
                      >
                        {isCredit ? '+' : '-'}₹{tx.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </td>
                      <td style={{ padding: '12px 6px', textAlign: 'right', color: 'rgba(223, 217, 216, 0.6)', fontSize: '11.5px' }}>
                        {tx.timestamp}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ROW 6: Big Funds Transfer CTA */}
      <motion.button
        id="btn-initiate-transfer-cta"
        onClick={() => navigate('/transfer')}
        whileHover={{ scale: 1.01, y: -3 }}
        whileTap={{ scale: 0.98 }}
        className="cyber-btn-primary"
        style={{
          width: '100%',
          height: '60px',
          fontSize: '17px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          letterSpacing: '-0.01em',
          marginTop: '6px',
        }}
      >
        <span style={{ fontSize: '20px' }}>💸</span>
        Initiate Funds Transfer
      </motion.button>
    </motion.div>
  );
}
