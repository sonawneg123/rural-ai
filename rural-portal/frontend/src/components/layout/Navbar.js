// src/components/layout/Navbar.js
import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  Leaf, Menu, X, Bell, LogOut, LayoutDashboard,
  PlusCircle, FileText, Home, Shield, ChevronDown,
} from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAdmin, notifCount } = useAuth();
  const navigate  = useNavigate();
  const [open,      setOpen]      = useState(false);
  const [scrolled,  setScrolled]  = useState(false);
  const [userMenu,  setUserMenu]  = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setUserMenu(false);
  };

  const navLinks = [
    { to: '/',         label: 'Home',      icon: <Home size={14}/> },
    { to: '/problems', label: 'Problems',  icon: <FileText size={14}/> },
    ...(user ? [
      { to: '/report',   label: 'Report',   icon: <PlusCircle size={14}/> },
    ] : []),
    ...(isAdmin ? [
      { to: '/admin',    label: 'Admin',    icon: <LayoutDashboard size={14}/> },
    ] : []),
  ];

  return (
    <>
      <nav style={{
        position: 'sticky', top: 0, zIndex: 200,
        background: scrolled ? 'rgba(255,255,255,0.96)' : '#fff',
        borderBottom: `1px solid ${scrolled ? 'var(--border)' : 'transparent'}`,
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        boxShadow: scrolled ? 'var(--shadow-md)' : 'none',
        transition: 'all 0.3s ease',
      }}>
        <div className="container" style={{ display: 'flex', alignItems: 'center', height: 64 }}>

          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginRight: 32 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: 'linear-gradient(135deg, var(--forest), var(--forest-mid))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: 'var(--shadow-forest)',
              animation: 'float 4s ease-in-out infinite',
              flexShrink: 0,
            }}>
              <Leaf size={18} color={`var(--lime)`} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 16, color: 'var(--forest)', lineHeight: 1 }}>
                ग्रामीण पोर्टल
              </div>
              <div style={{ fontSize: 9, color: 'var(--ink-40)', letterSpacing: 1, textTransform: 'uppercase', marginTop: 1 }}>
                Rural Problems Portal
              </div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
            {navLinks.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'}
                style={({ isActive }) => ({
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '7px 14px', borderRadius: 'var(--r-md)',
                  textDecoration: 'none', fontSize: 14, fontWeight: isActive ? 600 : 500,
                  color: isActive ? 'var(--forest)' : 'var(--ink-60)',
                  background: isActive ? 'var(--sage-light)' : 'transparent',
                  transition: 'all var(--t-fast)',
                })}
                onMouseEnter={e => { if (!e.currentTarget.classList.contains('active')) e.currentTarget.style.background = 'var(--ink-08)'; e.currentTarget.style.color = 'var(--ink)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = ''; }}
              >
                {l.icon}{l.label}
              </NavLink>
            ))}
          </div>

          {/* Right area */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
            {user ? (
              <>
                {/* Notification bell */}
                <Link to="/notifications" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 38, height: 38, borderRadius: 'var(--r-md)', background: 'var(--ink-08)', textDecoration: 'none', transition: 'background var(--t-fast)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--ink-20)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--ink-08)'}>
                  <Bell size={17} color="var(--ink-60)" />
                  {notifCount > 0 && (
                    <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: '50%', background: 'var(--lime)', border: '2px solid #fff', animation: 'pulse 2s ease-in-out infinite' }}/>
                  )}
                </Link>

                {/* User menu */}
                <div style={{ position: 'relative' }}>
                  <button
                    onClick={() => setUserMenu(!userMenu)}
                    style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px', borderRadius: 'var(--r-md)', background: 'var(--ink-08)', border: 'none', cursor: 'pointer', transition: 'background var(--t-fast)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--ink-20)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--ink-08)'}
                  >
                    <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--forest), var(--forest-mid))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--lime)', fontSize: 13, fontWeight: 700 }}>
                      {user.name[0].toUpperCase()}
                    </div>
                    <span className="hide-mobile" style={{ fontSize: 13, fontWeight: 600, color: 'var(--ink)' }}>{user.name.split(' ')[0]}</span>
                    <ChevronDown size={13} color="var(--ink-60)" style={{ transform: userMenu ? 'rotate(180deg)' : 'none', transition: 'transform var(--t-fast)' }}/>
                  </button>

                  {userMenu && (
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setUserMenu(false)}/>
                      <div style={{
                        position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                        background: '#fff', borderRadius: 'var(--r-lg)', border: '1px solid var(--border)',
                        boxShadow: 'var(--shadow-xl)', minWidth: 200, zIndex: 20,
                        animation: 'scaleIn 0.18s cubic-bezier(0.34,1.56,0.64,1) both',
                        transformOrigin: 'top right',
                        overflow: 'hidden',
                      }}>
                        <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink)' }}>{user.name}</div>
                          <div style={{ fontSize: 11, color: 'var(--ink-60)' }}>{user.email}</div>
                          {isAdmin && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4, padding: '2px 8px', background: 'var(--sage-light)', color: 'var(--forest)', fontSize: 10, fontWeight: 700, borderRadius: 'var(--r-full)' }}>
                              <Shield size={10}/> Admin
                            </span>
                          )}
                        </div>
                        {[
                          { to: '/profile',       label: 'My Profile' },
                          { to: '/my-problems',   label: 'My Reports' },
                          { to: '/notifications', label: 'Notifications' },
                        ].map((item) => (
                          <Link key={item.to} to={item.to} onClick={() => setUserMenu(false)}
                            style={{ display: 'block', padding: '10px 16px', fontSize: 13, color: 'var(--ink)', textDecoration: 'none', transition: 'background var(--t-fast)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            {item.label}
                          </Link>
                        ))}
                        <div style={{ borderTop: '1px solid var(--border)', padding: '6px 8px' }}>
                          <button onClick={handleLogout}
                            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 10px', borderRadius: 'var(--r-md)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 13, fontWeight: 500, transition: 'background var(--t-fast)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--danger-bg)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <LogOut size={14}/> Logout
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="hide-mobile" style={{ display: 'flex', gap: 8 }}>
                <Link to="/login"    className="btn btn-ghost btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button className="btn btn-icon btn-ghost" onClick={() => setOpen(!open)}
              style={{ display: 'none' }}
              aria-label="Toggle menu">
              <span style={{ transition: 'transform 0.25s ease', display: 'flex', transform: open ? 'rotate(90deg)' : 'none' }}>
                {open ? <X size={20}/> : <Menu size={20}/>}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        <div style={{
          maxHeight: open ? '500px' : '0',
          overflow: 'hidden',
          transition: 'max-height 0.35s cubic-bezier(0.4,0,0.2,1)',
          borderTop: open ? '1px solid var(--border)' : 'none',
          background: '#fff',
        }}>
          <div style={{ padding: '12px 16px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} onClick={() => setOpen(false)}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 'var(--r-md)', textDecoration: 'none', fontSize: 15, fontWeight: 500, color: 'var(--ink)', transition: 'background var(--t-fast)' }}>
                {l.icon}{l.label}
              </Link>
            ))}
            {!user && (
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Link to="/login"    className="btn btn-outline" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setOpen(false)}>Login</Link>
                <Link to="/register" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setOpen(false)}>Register</Link>
              </div>
            )}
            {user && (
              <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 15, fontWeight: 500 }}>
                <LogOut size={15}/> Logout
              </button>
            )}
          </div>
        </div>
      </nav>
    </>
  );
}
