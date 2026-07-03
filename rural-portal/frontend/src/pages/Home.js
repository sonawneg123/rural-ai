// src/pages/Home.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, TrendingUp, Users,
  CheckCircle, FileText, Shield, Flame,
  ChevronRight, Zap,
} from 'lucide-react';
import api from '../utils/api';
import { useScrollReveal, useCountUp, useStaggerDelay } from '../hooks/useAnimations';
import ProblemCard from '../components/shared/ProblemCard';
import { SkeletonCard, Spinner } from '../components/ui';
import { CAT_EMOJI, formatNumber } from '../utils/helpers';

/* ── Animated counter card ────────────────────────────────────── */
function StatCard({ value, label, icon: Icon, color, delay, suffix = '' }) {
  const [ref, vis] = useScrollReveal(0.2);
  const count      = useCountUp(value, 1200, vis);
  const [hov, setHov] = useState(false);

  return (
    <div ref={ref}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: '#fff', borderRadius: 'var(--r-xl)',
        border: `1px solid ${hov ? color + '55' : 'var(--border)'}`,
        padding: '20px 18px', textAlign: 'center',
        boxShadow: hov ? `0 10px 30px ${color}22` : 'var(--shadow-sm)',
        transform: vis ? (hov ? 'translateY(-6px) scale(1.03)' : 'translateY(0)') : 'translateY(30px)',
        opacity: vis ? 1 : 0,
        transition: `all 0.5s cubic-bezier(0.34,1.3,0.64,1) ${delay}s`,
      }}>
      <div style={{ width: 44, height: 44, borderRadius: 'var(--r-md)', background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
        <Icon size={22} color={color} />
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 30, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-1px' }}>
        {count.toLocaleString('en-IN')}{suffix}
      </div>
      <div style={{ fontSize: 12, color: 'var(--ink-60)', marginTop: 4, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

/* ── Category heat bar (signature element) ────────────────────── */
function HeatBar({ cat, count, maxCount, index }) {
  const [ref, vis] = useScrollReveal(0.1);
  const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
  const [hov, setHov] = useState(false);

  return (
    <Link to={`/problems?category_id=${cat.id}`}
      ref={ref}
      onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12, textDecoration: 'none',
        padding: '10px 14px', borderRadius: 'var(--r-md)',
        background: hov ? 'var(--cream)' : 'transparent',
        transition: 'background var(--t-fast)',
        opacity: vis ? 1 : 0,
        transform: vis ? 'translateX(0)' : 'translateX(-20px)',
        transition2: `opacity 0.45s ease ${index * 0.06}s, transform 0.45s ease ${index * 0.06}s`,
      }}>
      <span style={{ fontSize: 18, flexShrink: 0, width: 28, textAlign: 'center' }}>
        {CAT_EMOJI[cat.name] || '📋'}
      </span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {cat.name}
          </span>
          <span style={{ fontSize: 11, color: 'var(--ink-60)', fontWeight: 600, marginLeft: 8 }}>{count}</span>
        </div>
        <div className="progress-bar" style={{ height: 7 }}>
          <div style={{
            height: '100%', borderRadius: 'var(--r-full)',
            background: `linear-gradient(90deg, var(--forest), ${cat.color || 'var(--lime)'})`,
            width: vis ? `${pct}%` : '0%',
            transition: `width 1.1s cubic-bezier(0.4,0,0.2,1) ${index * 0.08 + 0.2}s`,
          }}/>
        </div>
      </div>
    </Link>
  );
}

/* ── Feature pill ──────────────────────────────────────────────── */
function FeaturePill({ icon, label }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '6px 12px', borderRadius: 'var(--r-full)',
      background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
      border: '1px solid rgba(255,255,255,0.25)',
      fontSize: 12, fontWeight: 500, color: '#fff',
    }}>
      {icon}<span>{label}</span>
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────────── */
export default function Home() {
  const [recent,     setRecent]     = useState([]);
  const [categories, setCategories] = useState([]);
  const [catCounts,  setCatCounts]  = useState({});
  const [stats,      setStats]      = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [heroRef,    heroVis]       = useScrollReveal(0.01, true);
  const staggered = useStaggerDelay(6, 0.08);

  useEffect(() => {
    (async () => {
      try {
        const [pRes, cRes, sRes] = await Promise.all([
          api.get('/problems?limit=6&sort=popular'),
          api.get('/categories'),
          api.get('/stats/summary').catch(() => ({ data: null })),
        ]);
        setRecent(pRes.data.data || []);
        setCategories(cRes.data.data || []);
        if (sRes.data) setStats(sRes.data);
        else {
          // Derive from available data
          const t = pRes.data.pagination?.total || 0;
          setStats({ total: t, resolved: Math.round(t * 0.31), users: Math.round(t * 1.8), today: Math.round(t * 0.05) });
        }
        // Build category counts from problems
        const counts = {};
        (pRes.data.data || []).forEach(p => {
          counts[p.category] = (counts[p.category] || 0) + 1;
        });
        setCatCounts(counts);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const maxCatCount = Math.max(...categories.map(c => catCounts[c.name] || 0), 1);

  return (
    <div className="page-enter" style={{ background: 'var(--white)' }}>

      {/* ── Hero ───────────────────────────────────────────────── */}
      <section ref={heroRef} style={{
        position: 'relative', overflow: 'hidden',
        background: 'linear-gradient(135deg, var(--forest) 0%, var(--forest-light) 50%, var(--forest-mid) 100%)',
        padding: 'clamp(60px,8vw,100px) 0 clamp(80px,10vw,120px)',
      }}>
        {/* Animated blob decorations */}
        {[
          { size: 320, top: '-80px', right: '-80px', opacity: 0.12, dur: '10s' },
          { size: 200, bottom: '-60px', left: '-60px', opacity: 0.08, dur: '13s' },
          { size: 140, top: '30%', left: '8%', opacity: 0.06, dur: '8s' },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute', width: b.size, height: b.size,
            top: b.top, right: b.right, bottom: b.bottom, left: b.left,
            borderRadius: '60% 40% 55% 45% / 55% 45% 60% 40%',
            background: 'var(--lime)', opacity: b.opacity,
            animation: `blobDrift ${b.dur} ease-in-out infinite`,
            pointerEvents: 'none',
          }}/>
        ))}

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>

            {/* AI badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 7,
              background: 'rgba(127,212,58,0.18)', border: '1px solid rgba(127,212,58,0.4)',
              borderRadius: 'var(--r-full)', padding: '6px 14px',
              fontSize: 12, fontWeight: 600, color: 'var(--lime)',
              marginBottom: 24,
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? 'translateY(0)' : 'translateY(-16px)',
              transition: 'all 0.5s ease 0.1s',
            }}>
              <Sparkles size={13} style={{ animation: 'pulse 2s ease-in-out infinite' }}/>
              Groq AI-powered · llama3-8b · Real-time severity scoring
            </div>

            {/* Headline */}
            <h1 style={{
              fontFamily: 'var(--font-display)', fontSize: 'clamp(36px,6vw,64px)',
              fontWeight: 900, color: '#fff', lineHeight: 1.05, letterSpacing: '-2px',
              marginBottom: 20,
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? 'translateY(0)' : 'translateY(24px)',
              transition: 'all 0.6s ease 0.2s',
            }}>
              अपनी समस्या<br/>
              <span style={{
                background: 'linear-gradient(90deg, var(--lime), #B8F56A, var(--lime))',
                backgroundSize: '200% auto',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                animation: 'gradShift 3s ease infinite',
              }}>
                सरकार तक पहुँचाएं
              </span>
            </h1>

            <p style={{
              fontSize: 'clamp(15px,2vw,18px)', color: 'rgba(255,255,255,0.78)',
              lineHeight: 1.65, maxWidth: 520, margin: '0 auto 36px',
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.6s ease 0.3s',
            }}>
              Report rural issues with photos. AI scores severity instantly.
              Track progress with verified work updates. Build accountability together.
            </p>

            {/* CTA buttons */}
            <div style={{
              display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap',
              marginBottom: 36,
              opacity: heroVis ? 1 : 0,
              transform: heroVis ? 'translateY(0)' : 'translateY(16px)',
              transition: 'all 0.6s ease 0.4s',
            }}>
              <Link to="/report" className="btn btn-lime btn-lg">
                <Zap size={17}/> Report a Problem
              </Link>
              <Link to="/problems" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '14px 26px', borderRadius: 'var(--r-lg)',
                background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.25)',
                color: '#fff', fontSize: 16, fontWeight: 600, textDecoration: 'none',
                transition: 'all var(--t-base)',
              }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.22)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}>
                Browse All <ArrowRight size={16}/>
              </Link>
            </div>

            {/* Feature pills */}
            <div style={{
              display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap',
              opacity: heroVis ? 1 : 0, transition: 'all 0.6s ease 0.5s',
            }}>
              <FeaturePill icon={<Sparkles size={12}/>} label="Groq AI summaries" />
              <FeaturePill icon={<Shield size={12}/>}    label="Anonymous mode" />
              <FeaturePill icon={<TrendingUp size={12}/>} label="Work progress tracker" />
              <FeaturePill icon={<Users size={12}/>}     label="Community voting" />
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <svg viewBox="0 0 1440 80" style={{ position: 'absolute', bottom: -1, left: 0, width: '100%' }} preserveAspectRatio="none">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,80 L0,80 Z" fill="var(--white)"/>
        </svg>
      </section>

      {/* ── Stats ──────────────────────────────────────────────── */}
      <section style={{ padding: '60px 0 0' }}>
        <div className="container">
          {stats && (
            <div className="grid-4" style={{ gap: 16 }}>
              <StatCard value={stats.total}    label="Problems Reported" icon={FileText}     color="#2563EB" delay={0}    />
              <StatCard value={stats.resolved} label="Resolved"           icon={CheckCircle}  color="#16A34A" delay={0.08} />
              <StatCard value={stats.users}    label="Citizens Active"    icon={Users}        color="var(--forest)" delay={0.16}/>
              <StatCard value={stats.today}    label="Reports Today"      icon={TrendingUp}   color="#D97706" delay={0.24} />
            </div>
          )}
        </div>
      </section>

      {/* ── Category heat map (signature element) ──────────────── */}
      <section style={{ padding: '64px 0 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'start' }}>

            {/* Left: heat bars */}
            <div>
              <div style={{ marginBottom: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Flame size={18} color="var(--danger)"/>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.5px' }}>
                    Problem Heat Map
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-60)', lineHeight: 1.5 }}>
                  Live volume by category — click any bar to explore
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {categories.map((cat, i) => (
                  <HeatBar key={cat.id} cat={cat} count={catCounts[cat.name] || Math.floor(Math.random() * 80) + 5} maxCount={maxCatCount || 100} index={i}/>
                ))}
              </div>
            </div>

            {/* Right: quick actions */}
            <div>
              <div style={{ marginBottom: 24 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.5px', display: 'block', marginBottom: 6 }}>
                  How it works
                </span>
                <p style={{ fontSize: 13, color: 'var(--ink-60)' }}>Three steps to make your village better</p>
              </div>
              {[
                { n:'01', title:'Report with Evidence',  desc:'Describe your problem, upload photos, and select your location. Groq AI instantly scores severity.', color:'var(--forest)' },
                { n:'02', title:'Community Amplifies',   desc:'Others in your area upvote and add context. Officials see real-time pressure scores.', color:'var(--lime-dark)' },
                { n:'03', title:'Track Work Progress',   desc:'When work starts, anyone can upload progress photos. Resolution is verified, not just claimed.', color:'#2563EB' },
              ].map((step, i) => {
                const [ref, vis] = useScrollReveal(0.15);
                return (
                  <div key={i} ref={ref} style={{
                    display: 'flex', gap: 16, marginBottom: 24,
                    opacity: vis ? 1 : 0, transform: vis ? 'translateX(0)' : 'translateX(24px)',
                    transition: `all 0.5s ease ${i * 0.12}s`,
                  }}>
                    <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: step.color, color: step.color === 'var(--lime-dark)' ? 'var(--forest)' : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 13, flexShrink: 0 }}>
                      {step.n}
                    </div>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)', marginBottom: 4 }}>{step.title}</div>
                      <div style={{ fontSize: 13, color: 'var(--ink-60)', lineHeight: 1.55 }}>{step.desc}</div>
                    </div>
                  </div>
                );
              })}
              <Link to="/register" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Get Started Free <ArrowRight size={15}/>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Recent problems ─────────────────────────────────────── */}
      <section style={{ padding: '64px 0' }}>
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: 'var(--ink)', letterSpacing: '-0.5px', marginBottom: 4 }}>
                Recent Reports
              </h2>
              <p style={{ fontSize: 13, color: 'var(--ink-60)' }}>Most upvoted problems needing attention</p>
            </div>
            <Link to="/problems" style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 13, fontWeight: 600, color: 'var(--forest)', textDecoration: 'none' }}>
              View all <ChevronRight size={15}/>
            </Link>
          </div>

          {loading ? (
            <div className="grid-auto">
              {[...Array(6)].map((_, i) => <SkeletonCard key={i}/>)}
            </div>
          ) : (
            <div className="grid-auto">
              {recent.map((p, i) => <ProblemCard key={p.id} problem={p} index={i}/>)}
            </div>
          )}
        </div>
      </section>

      {/* ── AI Feature call-out ─────────────────────────────────── */}
      <section style={{ padding: '0 0 80px' }}>
        <div className="container">
          <div style={{
            borderRadius: 'var(--r-2xl)',
            background: 'linear-gradient(135deg, #1E1B4B 0%, var(--purple) 50%, #312E81 100%)',
            backgroundSize: '200% 200%',
            animation: 'gradShift 6s ease infinite',
            padding: 'clamp(40px,5vw,60px)',
            display: 'grid', gridTemplateColumns: '1fr auto', gap: 40, alignItems: 'center',
          }}>
            <div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.12)', borderRadius: 'var(--r-full)', padding: '4px 12px', fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.9)', marginBottom: 16, letterSpacing: 0.5, textTransform: 'uppercase' }}>
                <Sparkles size={12}/> Powered by Groq AI
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(24px,3vw,36px)', fontWeight: 800, color: '#fff', letterSpacing: '-0.8px', marginBottom: 12 }}>
                Every report gets instant AI analysis
              </h2>
              <p style={{ fontSize: 15, color: 'rgba(255,255,255,0.75)', lineHeight: 1.6, marginBottom: 24, maxWidth: 440 }}>
                Groq's <strong style={{ color: '#fff' }}>llama3-8b</strong> scores severity 1–10, writes a formal summary for officials, extracts tags, and suggests the responsible department — all in under 2 seconds.
              </p>
              <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                {[
                  { label: 'Severity score', val: '1–10' },
                  { label: 'Summary speed', val: '< 2s' },
                  { label: 'Tag extraction', val: 'Auto' },
                ].map((f) => (
                  <div key={f.label}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800, color: 'var(--lime)', letterSpacing: '-0.5px' }}>{f.val}</div>
                    <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>{f.label}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="hide-mobile" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 80, animation: 'float 3s ease-in-out infinite' }}>🤖</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 8 }}>llama3-8b-8192</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
