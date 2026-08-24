import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  timeout: 1800,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for Bearer Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * 5-Agent Pipeline Generator for Simulated AI Decisions
 */
export function generateAgentsPipeline({ username, cyberous_enabled, behavior_data, action = 'login', amount = 0, recipient = '' }) {
  const isAttacker = (username || '').toLowerCase().includes('attack') || (username || '').toLowerCase().includes('bot');
  const isLargeAmount = Number(amount) > 25000;
  const isMediumAmount = Number(amount) > 5000;

  if (!cyberous_enabled) {
    // CYBEROUS is OFF: All checks bypass blindly!
    return [
      { name: 'Device Fingerprint Agent', model: 'Logistic Regression', score: 98, status: 'pass', icon: '📡', note: 'Checks bypassed (Shield OFF)' },
      { name: 'Keystroke Dynamics Agent', model: 'Isolation Forest', score: 99, status: 'pass', icon: '🔍', note: 'Telemetry disabled' },
      { name: 'Mouse Trajectory Agent', model: 'One-Class SVM', score: 97, status: 'pass', icon: '👣', note: 'Kinetics unmonitored' },
      { name: 'Context Anomaly Agent', model: 'XGBoost Classifier', score: 96, status: 'pass', icon: '🧠', note: 'Pattern unfiltered' },
      { name: 'LLM Reasoning Engine', model: 'LLM Reasoning', score: 95, status: 'pass', icon: '💬', note: 'Shield disabled: Blind Grant' },
    ];
  }

  // CYBEROUS is ON: Calculate real-like behavioral agent scores
  let agent1Score = 92; // Network & Device
  let agent2Score = 89; // Keystroke
  let agent3Score = 91; // Mouse
  let agent4Score = 94; // Context Anomaly
  let agent5Score = 90; // LLM Reasoning

  if (isAttacker) {
    // Attacker profile simulation
    agent1Score = Math.floor(Math.random() * 15) + 20; // 20-35
    agent2Score = Math.floor(Math.random() * 18) + 18; // 18-36
    agent3Score = Math.floor(Math.random() * 15) + 22; // 22-37
    agent4Score = Math.floor(Math.random() * 20) + 15; // 15-35
    agent5Score = Math.floor(Math.random() * 12) + 12; // 12-24
  } else if (behavior_data) {
    // Micro-adjustments based on real client-collected biometrics
    const holdPenalty = (behavior_data.avg_hold_duration > 180 || behavior_data.avg_hold_duration < 40) ? 14 : 0;
    const mouseVelocityPenalty = behavior_data.avg_mouse_velocity > 4.5 ? 12 : 0;
    const directionBonus = behavior_data.mouse_direction_changes > 5 ? 4 : -6;

    agent2Score = Math.max(65, Math.min(98, 92 - holdPenalty));
    agent3Score = Math.max(68, Math.min(97, 90 - mouseVelocityPenalty + directionBonus));
  }

  if (action === 'transfer') {
    if (isLargeAmount) {
      agent4Score = Math.floor(Math.random() * 15) + 25; // Anomaly detected
      agent5Score = Math.floor(Math.random() * 12) + 22;
    } else if (isMediumAmount) {
      agent4Score = Math.floor(Math.random() * 12) + 52;
      agent5Score = Math.floor(Math.random() * 10) + 55;
    }
  }

  const getStatus = (score) => (score >= 70 ? 'pass' : score >= 40 ? 'warn' : 'fail');

  return [
    {
      name: 'Device Fingerprint Agent',
      model: 'Logistic Regression',
      score: agent1Score,
      status: getStatus(agent1Score),
      icon: '📡',
      note: agent1Score >= 70 ? 'Hardware signature authentic' : 'Mismatch in canvas / WebGL hashes',
    },
    {
      name: 'Keystroke Dynamics Agent',
      model: 'Isolation Forest',
      score: agent2Score,
      status: getStatus(agent2Score),
      icon: '🔍',
      note: agent2Score >= 70 ? 'Typing cadence matches baseline' : 'Robotic or aberrant inter-key flight times',
    },
    {
      name: 'Mouse Trajectory Agent',
      model: 'One-Class SVM',
      score: agent3Score,
      status: getStatus(agent3Score),
      icon: '👣',
      note: agent3Score >= 70 ? 'Natural biological jitter detected' : 'Automated bezier or teleportation cursor vector',
    },
    {
      name: 'Context Anomaly Agent',
      model: 'XGBoost Classifier',
      score: agent4Score,
      status: getStatus(agent4Score),
      icon: '🧠',
      note: agent4Score >= 70 ? 'Transaction pattern within safety envelope' : 'High deviation velocity from historical baseline',
    },
    {
      name: 'LLM Reasoning Engine',
      model: 'LLM Reasoning',
      score: agent5Score,
      status: getStatus(agent5Score),
      icon: '💬',
      note: agent5Score >= 70 ? 'Consensus synthesized: Risk Nominal' : 'Multi-vector threat signature identified: Interdiction required',
    },
  ];
}

/**
 * High-Level API Wrappers with seamless fallback for flawless offline hackathon demo
 */
export async function loginUser({ username, password, cyberous_enabled, behavior_data }) {
  try {
    const res = await api.post('/api/login', {
      username,
      password,
      cyberous_enabled,
      behavior_data,
    });
    return res.data;
  } catch (err) {
    // If backend returns real 401 or 403 HTTP error from real server, rethrow
    if (err.response && (err.response.status === 401 || err.response.status === 403)) {
      throw err;
    }

    // Fallback simulation:
    const uname = (username || '').trim().toLowerCase();
    const isAttacker = uname.includes('attack') || uname.includes('bot');

    if (!password || (uname !== 'alice' && uname !== 'attacker' && !uname.includes('user'))) {
      if (password !== 'password123' && password !== 'admin' && password !== 'pass') {
        const error = new Error('Invalid credentials');
        error.status = 401;
        throw error;
      }
    }

    if (cyberous_enabled && isAttacker) {
      const agents = generateAgentsPipeline({ username, cyberous_enabled, behavior_data, action: 'login' });
      const avgScore = Math.round(agents.reduce((acc, a) => acc + a.score, 0) / agents.length);
      
      const error = new Error('Account frozen. OTP verification required.');
      error.status = 403;
      error.data = {
        frozen: true,
        freeze_reason: 'Hostile biometrics & robotic input profile detected by CYBEROUS 5-Agent Pipeline (Trust Score: ' + avgScore + '/100).',
        agents,
      };
      throw error;
    }

    const agents = generateAgentsPipeline({ username, cyberous_enabled, behavior_data, action: 'login' });
    const avgScore = cyberous_enabled ? Math.round(agents.reduce((acc, a) => acc + a.score, 0) / agents.length) : 98;

    return {
      token: 'jwt_mock_token_' + Math.random().toString(36).substring(2),
      username: username || 'alice',
      balance: 12450.0,
      trust_score: avgScore,
      agents,
    };
  }
}

export async function executeTransfer({ amount, recipient, pin }) {
  try {
    const res = await api.post('/api/transfer', { amount: Number(amount), recipient, pin });
    return res.data;
  } catch (err) {
    if (err.response && err.response.status >= 400 && err.response.status < 500) {
      return err.response.data;
    }

    // Fallback simulation
    const cyberous_enabled = localStorage.getItem('cyberous_enabled') !== 'false';
    const numAmount = Number(amount);
    const currentBalance = parseFloat(localStorage.getItem('balance') || '12450.00');

    const agents = generateAgentsPipeline({
      username: localStorage.getItem('username') || 'alice',
      cyberous_enabled,
      action: 'transfer',
      amount: numAmount,
      recipient,
    });

    let decision = 'grant';
    let explanation = 'Transaction cleared by behavioral AI verification.';

    if (cyberous_enabled) {
      if (numAmount > 50000 || (recipient || '').toLowerCase().includes('hacker') || (recipient || '').toLowerCase().includes('dark')) {
        decision = 'freeze';
        explanation = 'CRITICAL ANOMALY: Out-of-bounds transfer velocity and suspicious counterparty routing. Interdiction triggered to prevent fund exfiltration.';
      } else if (numAmount > 8000) {
        decision = 'verify';
        explanation = 'ELEVATED RISK: Transfer amount deviates significantly from 90-day moving average. Step-up biometrics / OTP required.';
      }
    }

    const new_balance = decision === 'grant' ? Math.max(0, currentBalance - numAmount) : currentBalance;

    return {
      decision,
      explanation,
      new_balance,
      agents,
    };
  }
}

export async function verifyOtp({ otp }) {
  try {
    const res = await api.post('/api/verify-otp', { otp });
    return res.data;
  } catch (err) {
    if (err.response && err.response.data) {
      return err.response.data;
    }
    // Fallback OTP validation: accept valid 6-digit number or 123456
    if (otp && otp.length === 6) {
      return {
        success: true,
        new_token: 'jwt_verified_token_' + Math.random().toString(36).substring(2),
      };
    }
    return {
      success: false,
      message: 'Invalid OTP code. Try 123456.',
    };
  }
}

export async function fetchTransactions() {
  try {
    const res = await api.get('/api/transactions');
    return res.data;
  } catch (err) {
    // Fallback recent ledger
    return {
      transactions: [
        { id: 'tx-901', type: 'credit', amount: 3500.00, recipient: 'Apex Global Salary Deposit', timestamp: 'Today, 09:14 AM' },
        { id: 'tx-902', type: 'debit', amount: 149.99, recipient: 'Neural Cloud GPU Cluster', timestamp: 'Yesterday, 04:32 PM' },
        { id: 'tx-903', type: 'debit', amount: 48.50, recipient: 'Blue Bottle Artisanal Cafe', timestamp: 'Oct 23, 11:20 AM' },
        { id: 'tx-904', type: 'credit', amount: 1200.00, recipient: 'Quantum Staking Dividend', timestamp: 'Oct 21, 02:45 PM' },
        { id: 'tx-905', type: 'debit', amount: 820.00, recipient: 'Aether Shield Insurance', timestamp: 'Oct 18, 08:10 AM' },
      ],
    };
  }
}

export async function fetchTrustHistory() {
  try {
    const res = await api.get('/api/trust-history');
    return res.data;
  } catch (err) {
    // Fallback timeline
    return {
      history: [
        { login_time: 'Oct 18', score: 88 },
        { login_time: 'Oct 19', score: 92 },
        { login_time: 'Oct 20', score: 85 },
        { login_time: 'Oct 21', score: 94 },
        { login_time: 'Oct 22', score: 91 },
        { login_time: 'Oct 23', score: 89 },
        { login_time: 'Oct 24', score: 95 },
      ],
    };
  }
}

export async function fetchAuditLogs() {
  try {
    const res = await api.get('/api/audit-logs');
    return res.data;
  } catch (err) {
    // Fallback audit logs
    return {
      logs: [
        { id: 1, event_type: 'LOGIN_SUCCESS', username: 'naren', details: 'Successful login from 127.0.0.1', timestamp: 'Today, 09:14 AM', severity: 'info' },
        { id: 2, event_type: 'TRANSFER_GRANTED', username: 'naren', details: 'Transfer of ₹250.00 to Bob Martinez approved', timestamp: 'Today, 09:30 AM', severity: 'info' },
      ],
    };
  }
}

export default api;
