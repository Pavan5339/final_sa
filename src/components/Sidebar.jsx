import { NavLink, useNavigate } from 'react-router-dom';
import { useMonitoring } from '../context/MonitoringContext';
import { 
  Home, User, Activity, LayoutDashboard, HeartPulse, 
  Trophy, AlertTriangle, Lightbulb, LogOut, ActivitySquare, Clock, 
  BarChart3, Shield, Sparkles
} from 'lucide-react';

const Sidebar = () => {
  const { started, sedentarySeconds, formatTime, postureScore } = useMonitoring();
  const navigate = useNavigate();

  const sections = [
    {
      label: null,
      links: [
        { to: '/hero', icon: <Home size={20} />, label: 'Home' },
      ]
    },
    {
      label: 'Monitor',
      links: [
        { to: '/monitor', icon: <Activity size={20} />, label: 'Live Monitor' },
        { to: '/dashboard', icon: <BarChart3 size={20} />, label: 'Dashboard' },
      ]
    },
    {
      label: 'Health',
      links: [
        { to: '/risk', icon: <Shield size={20} />, label: 'Risk Assessment' },
        { to: '/insights', icon: <Sparkles size={20} />, label: 'AI Insights' },
        { to: '/wellness', icon: <HeartPulse size={20} />, label: 'Wellness Hub' },
      ]
    },
    {
      label: 'Engage',
      links: [
        { to: '/rewards', icon: <Trophy size={20} />, label: 'Rewards' },
        { to: '/profile', icon: <User size={20} />, label: 'My Profile' },
      ]
    },
  ];

  return (
    <nav id="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">
          <ActivitySquare color="white" size={20} />
        </div>
        <span className="logo-text">Active Pulse</span>
      </div>
      
      <div className="nav-links" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1 }}>
        {sections.map((section, si) => (
          <div key={si}>
            {section.label && (
              <div style={{
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: 'var(--text-tertiary)',
                padding: '1rem 1rem 0.4rem',
                marginTop: si > 0 ? '0.25rem' : 0,
              }}>
                {section.label}
              </div>
            )}
            {section.links.map((link) => (
              <NavLink 
                key={link.to} 
                to={link.to} 
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                style={{ textDecoration: 'none' }}
              >
                <span className="nav-icon">{link.icon}</span>
                <span className="nav-label">{link.label}</span>
                {link.to === '/monitor' && started && (
                  <span style={{ marginLeft: 'auto', width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 6px rgba(16,185,129,0.5)', animation: 'pulse 2s infinite' }}></span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </div>

      {/* Persistent monitoring mini-card */}
      {started && (
        <div 
          onClick={() => navigate('/monitor')}
          style={{
            margin: '0 0 1rem',
            padding: '12px',
            borderRadius: 12,
            backgroundColor: '#f0fdf4',
            border: '1px solid #bbf7d0',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <span className="pulse-dot" style={{ backgroundColor: '#10b981', width: 6, height: 6 }}></span>
            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Monitoring</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <div>
              <div style={{ fontSize: '0.6rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={9} /> Sitting</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'Outfit', color: sedentarySeconds > 1800 ? '#ef4444' : '#0f172a', lineHeight: 1.2 }}>
                {formatTime(sedentarySeconds)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.6rem', color: '#64748b' }}>Posture</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, fontFamily: 'Outfit', color: postureScore >= 70 ? '#10b981' : '#ef4444', lineHeight: 1.2 }}>
                {postureScore}
              </div>
            </div>
          </div>
        </div>
      )}
      
      <div className="sidebar-footer">
        <button className="btn btn-outline" style={{ width: '100%', marginBottom: '0.75rem', justifyContent: 'center', fontSize: '0.8rem', padding: '0.6rem' }}>
          <LogOut size={15} /> Logout
        </button>
        <p>Active Pulse v3.0</p>
      </div>
    </nav>
  );
};

export default Sidebar;
