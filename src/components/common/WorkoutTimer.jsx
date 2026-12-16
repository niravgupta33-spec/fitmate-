// WorkoutTimer Component — Stopwatch & Rest Countdown (Lectures 31-36: useState, useEffect, useRef)
import { useState, useEffect, useRef } from 'react';
import { FiPlay, FiPause, FiRotateCcw, FiFlag, FiClock } from 'react-icons/fi';
import './Common.css';

const REST_PRESETS = [30, 60, 90, 120];

const formatStopwatch = (totalMs) => {
  const minutes = Math.floor(totalMs / 60000);
  const seconds = Math.floor((totalMs % 60000) / 1000);
  const tenths = Math.floor((totalMs % 1000) / 100);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`;
};

const formatCountdown = (totalSeconds) => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const WorkoutTimer = () => {
  const [mode, setMode] = useState('stopwatch'); // 'stopwatch' | 'rest'
  const [running, setRunning] = useState(false);

  // Stopwatch state
  const [elapsedMs, setElapsedMs] = useState(0);
  const [laps, setLaps] = useState([]);
  const startTimeRef = useRef(0);
  const elapsedRef = useRef(0);
  elapsedRef.current = elapsedMs;

  // Rest countdown state
  const [restDuration, setRestDuration] = useState(60);
  const [remainingSec, setRemainingSec] = useState(60);
  const [restFinished, setRestFinished] = useState(false);

  const intervalRef = useRef(null);

  // Clear interval helper
  const clearTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    if (!running) {
      clearTimer();
      return;
    }

    if (mode === 'stopwatch') {
      startTimeRef.current = Date.now() - elapsedRef.current;
      intervalRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startTimeRef.current);
      }, 100);
    } else {
      intervalRef.current = setInterval(() => {
        setRemainingSec((prev) => {
          if (prev <= 1) {
            setRunning(false);
            setRestFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return clearTimer;
  }, [running, mode]);

  const handleModeSwitch = (nextMode) => {
    if (nextMode === mode) return;
    setRunning(false);
    setRestFinished(false);
    setMode(nextMode);
  };

  const handleToggle = () => {
    if (mode === 'rest' && remainingSec === 0) {
      setRemainingSec(restDuration);
    }
    setRestFinished(false);
    setRunning((prev) => !prev);
  };

  const handleReset = () => {
    setRunning(false);
    setRestFinished(false);
    if (mode === 'stopwatch') {
      setElapsedMs(0);
      setLaps([]);
    } else {
      setRemainingSec(restDuration);
    }
  };

  const handleLap = () => {
    if (mode === 'stopwatch' && elapsedMs > 0) {
      setLaps((prev) => [elapsedMs, ...prev]);
    }
  };

  const handlePreset = (sec) => {
    setRunning(false);
    setRestFinished(false);
    setRestDuration(sec);
    setRemainingSec(sec);
  };

  const restProgress = restDuration > 0 ? Math.round(((restDuration - remainingSec) / restDuration) * 100) : 0;

  return (
    <section className="workout-timer-card" aria-label="Workout Stopwatch and Rest Timer">
      <div className="workout-timer-header">
        <div className="workout-timer-title">
          <FiClock />
          <span>Workout Timer</span>
        </div>
        <div className="workout-timer-modes" role="tablist" aria-label="Timer mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'stopwatch'}
            className={`timer-mode-btn ${mode === 'stopwatch' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('stopwatch')}
          >
            Stopwatch
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'rest'}
            className={`timer-mode-btn ${mode === 'rest' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('rest')}
          >
            Rest Timer
          </button>
        </div>
      </div>

      <div className="workout-timer-display" aria-live="polite">
        {mode === 'stopwatch' ? formatStopwatch(elapsedMs) : formatCountdown(remainingSec)}
      </div>

      {mode === 'rest' && (
        <>
          <div className="timer-presets" aria-label="Rest duration presets">
            {REST_PRESETS.map((sec) => (
              <button
                key={sec}
                type="button"
                className={`timer-preset-btn ${restDuration === sec ? 'active' : ''}`}
                onClick={() => handlePreset(sec)}
              >
                {sec}s
              </button>
            ))}
          </div>
          <div className="timer-progress-track">
            <div className="timer-progress-fill" style={{ width: `${restProgress}%` }} />
          </div>
          {restFinished && (
            <p className="timer-done-msg" role="status">
              Rest complete! Ready for your next set.
            </p>
          )}
        </>
      )}

      <div className="workout-timer-controls">
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleToggle}
          aria-label={running ? 'Pause timer' : 'Start timer'}
        >
          {running ? <><FiPause /> Pause</> : <><FiPlay /> Start</>}
        </button>

        {mode === 'stopwatch' && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleLap}
            disabled={!running && elapsedMs === 0}
            aria-label="Record lap"
          >
            <FiFlag /> Lap
          </button>
        )}

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleReset}
          aria-label="Reset timer"
        >
          <FiRotateCcw /> Reset
        </button>
      </div>

      {mode === 'stopwatch' && laps.length > 0 && (
        <ul className="timer-laps-list" aria-label="Recorded laps">
          {laps.map((lapMs, idx) => (
            <li key={`${lapMs}-${idx}`} className="timer-lap-item">
              <span>Lap {laps.length - idx}</span>
              <span className="timer-lap-time">{formatStopwatch(lapMs)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default WorkoutTimer;
