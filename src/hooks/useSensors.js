import { useState, useEffect, useRef, useCallback } from 'react';

export const useSensors = (personDetected = true) => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [sedentarySeconds, setSedentarySeconds] = useState(0);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [breaksTaken, setBreaksTaken] = useState(0);
  
  // inputActivity is 0 to 5, used for charts
  const [inputActivity, setInputActivity] = useState(0);
  const [realtimeData, setRealtimeData] = useState([]);

  const timerRef = useRef(null);
  const dataIntervalRef = useRef(null);
  
  const stateRef = useRef({
    sessionStart: 0,
    lastInputTime: 0,
    lastMouseX: 0,
    lastMouseY: 0,
    inputActivity: 0,
    personDetected: true
  });

  // Keep the ref in sync with the personDetected prop
  useEffect(() => {
    stateRef.current.personDetected = personDetected;
  }, [personDetected]);

  const startMonitoring = () => {
    if (isMonitoring) return;
    setIsMonitoring(true);
    setSedentarySeconds(0);
    setSessionDuration(0);
    setBreaksTaken(0);
    setRealtimeData([]);
    
    stateRef.current.sessionStart = Date.now();
    stateRef.current.lastInputTime = Date.now();
    stateRef.current.inputActivity = 0;

    timerRef.current = setInterval(() => {
      setSessionDuration(Math.round((Date.now() - stateRef.current.sessionStart) / 1000));
      
      // Only increment sedentary time when a person is detected
      if (stateRef.current.personDetected) {
        setSedentarySeconds(prev => prev + 1);
      }
      
      const idleMs = Date.now() - stateRef.current.lastInputTime;
      if (idleMs > 1000) {
        stateRef.current.inputActivity *= 0.9;
        if (stateRef.current.inputActivity < 0.05) {
          stateRef.current.inputActivity = 0.02 + Math.random() * 0.03;
        }
        setInputActivity(stateRef.current.inputActivity);
      }
    }, 1000);

    dataIntervalRef.current = setInterval(() => {
      setRealtimeData(prev => {
        const newData = [...prev, {
          time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: "numeric", minute: "numeric", second: "numeric" }),
          activity: stateRef.current.inputActivity
        }];
        if (newData.length > 60) newData.shift();
        return newData;
      });
    }, 1000);
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    clearInterval(timerRef.current);
    clearInterval(dataIntervalRef.current);
  };

  const registerBreak = useCallback(() => {
    if (!isMonitoring) return;
    setBreaksTaken(prev => prev + 1);
    setSedentarySeconds(0); // Reset continuous sitting time
  }, [isMonitoring]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const dx = Math.abs(e.clientX - stateRef.current.lastMouseX);
      const dy = Math.abs(e.clientY - stateRef.current.lastMouseY);
      const dist = Math.sqrt(dx * dx + dy * dy);
      stateRef.current.lastMouseX = e.clientX;
      stateRef.current.lastMouseY = e.clientY;
      if (dist > 3) {
        stateRef.current.lastInputTime = Date.now();
        stateRef.current.inputActivity = Math.min(4.5, dist * 0.08);
        setInputActivity(stateRef.current.inputActivity);
      }
    };
    
    const handleKeyScroll = () => {
      stateRef.current.lastInputTime = Date.now();
      stateRef.current.inputActivity = 1.5 + Math.random();
      setInputActivity(stateRef.current.inputActivity);
    };

    if (isMonitoring) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('keydown', handleKeyScroll);
      window.addEventListener('scroll', handleKeyScroll);
      window.addEventListener('click', handleKeyScroll);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('keydown', handleKeyScroll);
      window.removeEventListener('scroll', handleKeyScroll);
      window.removeEventListener('click', handleKeyScroll);
    };
  }, [isMonitoring]);

  useEffect(() => {
    return () => stopMonitoring();
  }, []);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return {
    isMonitoring,
    startMonitoring,
    stopMonitoring,
    registerBreak,
    sedentarySeconds,
    sessionDuration,
    breaksTaken,
    inputActivity,
    realtimeData,
    formatTime
  };
};
