import { useState } from 'react';
import { User, Mail, Save, Award, ShoppingBag, BarChart3, Lightbulb, Shield, Star, Flame, Trophy, Calendar, Clock, Target, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getUserProfile, getWeeklyAverages } from '../utils/data';

const Profile = () => {
  const navigate = useNavigate();
  const profile = getUserProfile();
  const avgs = getWeeklyAverages();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [saved, setSaved] = useState(false);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const quickLinks = [
    { icon: <Award size={18} />, title: 'My Rewards', desc: `${profile.points} points earned`, path: '/rewards' },
    { icon: <ShoppingBag size={18} />, title: 'Wellness Hub', desc: 'Yoga, hydration & posture guides', path: '/wellness' },
    { icon: <BarChart3 size={18} />, title: 'Dashboard', desc: `Avg score: ${avgs.avgScore}/100`, path: '/dashboard' },
    { icon: <Lightbulb size={18} />, title: 'AI Insights', desc: 'Personalized recommendations', path: '/insights' },
  ];

  const overviewCards = [
    { label: 'Total Points', value: profile.points.toLocaleString(), icon: <Star size={16} />, color: '#4f46e5' },
    { label: 'Sessions', value: profile.totalSessions, icon: <Target size={16} />, color: '#10b981' },
    { label: 'Active Streak', value: `${profile.streak} days`, icon: <Flame size={16} />, color: '#f59e0b' },
    { label: 'Monitor Hours', value: profile.totalMonitorHours, icon: <Clock size={16} />, color: '#6366f1' },
    { label: 'Breaks Taken', value: profile.totalBreaks.toLocaleString(), icon: <Zap size={16} />, color: '#ec4899' },
    { label: 'Avg Posture', value: `${profile.avgPostureScore}/100`, icon: <Shield size={16} />, color: '#14b8a6' },
  ];

  const daysAgo = Math.round((Date.now() - new Date(profile.joinDate).getTime()) / 86400000);

  return (
    <section className="section active">
      <div className="section-header"><h1>My Profile</h1><p>Your account, stats, and achievements</p></div>

      {/* Profile Header Card */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: '1.5rem' }}>
        <div style={{ width: 72, height: 72, borderRadius: 18, background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 800, flexShrink: 0, boxShadow: '0 4px 16px rgba(79,70,229,0.3)' }}>
          {profile.avatar}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>{name}</div>
          <div style={{ color: '#64748b', fontSize: '0.9rem' }}>{profile.role} · {profile.department}</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.7rem', padding: '3px 10px', borderRadius: 10, backgroundColor: '#e0e7ff', color: '#4f46e5', fontWeight: 600 }}>Lv.{profile.level} {profile.levelTitle}</span>
            <span style={{ fontSize: '0.7rem', padding: '3px 10px', borderRadius: 10, backgroundColor: '#d1fae5', color: '#10b981', fontWeight: 600 }}>{profile.plan} Plan</span>
            <span style={{ fontSize: '0.7rem', padding: '3px 10px', borderRadius: 10, backgroundColor: '#fef3c7', color: '#f59e0b', fontWeight: 600 }}>
              <Calendar size={10} style={{ marginRight: 3 }} />Member for {daysAgo} days
            </span>
          </div>
        </div>
      </div>

      <div className="grid-2">
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Edit Profile */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><User size={16} /> Edit Profile</div>
            <div style={{ marginBottom: 12 }}>
              <label style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: 4 }}>Full Name</label>
              <input type="text" value={name} onChange={e => setName(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.9rem', fontFamily: 'Inter' }} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.8rem', color: '#64748b', display: 'block', marginBottom: 4 }}>Email</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: '10px 14px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: '0.9rem', fontFamily: 'Inter' }} />
            </div>
            <button className="btn btn-primary" onClick={handleSave} style={{ width: '100%' }}>
              {saved ? <><Save size={16} /> Saved!</> : <><Save size={16} /> Save Changes</>}
            </button>
          </div>

          {/* Quick Navigation */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 12 }}>Quick Navigation</div>
            {quickLinks.map((item, i) => (
              <div key={i} onClick={() => navigate(item.path)} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: i < quickLinks.length - 1 ? '1px solid #f1f5f9' : 'none', cursor: 'pointer', transition: 'all 0.15s' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4f46e5' }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{item.desc}</div>
                </div>
                <span style={{ color: '#94a3b8' }}>›</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Stats Overview */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 16 }}>Stats Overview</div>
            <div className="grid-3" style={{ gap: 12 }}>
              {overviewCards.map((s, i) => (
                <div key={i} style={{ textAlign: 'center', padding: 14, borderRadius: 12, backgroundColor: '#f8fafc', border: '1px solid #f1f5f9' }}>
                  <div style={{ color: s.color, marginBottom: 6 }}>{s.icon}</div>
                  <div style={{ fontSize: '1.3rem', fontWeight: 700, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><Trophy size={16} /> Badges Earned ({profile.badges.length})</div>
            <div className="grid-3" style={{ gap: 10 }}>
              {profile.badges.map((badge, i) => (
                <div key={i} style={{ textAlign: 'center', padding: '14px 8px', borderRadius: 12, backgroundColor: '#fefce8', border: '1px solid #fef08a', transition: 'transform 0.2s', cursor: 'default' }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{badge.icon}</div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0f172a' }}>{badge.name}</div>
                  <div style={{ fontSize: '0.6rem', color: '#94a3b8', marginTop: 2 }}>{badge.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Profile;
