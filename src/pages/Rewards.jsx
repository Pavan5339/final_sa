import { useState } from 'react';
import { Trophy, Gift, Check, Sparkles, Clock, Star, History } from 'lucide-react';
import { getRewardsData } from '../utils/data';

const rarityStyles = {
  Common: { bg: '#d1fae5', color: '#10b981' },
  Rare: { bg: '#e0e7ff', color: '#4f46e5' },
  Legendary: { bg: '#fef3c7', color: '#f59e0b' },
};

const Rewards = () => {
  const rewardsData = getRewardsData();
  const [tasks, setTasks] = useState(rewardsData.tasks);
  const [earnedCoupons, setEarnedCoupons] = useState(rewardsData.coupons);
  const [scratchResult, setScratchResult] = useState(null);
  const [totalPts, setTotalPts] = useState(rewardsData.points);

  const doneCount = tasks.filter(t => t.done).length;
  const todayPoints = tasks.filter(t => t.done).reduce((s, t) => s + t.points, 0);
  const scratchAvailable = Math.max(0, Math.floor(todayPoints / 30) - (earnedCoupons.filter(c => !rewardsData.coupons.find(rc => rc.id === c.id)).length));

  const toggleTask = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
    setScratchResult(null);
  };

  const scratch = () => {
    if (scratchAvailable <= 0) return;
    const roll = Math.random();
    let rarity = roll < 0.5 ? 'Common' : roll < 0.85 ? 'Rare' : 'Legendary';
    const brands = ['Starbucks', 'Amazon', 'Nike', 'Uber Eats', 'Swiggy', 'Cult.fit', 'Flipkart', 'Myntra'];
    const discounts = ['10% off', '15% off', '₹100 off', '₹200 off', '25% off', 'Free Delivery', '₹500 off'];
    const brand = brands[Math.floor(Math.random() * brands.length)];
    const discount = discounts[Math.floor(Math.random() * discounts.length)];
    const code = `AP-${brand.slice(0,3).toUpperCase()}-${Math.floor(1000 + Math.random()*9000)}`;
    const coupon = { id: Date.now(), brand, discount, code, rarity, redeemed: false, expiry: '2026-07-31' };
    setEarnedCoupons(prev => [coupon, ...prev]);
    setScratchResult(coupon);
    setTotalPts(prev => prev + 10);
  };

  return (
    <section className="section active">
      <div className="section-header"><h1>Rewards & Tasks</h1><p>Complete wellness tasks to earn points and scratch card rewards</p></div>

      {/* Points Summary Bar */}
      <div className="grid-4" style={{ marginBottom: '1.5rem' }}>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 4 }}><Star size={12} /> Total Points</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit', color: '#4f46e5' }}>{totalPts.toLocaleString()}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 4 }}><Check size={12} /> Tasks Done</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit', color: '#10b981' }}>{rewardsData.tasksCompleted + doneCount}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 4 }}><Gift size={12} /> Coupons Won</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit', color: '#f59e0b' }}>{earnedCoupons.length}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '1rem' }}>
          <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: 4 }}><Sparkles size={12} /> Scratch Cards</div>
          <div style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit', color: scratchAvailable > 0 ? '#6366f1' : '#94a3b8' }}>{scratchAvailable}</div>
        </div>
      </div>

      <div className="grid-2">
        {/* Left: Tasks */}
        <div>
          <div style={{ fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Check size={18} /> Today's Tasks</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {tasks.map(t => (
              <div key={t.id} className="card" onClick={() => toggleTask(t.id)} style={{ cursor: 'pointer', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, backgroundColor: t.done ? '#f0fdf4' : '#fff', borderColor: t.done ? '#86efac' : '#e2e8f0', transition: 'all 0.2s' }}>
                <div style={{ width: 22, height: 22, borderRadius: 6, border: `2px solid ${t.done ? '#10b981' : '#cbd5e1'}`, backgroundColor: t.done ? '#10b981' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s' }}>
                  {t.done && <Check size={14} color="#fff" />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#10b981' : '#0f172a' }}>{t.title}</div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8', display: 'flex', gap: 8 }}>
                    <span style={{ padding: '1px 6px', borderRadius: 4, backgroundColor: '#f1f5f9' }}>{t.category}</span>
                  </div>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4f46e5' }}>+{t.points}</div>
              </div>
            ))}
          </div>

          {/* Recent Activity */}
          <div style={{ fontWeight: 600, marginTop: 24, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><History size={18} /> Recent Activity</div>
          <div className="card" style={{ padding: 0 }}>
            {rewardsData.history.map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 16px', borderBottom: i < rewardsData.history.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500 }}>{h.action}</div>
                  <div style={{ fontSize: '0.7rem', color: '#94a3b8' }}>{h.date}</div>
                </div>
                {h.points > 0 && <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#10b981' }}>+{h.points}</div>}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Scratch & Coupons */}
        <div>
          <div style={{ fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Gift size={18} /> Scratch Card</div>
          {scratchAvailable > 0 ? (
            <div className="card" onClick={scratch} style={{ cursor: 'pointer', textAlign: 'center', padding: '2rem', background: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)', borderColor: '#c7d2fe', transition: 'transform 0.2s' }}>
              <Sparkles size={40} color="#4f46e5" style={{ marginBottom: 12 }} />
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#4f46e5' }}>Click to Scratch!</div>
              <div style={{ fontSize: '0.8rem', color: '#6366f1' }}>You have {scratchAvailable} card{scratchAvailable > 1 ? 's' : ''} to reveal</div>
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8' }}>
              <Gift size={40} color="#cbd5e1" style={{ marginBottom: 12 }} />
              <p style={{ fontWeight: 500 }}>Complete more tasks to earn scratch cards!</p>
              <p style={{ fontSize: '0.75rem', marginTop: 4 }}>Every 30 points = 1 scratch card</p>
            </div>
          )}

          {scratchResult && (
            <div className="card mt-3" style={{ textAlign: 'center', backgroundColor: '#f0fdf4', borderColor: '#86efac' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>🎉</div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#0f172a' }}>{scratchResult.brand}</div>
              <div style={{ color: '#475569', fontSize: '0.9rem' }}>{scratchResult.discount}</div>
              <div style={{ fontWeight: 700, color: '#10b981', letterSpacing: 1, fontSize: '0.85rem', marginTop: 6, fontFamily: 'monospace' }}>{scratchResult.code}</div>
              <div style={{ fontSize: '0.7rem', marginTop: 8, padding: '4px 10px', display: 'inline-block', borderRadius: 10, ...rarityStyles[scratchResult.rarity], fontWeight: 600 }}>{scratchResult.rarity.toUpperCase()}</div>
            </div>
          )}

          {/* My Coupons */}
          <div style={{ fontWeight: 600, marginTop: 24, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}><Trophy size={18} /> My Coupons ({earnedCoupons.length})</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {earnedCoupons.map((c, i) => (
              <div key={c.id || i} className="card" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: c.redeemed ? 0.5 : 1 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.brand}</div>
                  <div style={{ fontSize: '0.8rem', color: '#475569' }}>{c.discount}</div>
                  <div style={{ fontSize: '0.65rem', color: '#94a3b8', fontFamily: 'monospace', marginTop: 2 }}>{c.code}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.65rem', padding: '3px 8px', borderRadius: 8, ...rarityStyles[c.rarity], fontWeight: 600, marginBottom: 4 }}>{c.rarity}</div>
                  {c.redeemed ? (
                    <div style={{ fontSize: '0.65rem', color: '#94a3b8' }}>Redeemed</div>
                  ) : (
                    <div style={{ fontSize: '0.65rem', color: '#64748b' }}>Exp: {c.expiry}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Rewards;
