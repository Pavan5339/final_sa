import { HeartPulse, Droplets, PersonStanding } from 'lucide-react';

const yogaPoses = [
  { icon: '🐱', title: 'Cat-Cow Stretch', desc: 'On hands and knees, alternate arching and rounding your back. Relieves spine tension.', tag: 'Easy · 2 min' },
  { icon: '🧒', title: "Child's Pose", desc: 'Kneel and stretch arms forward on the floor. Releases back, hip, and shoulder tension.', tag: 'Easy · 1 min' },
  { icon: '🔄', title: 'Seated Spinal Twist', desc: 'Sit and twist your torso gently. Can be done in a chair! Improves spinal mobility.', tag: 'Easy · 1 min' },
  { icon: '⛰️', title: 'Mountain Pose', desc: 'Stand tall, feet together, arms at sides. Focus on alignment and breathing.', tag: 'Easy · 1 min' },
  { icon: '🐕', title: 'Downward Dog', desc: 'Inverted V-shape. Stretches hamstrings, calves, and shoulders.', tag: 'Medium · 2 min' },
  { icon: '🦅', title: 'Eagle Arms', desc: 'Cross arms and wrap forearms. Opens upper back — perfect after long computer sessions.', tag: 'Easy · 1 min' },
];

const hydration = [
  { icon: '🥤', title: '8 Glasses Daily', desc: 'Aim for 2 liters of water per day. Set hourly reminders.' },
  { icon: '🍋', title: 'Infused Water', desc: 'Add lemon, cucumber, or mint to make water more appealing.' },
  { icon: '☕', title: 'Limit Caffeine', desc: 'For every cup of coffee, drink an extra glass of water.' },
];

const exercises = [
  { icon: '🔽', title: 'Chin Tucks', desc: 'Pull chin straight back. Hold 5 seconds, repeat 10x. Corrects forward head posture.', tag: 'Easy · 2 min' },
  { icon: '🧱', title: 'Wall Angels', desc: 'Stand with back against wall, slide arms up and down. Opens chest.', tag: 'Medium · 3 min' },
  { icon: '🤸', title: 'Chest Opener', desc: 'Clasp hands behind back, squeeze shoulder blades together. Counteracts desk posture.', tag: 'Easy · 1 min' },
  { icon: '🦵', title: 'Hip Flexor Stretch', desc: 'Kneel on one knee, push hips forward. Reverses hip tightness from sitting.', tag: 'Medium · 3 min' },
  { icon: '🌉', title: 'Glute Bridge', desc: 'Lie on back, knees bent, lift hips. Activates glutes that go dormant from sitting.', tag: 'Medium · 3 min' },
];

const WellnessHub = () => {
  return (
    <section className="section active">
      <div className="section-header"><h1>Wellness Hub</h1><p>Yoga, hydration, posture exercises & walk reminders</p></div>

      <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}><HeartPulse size={20} /> Yoga Postures</div>
      <div className="grid-3">
        {yogaPoses.map((p, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '2rem' }}>{p.icon}</div>
            <div style={{ fontWeight: 600 }}>{p.title}</div>
            <div style={{ fontSize: '0.85rem', color: '#475569', flex: 1 }}>{p.desc}</div>
            <div style={{ fontSize: '0.7rem', padding: '4px 10px', display: 'inline-block', width: 'fit-content', borderRadius: 10, backgroundColor: p.tag.includes('Medium') ? '#fef3c7' : '#d1fae5', color: p.tag.includes('Medium') ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{p.tag}</div>
          </div>
        ))}
      </div>

      <div style={{ fontWeight: 700, fontSize: '1.1rem', margin: '2rem 0 1rem', display: 'flex', alignItems: 'center', gap: 6 }}><Droplets size={20} /> Hydration Guide</div>
      <div className="grid-3">
        {hydration.map((h, i) => (
          <div key={i} className="card">
            <div style={{ fontSize: '2rem', marginBottom: 8 }}>{h.icon}</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{h.title}</div>
            <div style={{ fontSize: '0.85rem', color: '#475569' }}>{h.desc}</div>
          </div>
        ))}
      </div>

      <div style={{ fontWeight: 700, fontSize: '1.1rem', margin: '2rem 0 1rem', display: 'flex', alignItems: 'center', gap: 6 }}><PersonStanding size={20} /> Posture-Fixing Exercises</div>
      <div className="grid-3">
        {exercises.map((e, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '2rem' }}>{e.icon}</div>
            <div style={{ fontWeight: 600 }}>{e.title}</div>
            <div style={{ fontSize: '0.85rem', color: '#475569', flex: 1 }}>{e.desc}</div>
            <div style={{ fontSize: '0.7rem', padding: '4px 10px', display: 'inline-block', width: 'fit-content', borderRadius: 10, backgroundColor: e.tag.includes('Medium') ? '#fef3c7' : '#d1fae5', color: e.tag.includes('Medium') ? '#f59e0b' : '#10b981', fontWeight: 600 }}>{e.tag}</div>
          </div>
        ))}
      </div>

      <div className="card mt-4" style={{ borderLeft: '4px solid #10b981', display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ fontSize: '2.5rem' }}>🚶</div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>Walk 5 Minutes Every Hour</div>
          <div style={{ fontSize: '0.9rem', color: '#475569' }}>Research shows a 5-minute walk every hour reduces cardiovascular risk by 58% and boosts productivity by 15%.</div>
        </div>
      </div>
    </section>
  );
};

export default WellnessHub;
