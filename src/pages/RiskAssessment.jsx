import { useState } from 'react';
import { AlertTriangle, ChevronRight, ChevronLeft, CheckCircle } from 'lucide-react';
import { questions, calculateScore, getRiskLevel, getFactorBreakdown, getRadarData, getVulnerabilityFlags } from '../utils/risk';
import { Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend } from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const RiskAssessment = () => {
  const [answers, setAnswers] = useState({});
  const [currentQ, setCurrentQ] = useState(0);
  const [showResults, setShowResults] = useState(false);

  const q = questions[currentQ];
  const progress = ((currentQ + 1) / questions.length) * 100;
  const isComplete = Object.keys(answers).length === questions.length;
  const isLast = currentQ === questions.length - 1;

  const selectOption = (idx) => { setAnswers(prev => ({ ...prev, [q.id]: idx })); };
  const next = () => { if (answers[q.id] !== undefined && currentQ < questions.length - 1) setCurrentQ(currentQ + 1); };
  const prev = () => { if (currentQ > 0) setCurrentQ(currentQ - 1); };
  const submit = () => { if (isComplete) setShowResults(true); };
  const retake = () => { setAnswers({}); setCurrentQ(0); setShowResults(false); };

  if (showResults) {
    const score = calculateScore(answers);
    const risk = getRiskLevel(score);
    const factors = getFactorBreakdown(answers);
    const radar = getRadarData(answers);
    const flags = getVulnerabilityFlags(answers);

    const radarChartData = {
      labels: radar.labels,
      datasets: [{ label: 'Risk Level', data: radar.values, borderColor: '#4f46e5', backgroundColor: 'rgba(79,70,229,0.15)', borderWidth: 2, pointBackgroundColor: '#4f46e5', pointRadius: 4 }]
    };

    return (
      <section className="section active">
        <div className="section-header"><h1>Risk Assessment Results</h1><p>Your sedentary behavior risk profile</p></div>
        <div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '4rem', fontWeight: 800, fontFamily: 'Outfit', color: risk.color }}>{score}</div>
          <div style={{ fontSize: '1rem', color: '#64748b', marginBottom: 8 }}>Sedentary Risk Score</div>
          <div style={{ display: 'inline-block', padding: '6px 16px', borderRadius: 20, backgroundColor: risk.color + '20', color: risk.color, fontWeight: 600, fontSize: '0.9rem' }}>{risk.level} Risk</div>
          <p style={{ color: '#475569', marginTop: 12, maxWidth: 500, margin: '12px auto 0' }}>{risk.desc}</p>
        </div>
        <div className="grid-2">
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 16 }}>Factor Breakdown</div>
            {factors.map((f, i) => (
              <div key={i} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 4 }}>
                  <span style={{ color: '#475569' }}>{f.label}</span>
                  <span style={{ color: f.color, fontWeight: 600 }}>{f.score}</span>
                </div>
                <div style={{ height: 6, backgroundColor: '#f1f5f9', borderRadius: 3 }}>
                  <div style={{ height: 6, borderRadius: 3, width: `${f.score}%`, backgroundColor: f.color, transition: 'width 0.5s ease' }}></div>
                </div>
              </div>
            ))}
          </div>
          <div className="card">
            <div style={{ fontWeight: 600, marginBottom: 16 }}>Risk Radar</div>
            <div style={{ height: 280 }}>
              <Radar data={radarChartData} options={{ responsive: true, maintainAspectRatio: false, scales: { r: { beginAtZero: true, max: 100, ticks: { display: false }, grid: { color: '#e2e8f0' }, pointLabels: { color: '#64748b', font: { size: 11 } } } }, plugins: { legend: { display: false } } }} />
            </div>
          </div>
        </div>
        <div className="card mt-4">
          <div style={{ fontWeight: 600, marginBottom: 12 }}><AlertTriangle size={16} style={{ marginRight: 4 }} />Vulnerability Flags</div>
          {flags.map((f, i) => (
            <div key={i} style={{ padding: '10px 0', borderBottom: i < flags.length - 1 ? '1px solid #f1f5f9' : 'none', color: '#475569', fontSize: '0.9rem' }}>{f}</div>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button className="btn btn-outline" onClick={retake}>Retake Assessment</button>
        </div>
      </section>
    );
  }

  return (
    <section className="section active">
      <div className="section-header"><h1>Risk Assessment</h1><p>Answer 8 quick questions to evaluate your sedentary behavior risk level</p></div>
      <div className="card" style={{ maxWidth: 640, margin: '0 auto' }}>
        <div style={{ height: 4, backgroundColor: '#f1f5f9', borderRadius: 2, marginBottom: 20 }}>
          <div style={{ height: 4, borderRadius: 2, width: `${progress}%`, backgroundColor: '#4f46e5', transition: 'width 0.3s ease' }}></div>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: 8 }}>Question {currentQ + 1} of {questions.length} — {q.category}</div>
        <div style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 20 }}>{q.text}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {q.options.map((opt, i) => (
            <div key={i} onClick={() => selectOption(i)} style={{ padding: '12px 16px', borderRadius: 10, border: `2px solid ${answers[q.id] === i ? '#4f46e5' : '#e2e8f0'}`, backgroundColor: answers[q.id] === i ? '#eef2ff' : '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10, transition: 'all 0.2s ease' }}>
              <div style={{ width: 18, height: 18, borderRadius: '50%', border: `2px solid ${answers[q.id] === i ? '#4f46e5' : '#cbd5e1'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {answers[q.id] === i && <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: '#4f46e5' }}></div>}
              </div>
              <span style={{ color: answers[q.id] === i ? '#4f46e5' : '#475569', fontWeight: answers[q.id] === i ? 600 : 400 }}>{opt.text}</span>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24 }}>
          <button className="btn btn-outline" onClick={prev} style={{ visibility: currentQ > 0 ? 'visible' : 'hidden' }}><ChevronLeft size={16} /> Previous</button>
          {isLast && isComplete ? (
            <button className="btn btn-primary" onClick={submit}><CheckCircle size={16} /> View Results</button>
          ) : (
            <button className="btn btn-primary" onClick={next} disabled={answers[q.id] === undefined}>Next <ChevronRight size={16} /></button>
          )}
        </div>
      </div>
    </section>
  );
};

export default RiskAssessment;
