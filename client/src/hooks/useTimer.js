import { useState, useEffect, useCallback } from 'react';

export function useTimer(initialMinutes, onExpire) {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (onExpire) onExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, timeLeft, onExpire]);

  const pause = useCallback(() => setIsRunning(false), []);
  const resume = useCallback(() => setIsRunning(true), []);
  const reset = useCallback((minutes) => {
    setTimeLeft(minutes * 60);
    setIsRunning(true);
  }, []);

  const formatTime = useCallback(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }, [timeLeft]);

  const getPercentage = useCallback(() => {
    return (timeLeft / (initialMinutes * 60)) * 100;
  }, [timeLeft, initialMinutes]);

  return {
    timeLeft,
    isRunning,
    formatTime,
    getPercentage,
    pause,
    resume,
    reset,
  };
}
