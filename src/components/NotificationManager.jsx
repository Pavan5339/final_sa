import React, { useState, useEffect } from 'react';
import { useMonitoring } from '../context/MonitoringContext';
import { Bell, X, Activity, Check } from 'lucide-react';

const NotificationManager = () => {
  const { sedentarySeconds, formatTime } = useMonitoring();
  const [show, setShow] = useState(false);
  const [lastNotifiedAt, setLastNotifiedAt] = useState(0);

  useEffect(() => {
    // Show notification every 60 seconds of continuous sitting
    // In a real app this might be 1800 (30 mins), but for demo we use 60
    if (sedentarySeconds > 0 && sedentarySeconds % 60 === 0) {
      // Only show if we haven't shown one for this exact second
      if (lastNotifiedAt !== sedentarySeconds) {
        setShow(true);
        setLastNotifiedAt(sedentarySeconds);
        
        // Auto-hide after 15 seconds if ignored
        const timeout = setTimeout(() => {
          setShow(false);
        }, 15000);
        
        return () => clearTimeout(timeout);
      }
    }
    
    // If user stands up and sedentarySeconds resets to 0, hide the notification
    if (sedentarySeconds === 0) {
      setShow(false);
      setLastNotifiedAt(0);
    }
  }, [sedentarySeconds, lastNotifiedAt]);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      width: '340px',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(12px)',
      border: '1px solid #e2e8f0',
      borderRadius: '16px',
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
      padding: '16px',
      zIndex: 9999,
      animation: 'slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '12px' }}>
          <div style={{ 
            width: '40px', 
            height: '40px', 
            borderRadius: '10px', 
            backgroundColor: '#fee2e2', 
            color: '#ef4444', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Bell size={20} />
          </div>
          <div>
            <h4 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>Time to Move!</h4>
            <p style={{ margin: '4px 0 0 0', fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>
              You've been sitting for {formatTime(sedentarySeconds)}. Take a quick stretch or a short walk to keep your energy up.
            </p>
          </div>
        </div>
        <button 
          onClick={() => setShow(false)}
          style={{ 
            background: 'none', 
            border: 'none', 
            color: '#94a3b8', 
            cursor: 'pointer', 
            padding: '4px',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <X size={16} />
        </button>
      </div>
      
      <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
        <button 
          onClick={() => setShow(false)}
          style={{ 
            flex: 1, 
            padding: '8px', 
            border: 'none', 
            backgroundColor: '#4f46e5', 
            color: 'white', 
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#4338ca'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#4f46e5'}
        >
          <Activity size={14} /> Do a Stretch
        </button>
        <button 
          onClick={() => setShow(false)}
          style={{ 
            flex: 1, 
            padding: '8px', 
            border: '1px solid #e2e8f0', 
            backgroundColor: 'transparent', 
            color: '#475569', 
            borderRadius: '8px',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
          onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
          onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        >
          <Check size={14} /> I'll stand up
        </button>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default NotificationManager;
