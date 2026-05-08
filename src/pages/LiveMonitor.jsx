import React, { useRef, useEffect } from 'react';
import { useMonitoring } from '../context/MonitoringContext';
import { Activity, Play, Square, Camera, Clock, AlertCircle, Loader } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

const COLORS = { good: '#10b981', warning: '#f59e0b', bad: '#ef4444', joint: '#6366f1' };
const SKELETON_CONNECTIONS = [
  ['left_ear', 'left_eye'], ['right_ear', 'right_eye'],
  ['left_eye', 'nose'], ['right_eye', 'nose'],
  ['left_shoulder', 'right_shoulder'],
  ['left_shoulder', 'left_elbow'], ['right_shoulder', 'right_elbow'],
  ['left_elbow', 'left_wrist'], ['right_elbow', 'right_wrist'],
  ['left_shoulder', 'left_hip'], ['right_shoulder', 'right_hip'],
  ['left_hip', 'right_hip'],
  ['left_hip', 'left_knee'], ['right_hip', 'right_knee'],
  ['left_knee', 'left_ankle'], ['right_knee', 'right_ankle']
];

const LiveMonitor = () => {
  const displayCanvasRef = useRef(null);
  const displayVideoRef = useRef(null);

  const {
    videoRef, started, handleStart, handleStop,
    isCameraRunning, cameraStatus, postureScore, currentPosture, modelReady,
    sedentarySeconds, sessionDuration, breaksTaken, realtimeData, formatTime,
    latestKeypoints, personDetected
  } = useMonitoring();

  // Draw video feed + skeleton on the visible canvas whenever keypoints update
  useEffect(() => {
    if (!displayCanvasRef.current || !started) return;
    const canvas = displayCanvasRef.current;
    const ctx = canvas.getContext('2d');

    if (!latestKeypoints) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const { keypoints, analysis, vw, vh } = latestKeypoints;
    canvas.width = vw;
    canvas.height = vh;

    // Draw video frame from the persistent hidden video
    if (videoRef.current && videoRef.current.readyState >= 2) {
      ctx.drawImage(videoRef.current, 0, 0, vw, vh);
    }

    if (keypoints && analysis) {
      const kpMap = {};
      keypoints.forEach(k => { kpMap[k.name] = k; });
      let lineColor = COLORS.good;
      if (analysis.isSlouching) lineColor = COLORS.bad;
      else if (analysis.postureScore < 80) lineColor = COLORS.warning;

      ctx.lineWidth = 3;
      ctx.strokeStyle = lineColor;
      ctx.shadowColor = lineColor;
      ctx.shadowBlur = 8;
      SKELETON_CONNECTIONS.forEach(([a, b]) => {
        const kA = kpMap[a], kB = kpMap[b];
        if (kA && kB && kA.score > 0.3 && kB.score > 0.3) {
          ctx.beginPath(); ctx.moveTo(kA.x, kA.y); ctx.lineTo(kB.x, kB.y); ctx.stroke();
        }
      });
      ctx.shadowBlur = 12;
      keypoints.forEach(kp => {
        if (kp.score > 0.3) {
          ctx.beginPath(); ctx.arc(kp.x, kp.y, 5, 0, 2 * Math.PI);
          ctx.fillStyle = COLORS.joint; ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        }
      });
      ctx.shadowBlur = 0;
    } else {
      // No person detected overlay
      ctx.fillStyle = 'rgba(248,250,252,0.7)';
      ctx.fillRect(0, 0, vw, vh);
      ctx.fillStyle = '#475569';
      ctx.font = 'bold 16px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('No person detected', vw / 2, vh / 2 - 10);
      ctx.font = '13px Inter, sans-serif';
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Sit in front of the camera', vw / 2, vh / 2 + 15);
      ctx.textAlign = 'left';
    }
  }, [latestKeypoints, started, videoRef]);

  const chartData = {
    labels: realtimeData.map(d => d.time),
    datasets: [{
      fill: true, label: 'Motion Intensity', data: realtimeData.map(d => d.activity),
      borderColor: '#4f46e5', backgroundColor: 'rgba(79, 70, 229, 0.1)', tension: 0.3, borderWidth: 2, pointRadius: 0
    }]
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false, animation: { duration: 0 },
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#fff', titleColor: '#0f172a', bodyColor: '#475569', borderColor: '#e2e8f0', borderWidth: 1 } },
    scales: { x: { display: false }, y: { min: 0, max: 5, ticks: { stepSize: 1, color: '#94a3b8' }, grid: { color: '#f1f5f9' } } }
  };

  return (
    <section className="section active">
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>Live Activity Monitor</h1>
          <p>Real-time posture and motion detection — continues when you switch tabs</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div className="hero-badge" style={{ margin: 0, backgroundColor: started ? '#d1fae5' : '#f1f5f9', color: started ? '#10b981' : '#64748b' }}>
            {started && <span className="pulse-dot" style={{ backgroundColor: '#10b981' }}></span>}
            {started ? 'Monitoring Active' : 'Not Started'}
          </div>
          {!started ? (
            <button className="btn btn-primary" onClick={handleStart} disabled={!modelReady}>
              {modelReady ? <><Play size={16} /> Start Monitoring</> : <><Loader size={16} className="spinning" /> Loading AI...</>}
            </button>
          ) : (
            <button className="btn btn-outline" onClick={handleStop} style={{ color: '#ef4444', borderColor: '#ef4444' }}>
              <Square size={16} /> Stop
            </button>
          )}
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: '1.5fr 1fr' }}>
        {/* Left: AI Camera Feed */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <Camera size={18} /> AI Posture Camera
            </span>
            <span style={{ fontSize: '0.75rem', color: isCameraRunning ? '#10b981' : '#64748b', backgroundColor: isCameraRunning ? '#d1fae5' : '#f1f5f9', padding: '4px 10px', borderRadius: '6px', fontWeight: 500 }}>
              {cameraStatus}
            </span>
          </div>

          <div style={{ position: 'relative', width: '100%', aspectRatio: '4/3', backgroundColor: '#f1f5f9', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <canvas ref={displayCanvasRef} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
            {!started && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 20, backgroundColor: '#f8fafc' }}>
                <Camera size={48} color="#cbd5e1" style={{ marginBottom: '1rem' }} />
                <p style={{ color: '#475569', fontWeight: 500 }}>Click <strong>Start Monitoring</strong> to enable</p>
                <p style={{ color: '#94a3b8', fontSize: '0.75rem', marginTop: '0.5rem' }}>Uses TensorFlow.js MoveNet — runs 100% in your browser</p>
              </div>
            )}
          </div>

          {started && (
            <div style={{ marginTop: '1rem', padding: '1rem', borderRadius: '10px', backgroundColor: currentPosture === 'good' ? '#d1fae5' : currentPosture === 'slouching' ? '#fee2e2' : currentPosture === 'standing' ? '#d1fae5' : '#f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.3s ease' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {currentPosture === 'slouching' ? <AlertCircle color="#ef4444" /> : <Activity color="#10b981" />}
                <span style={{ fontWeight: 600, color: currentPosture === 'slouching' ? '#ef4444' : currentPosture === 'standing' ? '#10b981' : '#0f172a' }}>
                  {currentPosture === 'good' ? 'Good Posture' : currentPosture === 'slouching' ? 'Slouch Detected!' : currentPosture === 'standing' ? 'Standing — Break!' : 'Analyzing...'}
                </span>
              </div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: postureScore >= 70 ? '#10b981' : '#ef4444' }}>
                {postureScore}/100
              </div>
            </div>
          )}
        </div>

        {/* Right: Sensors & Timers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontWeight: 600 }}>
              <Clock size={18} /> Continuous Sitting Time
            </div>
            <div style={{ fontSize: '3rem', fontWeight: 800, fontFamily: 'Outfit', color: sedentarySeconds > 1800 ? '#ef4444' : '#0f172a', margin: '1rem 0', opacity: (started && !personDetected) ? 0.4 : 1, transition: 'opacity 0.3s' }}>
              {formatTime(sedentarySeconds)}
            </div>
            {started && !personDetected && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, color: '#f59e0b', fontSize: '0.8rem', fontWeight: 600, backgroundColor: '#fef3c7', padding: '6px 12px', borderRadius: 8, marginBottom: 6 }}>
                <AlertCircle size={14} /> Timer Paused — No person detected
              </div>
            )}
            <p style={{ fontSize: '0.75rem', color: '#64748b' }}>Timer only runs while you're visible on camera.</p>
          </div>

          <div className="card">
            <div style={{ marginBottom: '1rem', fontWeight: 600 }}>Input Activity — Real Time</div>
            <div style={{ height: '140px' }}><Line data={chartData} options={chartOptions} /></div>
          </div>

          <div className="card">
            <div style={{ marginBottom: '1rem', fontWeight: 600 }}>Session Statistics</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#64748b' }}>Session Duration</span>
                <span style={{ fontWeight: 600 }}>{formatTime(sessionDuration)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                <span style={{ color: '#64748b' }}>Breaks Taken</span>
                <span style={{ fontWeight: 600 }}>{breaksTaken}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#64748b' }}>Current Posture Score</span>
                <span style={{ fontWeight: 600, color: postureScore >= 70 ? '#10b981' : '#ef4444' }}>{postureScore}/100</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LiveMonitor;
