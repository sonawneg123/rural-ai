// src/components/shared/ProblemCard.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ThumbsUp, Eye, Clock, Image, Sparkles, TrendingUp } from 'lucide-react';
import { useScrollReveal } from '../../hooks/useAnimations';
import { StatusBadge, SeverityBadge } from '../ui';
import { timeAgo } from '../../utils/helpers';

export default function ProblemCard({ problem, index = 0 }) {
  const [ref, visible]  = useScrollReveal(0.08);
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const hasVerifiedWork = problem.work_updates_count > 0;

  return (
    <div ref={ref} style={{
      opacity:    visible ? 1 : 0,
      transform:  visible ? 'translateY(0)' : 'translateY(28px)',
      transition: `opacity 0.5s ease ${Math.min(index * 0.07, 0.42)}s, transform 0.5s cubic-bezier(0.34,1.2,0.64,1) ${Math.min(index * 0.07, 0.42)}s`,
    }}>
      <Link to={`/problems/${problem.id}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          display: 'block', textDecoration: 'none',
          background: '#fff', borderRadius: 'var(--r-xl)',
          border: hovered ? '1px solid var(--sage)' : '1px solid var(--border)',
          boxShadow: hovered ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
          transform: hovered ? 'translateY(-5px) scale(1.01)' : 'translateY(0) scale(1)',
          transition: 'all 0.28s cubic-bezier(0.34,1.3,0.64,1)',
          overflow: 'hidden',
        }}>

        {/* Thumbnail */}
        <div style={{ position: 'relative', height: 168, overflow: 'hidden', background: 'var(--cream-dark)' }}>
          {problem.thumbnail && !imgError ? (
            <img src={problem.thumbnail} alt={problem.title}
              onError={() => setImgError(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover',
                transform: hovered ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 0.5s ease',
              }}/>
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontSize: 36 }}>{getCatEmoji(problem.category)}</div>
            </div>
          )}

          {/* Category badge */}
          <span style={{
            position: 'absolute', top: 10, left: 10,
            padding: '3px 10px', borderRadius: 'var(--r-full)',
            background: problem.category_color || 'var(--forest)',
            color: '#fff', fontSize: 10, fontWeight: 700,
            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
            transform: hovered ? 'translateY(-2px)' : 'none',
            transition: 'transform var(--t-base)',
          }}>
            {problem.category}
          </span>

          {/* Verified work badge */}
          {hasVerifiedWork && (
            <span style={{
              position: 'absolute', top: 10, right: 10,
              padding: '3px 9px', borderRadius: 'var(--r-full)',
              background: 'rgba(10,61,31,0.9)', backdropFilter: 'blur(8px)',
              color: 'var(--lime)', fontSize: 10, fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 4,
            }}>
              <TrendingUp size={10}/> Work logged
            </span>
          )}

          {/* Upvote count overlay */}
          <div style={{
            position: 'absolute', bottom: 10, right: 10,
            background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)',
            borderRadius: 'var(--r-full)', padding: '3px 9px',
            display: 'flex', alignItems: 'center', gap: 4,
            color: '#fff', fontSize: 11, fontWeight: 600,
          }}>
            <ThumbsUp size={11}/>{problem.upvotes}
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '14px 18px 18px' }}>
          {/* Status row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            <StatusBadge status={problem.status}/>
            {problem.ai_severity_score && (
              <SeverityBadge score={problem.ai_severity_score}/>
            )}
          </div>

          {/* Title */}
          <h3 style={{
            margin: '0 0 8px', fontSize: 15, fontWeight: 700,
            color: 'var(--ink)', lineHeight: 1.4,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {problem.title}
          </h3>

          {/* Groq AI summary */}
          {problem.ai_summary && (
            <div style={{
              background: 'var(--purple-bg)', borderRadius: 'var(--r-md)',
              padding: '7px 10px', marginBottom: 10,
              display: 'flex', gap: 6, alignItems: 'flex-start',
              transform: hovered ? 'translateX(2px)' : 'none',
              transition: 'transform var(--t-base)',
            }}>
              <Sparkles size={11} color="var(--purple)" style={{ flexShrink: 0, marginTop: 2 }}/>
              <span style={{ fontSize: 11, color: 'var(--purple)', lineHeight: 1.5, fontStyle: 'italic' }}>
                {problem.ai_summary.slice(0, 95)}…
              </span>
            </div>
          )}

          {/* Severity heat bar */}
          {problem.ai_severity_score && (
            <div style={{ marginBottom: 10 }}>
              <div className="progress-bar">
                <div style={{
                  height: '100%', borderRadius: 'var(--r-full)',
                  background: problem.ai_severity_score >= 8
                    ? 'linear-gradient(90deg, var(--danger), #FF6B6B)'
                    : problem.ai_severity_score >= 5
                      ? 'linear-gradient(90deg, var(--warning), #FFD700)'
                      : 'linear-gradient(90deg, var(--forest), var(--lime))',
                  width: visible ? `${problem.ai_severity_score * 10}%` : '0%',
                  transition: `width 1.2s cubic-bezier(0.4,0,0.2,1) ${Math.min(index * 0.07, 0.42) + 0.3}s`,
                  animation: 'heatPulse 3s ease-in-out infinite 1.5s',
                }}/>
              </div>
            </div>
          )}

          {/* AI tags */}
          {problem.ai_tags && (
            <div style={{ display: 'flex', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
              {problem.ai_tags.split(',').slice(0, 3).map((t, i) => (
                <span key={i} style={{
                  fontSize: 10, fontWeight: 600, padding: '2px 7px',
                  borderRadius: 'var(--r-full)', background: 'var(--surface-alt)',
                  color: 'var(--ink-60)',
                  animation: visible ? `scaleIn 0.35s ease ${0.5 + i * 0.06}s both` : 'none',
                }}>
                  {t.trim()}
                </span>
              ))}
            </div>
          )}

          {/* Location */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 12, fontSize: 12, color: 'var(--ink-60)' }}>
            <MapPin size={12}/>{problem.village}, {problem.district}, {problem.state}
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--forest)', color: 'var(--lime)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 700 }}>
                {problem.reporter_name?.[0] || '?'}
              </div>
              <span style={{ fontSize: 11, color: 'var(--ink-60)' }}>{problem.reporter_name}</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ fontSize: 11, color: 'var(--ink-40)', display: 'flex', alignItems: 'center', gap: 3 }}><Eye size={11}/>{problem.views}</span>
              <span style={{ fontSize: 11, color: 'var(--ink-40)', display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={11}/>{timeAgo(problem.created_at)}</span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

function getCatEmoji(cat) {
  const map = { 'Water Supply':'💧','Roads & Transport':'🛣️','Electricity':'⚡','Healthcare':'🏥','Education':'📚','Agriculture':'🌾','Sanitation':'🗑️','Connectivity':'📶','Public Safety':'🛡️','Govt Schemes':'🏛️' };
  return map[cat] || '📋';
}
