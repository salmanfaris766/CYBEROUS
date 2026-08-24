import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';

const DEFAULT_AGENTS = [
  { name: 'Device Fingerprint', model: 'Logistic Regression', score: 92, status: 'pass', note: 'Hardware & TLS nominal' },
  { name: 'Keystroke Dynamics', model: 'Isolation Forest', score: 88, status: 'pass', note: 'Flight timings match baseline' },
  { name: 'Mouse Kinetics', model: 'One-Class SVM', score: 94, status: 'pass', note: 'Biological trajectory jitter' },
  { name: 'Context Anomaly', model: 'XGBoost Classifier', score: 90, status: 'pass', note: 'Transaction patterns safe' },
  { name: 'LLM Reasoning', model: 'LLM Reasoning', score: 91, status: 'pass', note: 'Consensus: Risk Nominal' },
];

export default function PipelineViz({ agents = null, title = 'Cyberous 5-Agent Interdiction Engine', replayKey = 0 }) {
  const [pipelineData, setPipelineData] = useState([]);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    let sourceAgents = agents;
    if (!sourceAgents || sourceAgents.length === 0) {
      try {
        const stored = sessionStorage.getItem('login_agents');
        if (stored) {
          sourceAgents = JSON.parse(stored);
        }
      } catch (e) {
        console.warn('Failed parsing login_agents', e);
      }
    }
    const finalAgents = sourceAgents && sourceAgents.length === 5 ? sourceAgents : DEFAULT_AGENTS;
    setPipelineData(finalAgents);
    setActiveStep(0);

    // Sequential lighting timer
    const interval = setInterval(() => {
      setActiveStep((prev) => {
        if (prev < 5) return prev + 1;
        clearInterval(interval);
        return 5;
      });
    }, 450);

    return () => clearInterval(interval);
  }, [agents, replayKey]);

  const getScoreColor = (score) => {
    if (score >= 70) return '#FC8F8F'; // Coral primary
    if (score >= 40) return '#FBBF24'; // Amber
    return '#FF4757'; // Red
  };

  const getStatusBadge = (agent, isLit) => {
    if (!isLit) return { label: 'WAITING', bg: 'rgba(255,255,255,0.06)', color: '#9CA3AF', border: 'rgba(255,255,255,0.1)' };
    if (agent.status === 'done') return { label: 'DONE', bg: 'rgba(252, 143, 143, 0.15)', color: '#FC8F8F', border: 'rgba(252, 143, 143, 0.4)' };
    if (agent.status === 'verify') return { label: 'VERIFY', bg: 'rgba(251, 191, 36, 0.15)', color: '#FBBF24', border: 'rgba(251, 191, 36, 0.4)' };
    if (agent.status === 'alert') return { label: 'ALERT', bg: 'rgba(255, 71, 87, 0.2)', color: '#FF4757', border: 'rgba(255, 71, 87, 0.5)' };
    return { label: 'DONE', bg: 'rgba(252, 143, 143, 0.15)', color: '#FC8F8F', border: 'rgba(252, 143, 143, 0.4)' };
  };

  return (
    <div
      id="cyberous-pipeline-card"
      className="glass-panel"
      style={{
        width: '100%',
        padding: '24px 28px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Header bar with live pulse */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '22px',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h3
            id="pipeline-header-title"
            style={{
              fontFamily: 'Space Grotesk, sans-serif',
              fontWeight: 700,
              fontSize: '18px',
              color: '#FFFFFF',
              letterSpacing: '-0.01em',
            }}
          >
            {title}
          </h3>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '20px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              fontSize: '12px',
              color: '#DFD9D8',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: activeStep >= 5 ? '#22c55e' : '#FC8F8F',
                boxShadow: activeStep >= 5 ? '0 0 8px #22c55e' : '0 0 8px #FC8F8F',
                display: 'inline-block',
              }}
              className={activeStep >= 5 ? 'animate-pulse-green' : 'animate-pulse-amber'}
            />
            <span style={{ fontWeight: 600, fontFamily: 'Space Grotesk, sans-serif' }}>
              {activeStep >= 5 ? 'PIPELINE ACTIVE' : `INSPECTING AGENT ${Math.min(activeStep + 1, 5)}/5...`}
            </span>
          </div>
        </div>
      </div>

      {/* 5-Agent Horizontal Flow Grid */}
      <div
        id="pipeline-agents-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px',
          position: 'relative',
        }}
      >
        {pipelineData.map((agent, index) => {
          const isLit = index <= activeStep;
          const scoreColor = getScoreColor(agent.score);
          const badge = getStatusBadge(agent, isLit);

          return (
            <React.Fragment key={agent.name + index}>
              <motion.div
                id={`pipeline-agent-card-${index}`}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{
                  opacity: isLit ? 1 : 0.45,
                  y: 0,
                  scale: isLit ? 1 : 0.98,
                }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.12,
                  type: 'spring',
                  stiffness: 300,
                  damping: 24,
                }}
                style={{
                  position: 'relative',
                  background: isLit
                    ? agent.score < 40
                      ? 'rgba(255, 71, 87, 0.09)'
                      : 'rgba(255, 255, 255, 0.08)'
                    : 'rgba(255, 255, 255, 0.02)',
                  backdropFilter: 'blur(16px)',
                  border: isLit
                    ? `1px solid ${agent.score < 40 ? 'rgba(255, 71, 87, 0.5)' : 'rgba(252, 143, 143, 0.3)'}`
                    : '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '16px',
                  padding: '16px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  minHeight: '190px',
                  boxShadow: isLit
                    ? agent.score < 40
                      ? '0 0 24px rgba(255, 71, 87, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
                      : '0 8px 24px rgba(0, 0, 0, 0.3), 0 0 15px rgba(252, 143, 143, 0.15)'
                    : 'none',
                  transition: 'all 0.35s ease',
                }}
              >
                {/* Agent Top Row: Icon & Status Badge */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      border: '1px solid rgba(255, 255, 255, 0.15)',
                    }}
                  >
                    <span style={{ fontSize: '18px' }}>●</span>
                  </div>

                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      fontFamily: 'Space Grotesk, sans-serif',
                      padding: '3px 8px',
                      borderRadius: '10px',
                      background: badge.bg,
                      color: badge.color,
                      border: `1px solid ${badge.border}`,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {badge.label}
                  </span>
                </div>

                {/* Agent Title & Model Info */}
                <div>
                  <div
                    style={{
                      fontFamily: 'Space Grotesk, sans-serif',
                      fontWeight: 700,
                      fontSize: '14px',
                      color: '#FFFFFF',
                      lineHeight: '1.25',
                      marginBottom: '4px',
                    }}
                  >
                    {agent.name}
                  </div>
                  <div
                    style={{
                      fontSize: '11px',
                      color: '#FC8F8F',
                      fontFamily: 'Inter, sans-serif',
                      fontWeight: 500,
                      marginBottom: '6px',
                    }}
                  >
                    {agent.latency_ms}ms latency
                  </div>
                </div>

                {/* Score & Insight description */}
                <div style={{ borderTop: '1px solid rgba(255, 255, 255, 0.08)', paddingTop: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '11px', color: '#DFD9D8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                      Trust Index
                    </span>
                    <span
                      className="tabular-nums font-heading"
                      style={{
                        fontSize: '20px',
                        fontWeight: 800,
                        color: isLit ? scoreColor : '#DFD9D8',
                        textShadow: isLit ? `0 0 10px ${scoreColor}80` : 'none',
                      }}
                    >
                      {isLit && agent.score !== null ? agent.score : '--'}
                      <span style={{ fontSize: '11px', fontWeight: 500, color: 'rgba(255,255,255,0.4)', marginLeft: '2px' }}>
                        /100
                      </span>
                    </span>
                  </div>

                  {agent.insight && isLit && (
                    <p
                      style={{
                        fontSize: '10.5px',
                        color: 'rgba(223, 217, 216, 0.8)',
                        marginTop: '6px',
                        lineHeight: '1.3',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {agent.insight}
                    </p>
                  )}
                </div>
              </motion.div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Signal flow footer line */}
      <div
        style={{
          marginTop: '18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingTop: '12px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '11.5px',
          color: 'rgba(223, 217, 216, 0.7)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>Telemetry Stream:</span>
          <span style={{ color: '#FC8F8F', fontFamily: 'monospace' }}>
            {activeStep >= 5 ? 'CONTINUOUS REAL-TIME POLLING' : 'INTERLOCKED SYNCHRONIZING'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '14px' }}>
          <span style={{ color: '#FC8F8F' }}>● Done</span>
          <span style={{ color: '#FBBF24' }}>● Verify</span>
          <span style={{ color: '#FF4757' }}>● Alert</span>
        </div>
      </div>
    </div>
  );
}
