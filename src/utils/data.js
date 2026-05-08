// 30-day simulated activity data generator
const generateHourData = (hour, isWeekend) => {
  const rand = () => Math.random();
  let baseActivity, baseSedentary, baseSteps;
  if (hour < 6) { baseActivity = 0; baseSedentary = 60; baseSteps = 0; }
  else if (hour < 8) { baseActivity = isWeekend ? 15 + rand()*15 : 20 + rand()*10; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 30); }
  else if (hour < 12) { baseActivity = isWeekend ? 20 + rand()*20 : 5 + rand()*10; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * (isWeekend ? 40 : 20)); }
  else if (hour < 14) { baseActivity = 15 + rand()*15; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 35); }
  else if (hour < 17) { baseActivity = isWeekend ? 15 + rand()*20 : 3 + rand()*8; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 15); }
  else if (hour < 19) { baseActivity = isWeekend ? 25 + rand()*20 : 20 + rand()*15; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 50); }
  else if (hour < 22) { baseActivity = 5 + rand()*15; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 20); }
  else { baseActivity = 2 + rand()*5; baseSedentary = 60 - baseActivity; baseSteps = Math.round(baseActivity * 10); }
  if ((hour === 6 || hour === 17) && rand() > 0.6) { baseActivity = Math.min(55, baseActivity + 30); baseSedentary = 60 - baseActivity; baseSteps += Math.round(800 + rand() * 1200); }
  return { hour, activeMinutes: Math.round(baseActivity), sedentaryMinutes: Math.round(baseSedentary), steps: Math.round(baseSteps), movementScore: Math.round((baseActivity / 60) * 100) };
};

const calcLongestStreak = (hours) => {
  let max = 0, current = 0;
  hours.forEach(h => { if (h.sedentaryMinutes > 45) { current += h.sedentaryMinutes; max = Math.max(max, current); } else { current = 0; } });
  return max;
};

const generateDayData = (date) => {
  const dayOfWeek = date.getDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const hours = [];
  let totalSteps = 0, totalActive = 0, totalSedentary = 0;
  for (let h = 0; h < 24; h++) {
    const hd = generateHourData(h, isWeekend);
    hours.push(hd);
    totalSteps += hd.steps; totalActive += hd.activeMinutes; totalSedentary += hd.sedentaryMinutes;
  }
  const movementScore = Math.max(0, Math.min(100, Math.round((totalSteps / 100) + (totalActive * 0.5) - (totalSedentary * 0.1))));
  return {
    date: date.toISOString().split('T')[0], dayOfWeek, isWeekend, hours,
    summary: { movementScore, totalSteps, totalActiveMinutes: totalActive, totalSedentaryMinutes: totalSedentary, longestSedentaryStreak: calcLongestStreak(hours), calories: Math.round(totalSteps * 0.04 + totalActive * 3.5) }
  };
};

let _cachedData = null;
export const getMonthData = () => {
  if (_cachedData) return _cachedData;
  const saved = localStorage.getItem('activepulse_data_v3');
  if (saved) { try { _cachedData = JSON.parse(saved); return _cachedData; } catch(e) {} }
  const data = [];
  const now = new Date();
  for (let d = 29; d >= 0; d--) { const dt = new Date(now); dt.setDate(dt.getDate() - d); data.push(generateDayData(dt)); }
  _cachedData = data;
  try { localStorage.setItem('activepulse_data_v3', JSON.stringify(data)); } catch(e) {}
  return data;
};

export const getToday = () => { const m = getMonthData(); return m[m.length - 1]; };
export const getWeekData = () => getMonthData().slice(-7);
export const getWeeklyAverages = () => {
  const week = getWeekData();
  return {
    avgScore: Math.round(week.reduce((s, d) => s + d.summary.movementScore, 0) / week.length),
    avgSteps: Math.round(week.reduce((s, d) => s + d.summary.totalSteps, 0) / week.length),
    avgSedentary: Math.round(week.reduce((s, d) => s + d.summary.totalSedentaryMinutes, 0) / week.length),
    avgActive: Math.round(week.reduce((s, d) => s + d.summary.totalActiveMinutes, 0) / week.length),
  };
};

export const generateInsights = () => {
  const month = getMonthData();
  const week = getWeekData();
  const insights = [];
  const hourlyAvg = Array(24).fill(0);
  month.forEach(d => d.hours.forEach(h => { hourlyAvg[h.hour] += h.sedentaryMinutes; }));
  hourlyAvg.forEach((v, i) => hourlyAvg[i] = Math.round(v / month.length));
  let peakHour = 0; hourlyAvg.forEach((v, i) => { if (v > hourlyAvg[peakHour]) peakHour = i; });
  insights.push({ title: 'Peak Sedentary Hour', text: `Your most sedentary hour is ${peakHour}:00–${peakHour+1}:00 with avg ${hourlyAvg[peakHour]} sedentary minutes.`, color: '#ef4444' });
  const dayScores = [0,0,0,0,0,0,0], dayCounts = [0,0,0,0,0,0,0];
  month.forEach(d => { dayScores[d.dayOfWeek] += d.summary.movementScore; dayCounts[d.dayOfWeek]++; });
  const dayAvgs = dayScores.map((s, i) => dayCounts[i] ? Math.round(s / dayCounts[i]) : 0);
  const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  let worstDay = 0; dayAvgs.forEach((v, i) => { if (v < dayAvgs[worstDay]) worstDay = i; });
  insights.push({ title: 'Least Active Day', text: `${dayNames[worstDay]}s tend to be your least active day with a score of ${dayAvgs[worstDay]}/100.`, color: '#f59e0b' });
  const streaks = month.map(d => d.summary.longestSedentaryStreak);
  const avgStreak = Math.round(streaks.reduce((a,b) => a+b, 0) / streaks.length);
  insights.push({ title: 'Sedentary Streaks', text: `Your average longest daily sedentary streak is ${(avgStreak/60).toFixed(1)} hours. Break these up with 5-minute walks.`, color: '#ef4444' });
  const firstWeek = month.slice(0, 7).reduce((s, d) => s + d.summary.movementScore, 0) / 7;
  const lastWeek = week.reduce((s, d) => s + d.summary.movementScore, 0) / 7;
  const trend = lastWeek - firstWeek;
  insights.push({ title: 'Monthly Trend', text: `Your score has ${trend >= 0 ? 'improved' : 'declined'} by ${Math.abs(Math.round(trend))} points over 30 days. ${trend >= 0 ? 'Great progress!' : 'Consider setting daily activity goals.'}`, color: trend >= 0 ? '#10b981' : '#ef4444' });
  const avgSteps = Math.round(month.reduce((s, d) => s + d.summary.totalSteps, 0) / month.length);
  insights.push({ title: 'Daily Steps', text: `You average ${avgSteps.toLocaleString()} steps/day. ${avgSteps >= 8000 ? "You're meeting the goal!" : `That's ${(8000 - avgSteps).toLocaleString()} short of the 8,000 goal.`}`, color: avgSteps >= 8000 ? '#10b981' : '#f59e0b' });
  return insights;
};

// ── Dummy User Profile ──────────────────────────────────
export const getUserProfile = () => {
  const saved = localStorage.getItem('activepulse_profile');
  if (saved) { try { return JSON.parse(saved); } catch(e) {} }
  const profile = {
    name: 'Pavan Kumar',
    email: 'pavan.kumar@activepulse.app',
    avatar: 'PK',
    role: 'Software Engineer',
    department: 'Product & Engineering',
    joinDate: '2025-11-14',
    plan: 'Pro',
    points: 2840,
    level: 12,
    levelTitle: 'Wellness Warrior',
    streak: 18,  // consecutive active days
    totalSessions: 247,
    totalBreaks: 1032,
    avgPostureScore: 78,
    totalMonitorHours: 412,
    badges: [
      { name: 'Early Bird', icon: '🌅', desc: 'Monitored before 7 AM for 10 days', date: '2026-03-12' },
      { name: '1K Steps', icon: '🚶', desc: 'Hit 10,000 steps in a single day', date: '2026-02-28' },
      { name: 'Posture Pro', icon: '🧘', desc: 'Maintained 90+ posture score for 1 hour', date: '2026-04-05' },
      { name: 'Iron Spine', icon: '🦴', desc: '7-day streak of good posture', date: '2026-04-18' },
      { name: 'Hydration Hero', icon: '💧', desc: 'Logged 8 glasses of water for 5 days', date: '2026-01-22' },
      { name: 'Break Master', icon: '🔔', desc: 'Took 50+ break reminders', date: '2026-03-30' },
    ],
    notifications: {
      breakReminders: true,
      postureAlerts: true,
      weeklyReport: true,
      motivationalTips: false,
    },
  };
  try { localStorage.setItem('activepulse_profile', JSON.stringify(profile)); } catch(e) {}
  return profile;
};

// ── Dummy Rewards & Tasks ───────────────────────────────
export const getRewardsData = () => {
  const saved = localStorage.getItem('activepulse_rewards');
  if (saved) { try { return JSON.parse(saved); } catch(e) {} }
  const data = {
    points: 2840,
    tasksCompleted: 34,
    couponsWon: 7,
    tasks: [
      { id: 1, title: 'Stand up for 5 minutes', points: 15, done: true, category: 'movement' },
      { id: 2, title: 'Walk 2,000 steps', points: 25, done: true, category: 'movement' },
      { id: 3, title: 'Complete a posture check', points: 10, done: true, category: 'posture' },
      { id: 4, title: 'Drink a glass of water', points: 5, done: true, category: 'hydration' },
      { id: 5, title: 'Do 3 desk stretches', points: 20, done: false, category: 'exercise' },
      { id: 6, title: 'Maintain 80+ posture for 30 min', points: 40, done: false, category: 'posture' },
      { id: 7, title: 'Take a 10-min walking break', points: 30, done: false, category: 'movement' },
      { id: 8, title: 'Log lunch break away from desk', points: 15, done: false, category: 'wellness' },
    ],
    coupons: [
      { id: 1, brand: 'Starbucks', discount: '15% off', code: 'AP-SBX-2840', rarity: 'Common', redeemed: false, expiry: '2026-06-30' },
      { id: 2, brand: 'Amazon', discount: '₹200 off', code: 'AP-AMZ-1192', rarity: 'Rare', redeemed: true, expiry: '2026-05-15' },
      { id: 3, brand: 'Nike', discount: '25% off', code: 'AP-NKE-7741', rarity: 'Legendary', redeemed: false, expiry: '2026-07-20' },
      { id: 4, brand: 'Uber Eats', discount: '₹100 off', code: 'AP-UBR-3309', rarity: 'Common', redeemed: false, expiry: '2026-06-10' },
      { id: 5, brand: 'Cult.fit', discount: '1 Month Free', code: 'AP-CLT-5520', rarity: 'Legendary', redeemed: false, expiry: '2026-08-01' },
      { id: 6, brand: 'Flipkart', discount: '₹150 off', code: 'AP-FLP-8832', rarity: 'Rare', redeemed: true, expiry: '2026-04-30' },
      { id: 7, brand: 'Swiggy', discount: 'Free Delivery', code: 'AP-SWG-4415', rarity: 'Common', redeemed: false, expiry: '2026-06-25' },
    ],
    history: [
      { date: '2026-05-08', action: 'Completed: Walk 2,000 steps', points: 25 },
      { date: '2026-05-08', action: 'Scratch Card: Won Starbucks 15% off', points: 0 },
      { date: '2026-05-07', action: 'Completed: Stand up for 5 minutes', points: 15 },
      { date: '2026-05-07', action: 'Completed: Complete a posture check', points: 10 },
      { date: '2026-05-06', action: 'Scratch Card: Won Amazon ₹200 off', points: 0 },
      { date: '2026-05-06', action: 'Completed: Drink a glass of water', points: 5 },
      { date: '2026-05-05', action: 'Daily bonus: 18-day streak!', points: 50 },
      { date: '2026-05-04', action: 'Completed: Do 3 desk stretches', points: 20 },
      { date: '2026-05-03', action: 'Scratch Card: Won Nike 25% off', points: 0 },
    ],
  };
  try { localStorage.setItem('activepulse_rewards', JSON.stringify(data)); } catch(e) {}
  return data;
};

// ── Dummy Risk Assessment History ───────────────────────
export const getRiskHistory = () => {
  return [
    { date: '2026-05-01', overallRisk: 42, scores: { sitting: 55, posture: 35, breaks: 48, screen: 62, exercise: 30, stress: 45, sleep: 38, hydration: 50 } },
    { date: '2026-04-24', overallRisk: 51, scores: { sitting: 65, posture: 40, breaks: 55, screen: 70, exercise: 38, stress: 52, sleep: 45, hydration: 42 } },
    { date: '2026-04-17', overallRisk: 58, scores: { sitting: 72, posture: 48, breaks: 60, screen: 68, exercise: 45, stress: 58, sleep: 52, hydration: 55 } },
    { date: '2026-04-10', overallRisk: 63, scores: { sitting: 78, posture: 55, breaks: 65, screen: 75, exercise: 50, stress: 60, sleep: 58, hydration: 48 } },
  ];
};

// ── Dummy Monitoring Session History ────────────────────
export const getSessionHistory = () => {
  return [
    { date: '2026-05-08', duration: '02:14:32', avgPosture: 82, breaks: 5, peakSedentary: '00:38:12' },
    { date: '2026-05-07', duration: '03:45:18', avgPosture: 76, breaks: 7, peakSedentary: '00:52:04' },
    { date: '2026-05-06', duration: '01:58:44', avgPosture: 88, breaks: 4, peakSedentary: '00:28:30' },
    { date: '2026-05-05', duration: '04:12:09', avgPosture: 71, breaks: 9, peakSedentary: '01:05:22' },
    { date: '2026-05-04', duration: '02:38:55', avgPosture: 85, breaks: 6, peakSedentary: '00:34:17' },
    { date: '2026-05-03', duration: '03:21:40', avgPosture: 79, breaks: 8, peakSedentary: '00:45:08' },
    { date: '2026-05-02', duration: '01:42:18', avgPosture: 91, breaks: 3, peakSedentary: '00:22:55' },
  ];
};
