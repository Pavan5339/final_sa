import { useEffect, useRef } from 'react';
import { TrendingUp, Footprints, Clock, Flame, BarChart2 } from 'lucide-react';
import { getToday, getWeekData, getMonthData, getWeeklyAverages } from '../utils/data';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Filler, Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Filler, Legend);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { labels: { color: '#64748b', font: { family: 'Inter', size: 12 } } }, tooltip: { backgroundColor: '#fff', titleColor: '#0f172a', bodyColor: '#475569', borderColor: '#e2e8f0', borderWidth: 1, cornerRadius: 8 } },
  scales: { x: { ticks: { color: '#94a3b8' }, grid: { color: '#f1f5f9' } }, y: { ticks: { color: '#94a3b8' }, grid: { color: '#f1f5f9' } } }
};

const Dashboard = () => {
  const today = getToday();
  const week = getWeekData();
  const month = getMonthData();
  const avgs = getWeeklyAverages();
  const wakingSed = today.hours.filter(h => h.hour >= 6).reduce((s, h) => s + h.sedentaryMinutes, 0);

  const timelineData = {
    labels: today.hours.map(h => `${String(h.hour).padStart(2, '0')}:00`),
    datasets: [
      { label: 'Active Min', data: today.hours.map(h => h.activeMinutes), borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.1)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 0 },
      { label: 'Sedentary Min', data: today.hours.map(h => h.sedentaryMinutes), borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,0.08)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 0 },
    ]
  };

  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const weeklyData = {
    labels: week.map(d => dayNames[d.dayOfWeek]),
    datasets: [{ label: 'Movement Score', data: week.map(d => d.summary.movementScore), backgroundColor: week.map(d => d.summary.movementScore >= 60 ? 'rgba(16,185,129,0.7)' : d.summary.movementScore >= 35 ? 'rgba(245,158,11,0.7)' : 'rgba(239,68,68,0.7)'), borderRadius: 6 }]
  };

  const distData = {
    labels: ['Active', 'Light', 'Sedentary'],
    datasets: [{ data: [today.summary.totalActiveMinutes, Math.max(0, 1440 - today.summary.totalActiveMinutes - today.summary.totalSedentaryMinutes), today.summary.totalSedentaryMinutes], backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)', 'rgba(239,68,68,0.8)'], borderWidth: 0, hoverOffset: 8 }]
  };

  const trendData = {
    labels: month.map(d => d.date.slice(5)),
    datasets: [{ label: 'Movement Score', data: month.map(d => d.summary.movementScore), borderColor: '#4f46e5', backgroundColor: 'rgba(79,70,229,0.1)', fill: true, tension: 0.3, borderWidth: 2, pointRadius: 2, pointBackgroundColor: '#4f46e5' }]
  };

  const hourlyActive = Array(24).fill(0), hourlySed = Array(24).fill(0);
  month.forEach(d => d.hours.forEach(h => { hourlyActive[h.hour] += h.activeMinutes; hourlySed[h.hour] += h.sedentaryMinutes; }));
  const n = month.length;
  const histData = {
    labels: Array.from({length:24}, (_,i) => `${String(i).padStart(2,'0')}:00`),
    datasets: [
      { label: 'Avg Active', data: hourlyActive.map(v => Math.round(v/n)), backgroundColor: 'rgba(16,185,129,0.7)', borderRadius: 4 },
      { label: 'Avg Sedentary', data: hourlySed.map(v => Math.round(v/n)), backgroundColor: 'rgba(239,68,68,0.5)', borderRadius: 4 },
    ]
  };

  return (
    <section className="section active">
      <div className="section-header">
        <h1>Activity Dashboard</h1>
        <p>Your movement patterns and trends over the last 30 days</p>
      </div>
      <div className="grid-4">
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}><TrendingUp size={14} /> Today's Score</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#4f46e5' }}>{today.summary.movementScore}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Week avg: {avgs.avgScore}</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}><Footprints size={14} /> Steps Today</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981' }}>{today.summary.totalSteps.toLocaleString()}</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Goal: 8,000</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}><Clock size={14} /> Sedentary</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#ef4444' }}>{(wakingSed/60).toFixed(1)}h</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Lower is better</div>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}><Flame size={14} /> Active</div>
          <div style={{ fontSize: '2rem', fontWeight: 700, color: '#10b981' }}>{(today.summary.totalActiveMinutes/60).toFixed(1)}h</div>
          <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Cal: {today.summary.calories}</div>
        </div>
      </div>
      <div className="grid-2 mt-4">
        <div className="card"><div style={{ fontWeight: 600, marginBottom: 12 }}>Today's Activity Timeline</div><div style={{ height: 260 }}><Line data={timelineData} options={{ ...chartOpts, interaction: { intersect: false, mode: 'index' }, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, max: 60, beginAtZero: true } } }} /></div></div>
        <div className="card"><div style={{ fontWeight: 600, marginBottom: 12 }}>Weekly Movement Score</div><div style={{ height: 260 }}><Bar data={weeklyData} options={{ ...chartOpts, plugins: { ...chartOpts.plugins, legend: { display: false } }, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, max: 100, beginAtZero: true } } }} /></div></div>
      </div>
      <div className="grid-2 mt-4">
        <div className="card"><div style={{ fontWeight: 600, marginBottom: 12 }}>Activity Distribution</div><div style={{ height: 260 }}><Doughnut data={distData} options={{ responsive: true, maintainAspectRatio: false, cutout: '65%', plugins: { legend: { position: 'bottom', labels: { color: '#64748b' } } } }} /></div></div>
        <div className="card"><div style={{ fontWeight: 600, marginBottom: 12 }}>30-Day Movement Trend</div><div style={{ height: 260 }}><Line data={trendData} options={{ ...chartOpts, plugins: { ...chartOpts.plugins, legend: { display: false } }, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, max: 100, beginAtZero: true } } }} /></div></div>
      </div>
      <div className="card mt-4">
        <div style={{ fontWeight: 600, marginBottom: 12 }}><BarChart2 size={16} style={{ marginRight: 4 }} />Hourly Activity Histogram (30-Day Average)</div>
        <div style={{ height: 260 }}><Bar data={histData} options={{ ...chartOpts, scales: { ...chartOpts.scales, x: { ...chartOpts.scales.x, ticks: { ...chartOpts.scales.x.ticks, maxTicksLimit: 12 } }, y: { ...chartOpts.scales.y, beginAtZero: true, max: 60 } } }} /></div>
      </div>
    </section>
  );
};

export default Dashboard;
