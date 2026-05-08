import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, BarChart2, Clock, Footprints, TrendingUp, Timer, Award, Flame, Shield, Sparkles } from 'lucide-react';
import { getToday, getWeeklyAverages, getUserProfile, getSessionHistory } from '../utils/data';

const Home = () => {
  const navigate = useNavigate();
  const profile = getUserProfile();
  const sessions = getSessionHistory();
  const [stats, setStats] = useState({ sedHours: 0, avgSteps: 0, score: 0, streak: 0, calories: 0 });

  useEffect(() => {
    const today = getToday();
    const avgs = getWeeklyAverages();
    const wakingSed = today.hours.filter(h => h.hour >= 6).reduce((s, h) => s + h.sedentaryMinutes, 0);
    setStats({
      sedHours: Math.round(wakingSed / 60 * 10) / 10,
      avgSteps: avgs.avgSteps,
      score: avgs.avgScore,
      streak: Math.round(today.summary.longestSedentaryStreak / 60 * 10) / 10,
      calories: today.summary.calories,
    });
  }, []);

  return (
    <section className="section active">
      <div className="hero-container">
        <div className="hero-badge">
          <span className="pulse-dot"></span>
          Intelligent Workplace Wellness
        </div>
        <h1 className="hero-title">Welcome back, {profile.name.split(' ')[0]} 👋</h1>
        <p className="hero-subtitle">
          Real-time posture and sedentary behavior detection. Track movement patterns, assess health risks, and maintain peak productivity with AI-powered insights.
        </p>
        <div className="hero-stats">
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#ef4444' }}>{stats.sedHours}h</div>
            <div className="stat-label"><Clock size={14} style={{ marginRight: 4 }} />Sedentary Today</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#10b981' }}>{stats.avgSteps.toLocaleString()}</div>
            <div className="stat-label"><Footprints size={14} style={{ marginRight: 4 }} />Avg Daily Steps</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#4f46e5' }}>{stats.score}</div>
            <div className="stat-label"><TrendingUp size={14} style={{ marginRight: 4 }} />Health Score</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: '#f59e0b' }}>{stats.streak}h</div>
            <div className="stat-label"><Timer size={14} style={{ marginRight: 4 }} />Longest Streak</div>
          </div>
        </div>
        <div>
          <button className="btn btn-primary" onClick={() => navigate('/monitor')}><Activity size={18} /> Start Monitoring</button>
          <button className="btn btn-outline" style={{ marginLeft: '0.75rem' }} onClick={() => navigate('/dashboard')}><BarChart2 size={18} /> View Analytics</button>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid-4" style={{ marginTop: '2rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#4f46e5', marginBottom: 6 }}><Award size={16} /> Level</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Outfit' }}>{profile.level}</div>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{profile.levelTitle}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#f59e0b', marginBottom: 6 }}><Flame size={16} /> Streak</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Outfit' }}>{profile.streak} days</div>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Consecutive active</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#10b981', marginBottom: 6 }}><Shield size={16} /> Posture</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Outfit' }}>{profile.avgPostureScore}/100</div>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>30-day average</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#ec4899', marginBottom: 6 }}><Sparkles size={16} /> Points</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, fontFamily: 'Outfit' }}>{profile.points.toLocaleString()}</div>
          <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>Total earned</div>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div style={{ fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><Activity size={16} /> Recent Monitoring Sessions</div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>Date</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>Duration</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>Avg Posture</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>Breaks</th>
                <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: 600 }}>Peak Sedentary</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s, i) => (
                <tr key={i} style={{ borderBottom: '1px solid #f8fafc' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 500 }}>{s.date}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace' }}>{s.duration}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '3px 10px', borderRadius: 8, fontSize: '0.8rem', fontWeight: 600, backgroundColor: s.avgPosture >= 80 ? '#d1fae5' : s.avgPosture >= 60 ? '#fef3c7' : '#fee2e2', color: s.avgPosture >= 80 ? '#10b981' : s.avgPosture >= 60 ? '#f59e0b' : '#ef4444' }}>
                      {s.avgPosture}/100
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', fontWeight: 600 }}>{s.breaks}</td>
                  <td style={{ padding: '10px 12px', fontFamily: 'monospace', color: '#64748b' }}>{s.peakSedentary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default Home;
