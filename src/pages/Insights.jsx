import { Lightbulb, Calendar, Footprints } from 'lucide-react';
import { generateInsights } from '../utils/data';

const Insights = () => {
  const insights = generateInsights();
  const breaks = ['09:00','10:00','11:00','12:30','14:00','15:00','16:00','17:30'];

  const microExercises = [
    { icon: '🧘', title: 'Desk Stretches', desc: 'Neck rolls, shoulder shrugs, and wrist circles. Takes 2 minutes, relieves tension.' },
    { icon: '🚶', title: 'Walk & Talk', desc: 'Take phone calls while walking. Even pacing adds 500+ steps per 10-min call.' },
    { icon: '⬆️', title: 'Stair Challenge', desc: 'Take stairs instead of elevator. 2 flights = 1 minute of moderate activity.' },
    { icon: '💧', title: 'Hydration Walk', desc: 'Use a small water bottle. Refill trips = forced movement breaks every 30–45 minutes.' },
  ];

  return (
    <section className="section active">
      <div className="section-header"><h1>Insights & Recommendations</h1><p>AI-powered analysis of your activity patterns</p></div>
      <div className="grid-2">
        <div>
          <div style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><Lightbulb size={18} /> Your Patterns</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {insights.map((ins, i) => (
              <div 
                key={i} 
                className="card" 
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('open-chatbot', { 
                    detail: `Tell me more about this insight: "${ins.title}" - ${ins.text}` 
                  }));
                }}
                style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer', transition: 'transform 0.2s', border: '1px solid transparent' }}
                onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = ins.color + '50'; }}
                onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'transparent'; }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 8, backgroundColor: ins.color + '20', color: ins.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontWeight: 700, fontSize: '0.85rem' }}>
                  {i + 1}
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{ins.title}</div>
                  <div style={{ fontSize: '0.85rem', color: '#475569' }}>{ins.text}</div>
                  <div style={{ fontSize: '0.7rem', color: ins.color, marginTop: 6, fontWeight: 600 }}>Click to ask AI ✨</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><Footprints size={18} /> Micro-Exercise Suggestions</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {microExercises.map((ex, i) => (
              <div key={i} className="card" style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ fontSize: '1.5rem' }}>{ex.icon}</div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{ex.title}</div>
                  <div style={{ fontSize: '0.85rem', color: '#475569' }}>{ex.desc}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ fontWeight: 700, margin: '24px 0 12px', display: 'flex', alignItems: 'center', gap: 6 }}><Calendar size={18} /> Suggested Break Schedule</div>
          <div className="card">
            {breaks.map((t, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 0', borderBottom: i < breaks.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, backgroundColor: '#d1fae5', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>🚶</div>
                <span style={{ fontSize: '0.9rem', color: '#475569' }}>{t} — 5 minute movement break</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Insights;
