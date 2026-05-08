import React, { createContext, useContext, useRef, useState, useCallback, useEffect } from 'react';
import { useCamera } from '../hooks/useCamera';
import { useSensors } from '../hooks/useSensors';

const MonitoringContext = createContext(null);

export const useMonitoring = () => {
  const ctx = useContext(MonitoringContext);
  if (!ctx) throw new Error('useMonitoring must be used within MonitoringProvider');
  return ctx;
};

export const MonitoringProvider = ({ children }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [started, setStarted] = useState(false);

  // Stable ref callback to break circular dependency (camera needs sensors.registerBreak, sensors needs camera.personDetected)
  const breakCallbackRef = useRef(() => {});
  const breakCallback = useCallback(() => breakCallbackRef.current(), []);

  const camera = useCamera(videoRef, canvasRef, breakCallback);
  const sensors = useSensors(camera.personDetected);

  // Keep the ref pointed at the latest registerBreak
  breakCallbackRef.current = sensors.registerBreak;

  const handleStart = useCallback(async () => {
    setStarted(true);
    sensors.startMonitoring();
    // Small delay to ensure refs are mounted after state change
    setTimeout(() => { camera.startCamera(); }, 150);
  }, [sensors, camera]);

  const handleStop = useCallback(() => {
    setStarted(false);
    sensors.stopMonitoring();
    camera.stopCamera();
  }, [sensors, camera]);

  // Cleanup on unmount (e.g., page close)
  useEffect(() => {
    return () => {
      if (started) {
        sensors.stopMonitoring();
        camera.stopCamera();
      }
    };
  }, []);

  return (
    <MonitoringContext.Provider value={{
      videoRef,
      canvasRef,
      started,
      handleStart,
      handleStop,
      // Camera state
      isCameraRunning: camera.isRunning,
      cameraStatus: camera.status,
      postureScore: camera.postureScore,
      currentPosture: camera.currentPosture,
      modelReady: camera.modelReady,
      latestKeypoints: camera.latestKeypoints,
      personDetected: camera.personDetected,
      // Sensor state
      isMonitoring: sensors.isMonitoring,
      sedentarySeconds: sensors.sedentarySeconds,
      sessionDuration: sensors.sessionDuration,
      breaksTaken: sensors.breaksTaken,
      realtimeData: sensors.realtimeData,
      formatTime: sensors.formatTime,
    }}>
      {children}
      {/* Persistent video + canvas — always mounted, never unmounts on route change */}
      <div
        id="persistent-camera"
        style={{
          position: 'fixed',
          bottom: started ? 16 : -9999,
          right: started ? 16 : -9999,
          width: 1,
          height: 1,
          overflow: 'hidden',
          opacity: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <video ref={videoRef} muted playsInline autoPlay style={{ width: 1, height: 1 }} />
        <canvas ref={canvasRef} style={{ width: 1, height: 1 }} />
      </div>
    </MonitoringContext.Provider>
  );
};
