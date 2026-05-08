export const questions = [
  { id: 'sitting_hours', text: 'How many hours do you spend sitting on a typical day?', category: 'Sedentary Time', options: [{ text: 'Less than 4 hours', score: 0 }, { text: '4–6 hours', score: 25 }, { text: '6–8 hours', score: 50 }, { text: '8–10 hours', score: 75 }, { text: 'More than 10 hours', score: 100 }] },
  { id: 'exercise_freq', text: 'How often do you exercise or do intentional physical activity?', category: 'Physical Activity', options: [{ text: 'Daily (30+ min)', score: 0 }, { text: '4–5 times a week', score: 15 }, { text: '2–3 times a week', score: 35 }, { text: 'Once a week', score: 65 }, { text: 'Rarely or never', score: 100 }] },
  { id: 'breaks', text: 'How often do you take movement breaks during work or study?', category: 'Break Habits', options: [{ text: 'Every 30 minutes', score: 0 }, { text: 'Every hour', score: 20 }, { text: 'Every 2 hours', score: 45 }, { text: 'Rarely', score: 75 }, { text: 'Almost never', score: 100 }] },
  { id: 'screen_time', text: 'What is your daily recreational screen time (non-work)?', category: 'Screen Exposure', options: [{ text: 'Less than 1 hour', score: 0 }, { text: '1–2 hours', score: 20 }, { text: '2–4 hours', score: 45 }, { text: '4–6 hours', score: 70 }, { text: 'More than 6 hours', score: 100 }] },
  { id: 'commute', text: 'How do you primarily commute?', category: 'Transportation', options: [{ text: 'Walking or cycling', score: 0 }, { text: 'Public transit', score: 25 }, { text: 'Driving (short)', score: 50 }, { text: 'Driving (long)', score: 75 }, { text: 'Work from home', score: 60 }] },
  { id: 'workspace', text: 'What best describes your workspace setup?', category: 'Environment', options: [{ text: 'Standing desk', score: 0 }, { text: 'Ergonomic chair', score: 25 }, { text: 'Standard chair', score: 50 }, { text: 'Couch or bed', score: 80 }, { text: 'No fixed workspace', score: 40 }] },
  { id: 'posture', text: 'Do you experience any posture-related discomfort?', category: 'Physical Health', options: [{ text: 'No discomfort', score: 0 }, { text: 'Occasional stiffness', score: 25 }, { text: 'Regular pain', score: 55 }, { text: 'Chronic pain', score: 85 }, { text: 'Severe, limits activities', score: 100 }] },
  { id: 'awareness', text: 'How aware are you of your daily movement levels?', category: 'Self Awareness', options: [{ text: 'Very aware — I track everything', score: 0 }, { text: 'Somewhat aware', score: 25 }, { text: 'Not very aware', score: 55 }, { text: 'I never think about it', score: 80 }, { text: 'Only notice when in pain', score: 100 }] },
];

const weights = { sitting_hours: 0.20, exercise_freq: 0.18, breaks: 0.15, screen_time: 0.12, commute: 0.08, workspace: 0.10, posture: 0.10, awareness: 0.07 };

export const calculateScore = (answers) => {
  let total = 0;
  questions.forEach(q => { const idx = answers[q.id]; if (idx !== undefined) total += q.options[idx].score * (weights[q.id] || 0.125); });
  return Math.round(total);
};

export const getRiskLevel = (score) => {
  if (score <= 25) return { level: 'Low', color: '#10b981', desc: 'Your activity levels are healthy. Keep it up!' };
  if (score <= 50) return { level: 'Moderate', color: '#f59e0b', desc: 'Some sedentary patterns detected. Small changes can make a big difference.' };
  if (score <= 75) return { level: 'High', color: '#ef4444', desc: 'Significant sedentary risk. Consider adopting regular movement breaks.' };
  return { level: 'Critical', color: '#dc2626', desc: 'Severe inactivity risk. Prolonged sedentary behavior may lead to serious health issues.' };
};

export const getFactorBreakdown = (answers) => {
  return questions.map(q => {
    const idx = answers[q.id];
    if (idx === undefined) return null;
    const score = q.options[idx].score;
    return { label: q.category, score, color: score > 60 ? '#ef4444' : score > 30 ? '#f59e0b' : '#10b981', answer: q.options[idx].text };
  }).filter(Boolean);
};

export const getRadarData = (answers) => {
  return { labels: questions.map(q => q.category), values: questions.map(q => { const idx = answers[q.id]; return idx !== undefined ? q.options[idx].score : 0; }) };
};

export const getVulnerabilityFlags = (answers) => {
  const flags = [];
  if (answers.sitting_hours >= 3) flags.push('Extended daily sitting (8+ hours) significantly increases cardiovascular risk.');
  if (answers.exercise_freq >= 3) flags.push('Insufficient weekly exercise — aim for at least 150 minutes of moderate activity.');
  if (answers.breaks >= 3) flags.push('Infrequent movement breaks — set reminders every 60 minutes.');
  if (answers.posture >= 2) flags.push('Posture-related discomfort may indicate prolonged static positioning.');
  if (flags.length === 0) flags.push('No major vulnerability flags detected. Keep it up!');
  return flags;
};
