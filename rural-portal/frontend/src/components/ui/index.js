// src/components/ui/index.js
import React, { forwardRef, useState } from 'react';
import { Loader, AlertCircle, Search, Plus } from 'lucide-react';
import { useRipple } from '../../hooks/useAnimations';
import clsx from 'clsx';

/* ── Button with ripple ─────────────────────────────────────── */
export const Button = forwardRef(({
  children, variant = 'primary', size = 'md', loading, icon,
  className, onClick, style, ...props
}, ref) => {
  const [ripples, addRipple] = useRipple();

  const variantClass = {
    primary: 'btn-primary',
    lime:    'btn-lime',
    outline: 'btn-outline',
    ghost:   'btn-ghost',
    danger:  'btn-danger',
  }[variant] || 'btn-primary';

  const sizeClass = { sm: 'btn-sm', md: '', lg: 'btn-lg', icon: 'btn-icon' }[size] || '';

  const handleClick = (e) => {
    addRipple(e);
    onClick?.(e);
  };

  return (
    <button
      ref={ref}
      className={clsx('btn', variantClass, sizeClass, className)}
      onClick={handleClick}
      style={{ position: 'relative', overflow: 'hidden', ...style }}
      {...props}
    >
      {/* Ripple effects */}
      {ripples.map((r) => (
        <span key={r.id} style={{
          position: 'absolute', left: r.x, top: r.y,
          width: r.size, height: r.size, borderRadius: '50%',
          background: 'rgba(255,255,255,0.3)',
          animation: 'ripple 0.6s ease-out forwards',
          pointerEvents: 'none',
        }}/>
      ))}
      {loading ? <Loader size={15} className="anim-spin" /> : icon}
      {children}
    </button>
  );
});
Button.displayName = 'Button';

/* ── Badge ──────────────────────────────────────────────────── */
export const Badge = ({ status, children, className }) => (
  <span className={clsx('badge', `badge-${status}`, className)}>
    {children}
  </span>
);

/* ── Status badge with dot ──────────────────────────────────── */
export const StatusBadge = ({ status }) => {
  const labels = {
    pending:     'Pending',
    in_review:   'In Review',
    in_progress: 'In Progress',
    resolved:    'Resolved',
    rejected:    'Rejected',
  };
  return <Badge status={status}>{labels[status] || status}</Badge>;
};

/* ── Skeleton loader ────────────────────────────────────────── */
export const Skeleton = ({ width, height, className, style }) => (
  <div className={clsx('skeleton', className)} style={{ width, height, ...style }} />
);

export const SkeletonCard = () => (
  <div className="card-static" style={{ overflow: 'hidden' }}>
    <Skeleton height={160} style={{ borderRadius: '20px 20px 0 0' }} />
    <div style={{ padding: '16px 20px 20px' }}>
      <Skeleton height={12} width="60%" style={{ marginBottom: 10 }} />
      <Skeleton height={18} width="90%" style={{ marginBottom: 8 }} />
      <Skeleton height={14} width="75%" style={{ marginBottom: 16 }} />
      <Skeleton height={10} width="40%" />
    </div>
  </div>
);

/* ── Spinner ────────────────────────────────────────────────── */
export const Spinner = ({ size = 24, color = 'var(--forest)', style }) => (
  <div style={{
    width: size, height: size, borderRadius: '50%',
    border: `3px solid ${color}22`,
    borderTopColor: color,
    animation: 'spin 0.75s linear infinite',
    ...style,
  }} />
);

/* ── Full page loader ───────────────────────────────────────── */
export const PageLoader = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'var(--cream)', gap: 16,
  }}>
    <div style={{
      width: 48, height: 48, borderRadius: '14px',
      background: 'var(--forest)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      animation: 'float 2s ease-in-out infinite',
    }}>
      <span style={{ fontSize: 24 }}>🌿</span>
    </div>
    <Spinner size={32} />
    <p style={{ color: 'var(--ink-60)', fontSize: 14 }}>Loading…</p>
  </div>
);

/* ── Empty state ────────────────────────────────────────────── */
export const EmptyState = ({
  icon: Icon = Search,
  emoji,
  title = 'Nothing here yet',
  description,
  action,
}) => (
  <div style={{
    textAlign: 'center', padding: '60px 20px',
    animation: 'fadeInUp 0.4s ease both',
  }}>
    <div style={{
      width: 72, height: 72, borderRadius: '20px',
      background: 'var(--cream-dark)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      margin: '0 auto 20px',
      fontSize: emoji ? 32 : undefined,
    }}>
      {emoji || <Icon size={28} color="var(--ink-40)" />}
    </div>
    <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>{title}</h3>
    {description && (
      <p style={{ fontSize: 14, color: 'var(--ink-60)', maxWidth: 320, margin: '0 auto 20px', lineHeight: 1.6 }}>
        {description}
      </p>
    )}
    {action}
  </div>
);

/* ── Error state ────────────────────────────────────────────── */
export const ErrorState = ({ message, onRetry }) => (
  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
    <AlertCircle size={40} color="var(--danger)" style={{ margin: '0 auto 16px' }} />
    <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink)', marginBottom: 8 }}>Something went wrong</h3>
    <p style={{ fontSize: 14, color: 'var(--ink-60)', marginBottom: 20 }}>{message || 'Please try again'}</p>
    {onRetry && (
      <Button onClick={onRetry} variant="outline" size="sm">Try again</Button>
    )}
  </div>
);

/* ── Progress ring ──────────────────────────────────────────── */
export const ProgressRing = ({ value = 0, size = 60, stroke = 5, color = 'var(--lime)' }) => {
  const r = (size - stroke * 2) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} stroke="var(--border)" strokeWidth={stroke} fill="none"/>
      <circle cx={size/2} cy={size/2} r={r} stroke={color} strokeWidth={stroke} fill="none"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1s ease' }}/>
    </svg>
  );
};

/* ── AI chip ────────────────────────────────────────────────── */
export const AIChip = ({ label = 'AI', style }) => (
  <span style={{
    display: 'inline-flex', alignItems: 'center', gap: 4,
    padding: '2px 8px', borderRadius: 'var(--r-full)',
    background: 'var(--purple-bg)', color: 'var(--purple)',
    fontSize: 10, fontWeight: 700, letterSpacing: 0.4,
    ...style,
  }}>
    ✦ {label}
  </span>
);

/* ── Severity badge (1-10 score) ────────────────────────────── */
export const SeverityBadge = ({ score }) => {
  const color = score >= 8 ? 'var(--danger)' : score >= 5 ? 'var(--warning)' : 'var(--success)';
  const bg    = score >= 8 ? 'var(--danger-bg)' : score >= 5 ? 'var(--warning-bg)' : 'var(--success-bg)';
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 9px', borderRadius: 'var(--r-full)',
      background: bg, color, fontSize: 11, fontWeight: 700 }}>
      Severity {score}/10
    </span>
  );
};
