import { useState, useEffect, useRef, useCallback } from 'react';

const COLORS = {
  good: '#10b981',
  warning: '#f59e0b',
  bad: '#ef4444',
  skeleton: '#4f46e5',
  joint: '#6366f1'
};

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

export const useCamera = (videoRef, canvasRef, onBreakDetected) => {
  const [status, setStatus] = useState('Waiting for TF...');
  const [isRunning, setIsRunning] = useState(false);
  const [postureScore, setPostureScore] = useState(100);
  const [currentPosture, setCurrentPosture] = useState('unknown');
  const [modelReady, setModelReady] = useState(false);
  // Store latest keypoints so the visible canvas on LiveMonitor can draw them
  const [latestKeypoints, setLatestKeypoints] = useState(null);
  const [personDetected, setPersonDetected] = useState(false);

  const detectorRef = useRef(null);
  const runningRef = useRef(false);
  const stateRef = useRef({
    baselineShoulderY: null,
    frameCount: 0,
    absentFrames: 0,
    standingFrames: 0,
  });
  const onBreakRef = useRef(onBreakDetected);
  useEffect(() => { onBreakRef.current = onBreakDetected; }, [onBreakDetected]);

  // Load model on mount
  useEffect(() => {
    let mounted = true;
    const waitAndLoad = async () => {
      let attempts = 0;
      while ((!window.tf || !window.poseDetection) && attempts < 30) {
        await new Promise(r => setTimeout(r, 500));
        attempts++;
      }
      const tf = window.tf;
      const pd = window.poseDetection;
      if (!tf || !pd) { if (mounted) setStatus('TensorFlow not available'); return; }
      try {
        if (mounted) setStatus('Loading AI Model...');
        await tf.ready();
        try { await tf.setBackend('webgl'); } catch (e) { console.warn('WebGL backend fallback'); }
        const model = pd.SupportedModels.MoveNet;
        const detector = await pd.createDetector(model, {
          modelType: pd.movenet.modelType.SINGLEPOSE_LIGHTNING,
          enableSmoothing: true
        });
        if (mounted) {
          detectorRef.current = detector;
          setModelReady(true);
          setStatus('AI Model Ready');
          console.log('[useCamera] MoveNet loaded');
        }
      } catch (e) {
        console.error('[useCamera] Model load failed:', e);
        if (mounted) setStatus('Model failed: ' + e.message);
      }
    };
    waitAndLoad();
    return () => { mounted = false; };
  }, []);

  const analyzePosture = useCallback((keypoints, frameH) => {
    const kp = {};
    keypoints.forEach(k => { kp[k.name] = k; });
    const s = stateRef.current;
    const mainParts = ['nose', 'left_shoulder', 'right_shoulder', 'left_hip', 'right_hip'];
    const vis = mainParts.filter(p => kp[p] && kp[p].score > 0.3);
    if (vis.length < 3) { s.absentFrames++; return { status: 'absent', postureScore: 0, isSlouching: false, isStanding: false }; }
    s.absentFrames = 0;
    const lS = kp.left_shoulder, rS = kp.right_shoulder;
    const sMY = (lS.score > 0.3 && rS.score > 0.3) ? (lS.y + rS.y) / 2 : (lS.score > rS.score ? lS.y : rS.y);
    const sMX = (lS.score > 0.3 && rS.score > 0.3) ? (lS.x + rS.x) / 2 : (lS.score > rS.score ? lS.x : rS.x);
    const lH = kp.left_hip, rH = kp.right_hip;
    const hMY = (lH && lH.score > 0.3 && rH && rH.score > 0.3) ? (lH.y + rH.y) / 2 : ((lH && lH.score > 0.3) ? lH.y : (rH ? rH.y : sMY + 100));
    const dx = kp.nose.x - sMX, dy = sMY - kp.nose.y;
    const angle = Math.atan2(Math.abs(dx), Math.max(dy, 1)) * (180 / Math.PI);
    const headDrop = sMY - kp.nose.y, torso = hMY - sMY;
    const headRatio = torso > 0 ? headDrop / torso : 1;
    let score = 100;
    if (angle > 15) score -= (angle - 15) * 2.5;
    if (headRatio < 0.3) score -= 20;
    score = Math.max(0, Math.min(100, Math.round(score)));
    if (s.frameCount <= 15 && s.frameCount > 3) {
      if (!s.baselineShoulderY) s.baselineShoulderY = sMY;
      else s.baselineShoulderY = s.baselineShoulderY * 0.8 + sMY * 0.2;
    }
    let isStanding = false;
    if (s.baselineShoulderY) {
      const moveRatio = (s.baselineShoulderY - sMY) / frameH;
      if (moveRatio > 0.15) { s.standingFrames++; if (s.standingFrames >= 10) isStanding = true; }
      else { s.standingFrames = Math.max(0, s.standingFrames - 1); }
    }
    return { status: isStanding ? 'standing' : 'sitting', postureScore: score, isSlouching: score < 60, isStanding };
  }, []);

  const startCamera = useCallback(async () => {
    console.log('[useCamera] startCamera called');
    if (!detectorRef.current) { setStatus('Model not loaded yet'); return; }
    if (!videoRef.current) { setStatus('Video element not ready'); return; }

    try {
      setStatus('Requesting camera...');
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false
      });
      const video = videoRef.current;
      video.srcObject = stream;
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = () => video.play().then(resolve).catch(reject);
        setTimeout(() => reject(new Error('Video timeout')), 10000);
      });

      const vw = video.videoWidth || 640;
      const vh = video.videoHeight || 480;
      console.log('[useCamera] Camera live:', vw, 'x', vh);

      runningRef.current = true;
      setIsRunning(true);
      setStatus('Analyzing Posture');
      stateRef.current = { baselineShoulderY: null, frameCount: 0, absentFrames: 0, standingFrames: 0 };

      const detector = detectorRef.current;

      // Use setInterval instead of requestAnimationFrame — survives tab switches
      const intervalId = setInterval(async () => {
        if (!runningRef.current) { clearInterval(intervalId); return; }
        try {
          const poses = await detector.estimatePoses(video);
          if (poses && poses.length > 0 && poses[0].keypoints) {
            stateRef.current.frameCount++;
            const analysis = analyzePosture(poses[0].keypoints, vh);
            setLatestKeypoints({ keypoints: poses[0].keypoints, analysis, vw, vh });
            setPostureScore(analysis.postureScore);
            setPersonDetected(analysis.status !== 'absent');
            if (analysis.isStanding) setCurrentPosture('standing');
            else if (analysis.isSlouching) setCurrentPosture('slouching');
            else setCurrentPosture('good');
            if (stateRef.current.absentFrames >= 30 && onBreakRef.current) {
              onBreakRef.current();
              stateRef.current.absentFrames = 0;
            }
          } else {
            setPersonDetected(false);
            setLatestKeypoints({ keypoints: null, analysis: null, vw, vh });
          }
        } catch (e) { /* detection cycle error, continue */ }
      }, 100); // ~10 FPS — reliable across tab switches

      // Store interval ID for cleanup
      runningRef.current = intervalId;

    } catch (e) {
      console.error('[useCamera] Camera failed:', e);
      setStatus('Camera error: ' + e.message);
    }
  }, [analyzePosture, videoRef]);

  const stopCamera = useCallback(() => {
    console.log('[useCamera] stopCamera');
    if (typeof runningRef.current === 'number') clearInterval(runningRef.current);
    runningRef.current = false;
    setIsRunning(false);
    setLatestKeypoints(null);
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
    setStatus('Camera Off');
    setCurrentPosture('unknown');
    setPersonDetected(false);
  }, [videoRef]);

  useEffect(() => {
    return () => {
      if (typeof runningRef.current === 'number') clearInterval(runningRef.current);
      runningRef.current = false;
    };
  }, []);

  return { startCamera, stopCamera, isRunning, status, postureScore, currentPosture, modelReady, latestKeypoints, personDetected };
};
