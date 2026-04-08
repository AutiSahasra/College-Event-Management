import React from 'react';
import { motion } from 'framer-motion';

const StatCard = ({ icon, label, value, trend, color = '#6366f1', delay = 0 }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      style={{
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(16px)',
        border: '1px solid var(--glass-border)',
        borderRadius: 16,
        padding: '20px 24px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
      }}
      whileHover={{
        y: -4,
        boxShadow: `0 20px 50px ${color}30`,
        borderColor: `${color}60`,
      }}
    >
      {/* Glow bg */}
      <div style={{
        position: 'absolute', top: -20, right: -20,
        width: 80, height: 80, borderRadius: '50%',
        background: color, opacity: 0.08, filter: 'blur(20px)',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 12,
          background: `${color}20`,
          border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color,
        }}>
          {icon}
        </div>
        {trend !== undefined && (
          <span style={{
            fontSize: 11, fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
            color: trend >= 0 ? '#4ade80' : '#f87171',
            background: trend >= 0 ? 'rgba(74,222,128,0.1)' : 'rgba(248,113,113,0.1)',
            padding: '3px 8px', borderRadius: 20,
          }}>
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>

      <div>
        <div style={{
          fontFamily: 'Syne, sans-serif',
          fontWeight: 800,
          fontSize: 28,
          color: 'var(--text-primary)',
          lineHeight: 1,
          marginBottom: 6,
        }}>
          {value}
        </div>
        <div style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: 13,
          color: 'var(--text-secondary)',
          fontWeight: 500,
        }}>
          {label}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
