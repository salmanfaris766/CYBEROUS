import React from 'react';
import { motion } from 'motion/react';

export default function CyberousToggle({ enabled, onToggle, showLabel = true, size = 'normal' }) {
  const isSmall = size === 'small';

  return (
    <div
      id="cyberous-toggle-container"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: isSmall ? '8px' : '12px',
        padding: isSmall ? '4px 10px' : '6px 14px',
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        borderRadius: '30px',
        userSelect: 'none',
        cursor: 'pointer',
        boxShadow: enabled
          ? '0 0 20px rgba(252, 143, 143, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.2)'
          : '0 4px 12px rgba(0, 0, 0, 0.2)',
        transition: 'all 0.3s ease',
      }}
      onClick={() => onToggle(!enabled)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggle(!enabled);
        }
      }}
    >
      {showLabel && (
        <span
          style={{
            fontFamily: 'Space Grotesk, sans-serif',
            fontWeight: 700,
            fontSize: isSmall ? '12px' : '13px',
            color: '#FFFFFF',
            letterSpacing: '0.02em',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <span>🛡️</span> CYBEROUS
        </span>
      )}

      {/* Switch Track */}
      <div
        id="cyberous-toggle-track"
        style={{
          width: isSmall ? '40px' : '52px',
          height: isSmall ? '22px' : '28px',
          borderRadius: '16px',
          padding: '2px',
          background: enabled
            ? 'linear-gradient(135deg, #FC8F8F 0%, #B44446 100%)'
            : 'rgba(255, 255, 255, 0.18)',
          boxShadow: enabled
            ? '0 0 14px rgba(252, 143, 143, 0.5), inset 0 1px 2px rgba(0,0,0,0.2)'
            : 'inset 0 1px 3px rgba(0,0,0,0.4)',
          position: 'relative',
          transition: 'background 0.3s ease, box-shadow 0.3s ease',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Switch Knob */}
        <motion.div
          id="cyberous-toggle-knob"
          animate={{
            x: enabled ? (isSmall ? 18 : 24) : 2,
          }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          style={{
            width: isSmall ? '18px' : '22px',
            height: isSmall ? '18px' : '22px',
            borderRadius: '50%',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {enabled && (
            <div
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: '#22c55e',
                boxShadow: '0 0 6px #22c55e',
              }}
            />
          )}
        </motion.div>
      </div>

      <span
        style={{
          fontFamily: 'Space Grotesk, sans-serif',
          fontWeight: 800,
          fontSize: isSmall ? '11px' : '12px',
          color: enabled ? '#FC8F8F' : '#DFD9D8',
          letterSpacing: '0.05em',
          minWidth: '26px',
          textShadow: enabled ? '0 0 8px rgba(252, 143, 143, 0.6)' : 'none',
          transition: 'color 0.25s ease',
        }}
      >
        {enabled ? 'ON' : 'OFF'}
      </span>
    </div>
  );
}
