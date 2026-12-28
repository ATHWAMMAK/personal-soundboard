import { useEffect, useRef, useState } from 'react';

function useSoundPlayer() {
  const audioRef = useRef(null);

  const [playingSoundId, setPlayingSoundId] = useState(null);
  const [volume, setVolume] = useState(0.7);
  const [playbackStatus, setPlaybackStatus] = useState('idle');

  // Stop the currently playing sound.
  function stopSound() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    setPlayingSoundId(null);
    setPlaybackStatus('idle');
  }

  // Play a selected sound.
  async function playSound(sound) {
    // Always stop the previous sound first.
    stopSound();

    // Check whether an audio file is available.
    if (!sound?.audioSrc) {
      setPlaybackStatus('unavailable');
      return;
    }

    const audio = new Audio(
  `${import.meta.env.BASE_URL}${sound.audioSrc.replace(/^\/+/, '')}`
);

    audio.volume = volume;
    audioRef.current = audio;

    setPlayingSoundId(sound.id);
    setPlaybackStatus('loading');

    audio.oncanplaythrough = () => {
      if (audioRef.current === audio) {
        setPlaybackStatus('playing');
      }
    };

    audio.onended = () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setPlayingSoundId(null);
        setPlaybackStatus('idle');
      }
    };

    audio.onerror = () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setPlayingSoundId(null);
        setPlaybackStatus('error');
      }
    };

    try {
      await audio.play();
    } catch {
      if (audioRef.current === audio) {
        audioRef.current = null;
        setPlayingSoundId(null);
        setPlaybackStatus('error');
      }
    }
  }

  // Change playback volume.
  function changeVolume(nextVolume) {
    const safeVolume = Math.min(1, Math.max(0, nextVolume));

    setVolume(safeVolume);

    if (audioRef.current) {
      audioRef.current.volume = safeVolume;
    }
  }

  // Clean up audio when the component unmounts.
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  return {
    playSound,
    stopSound,
    changeVolume,
    volume,
    playingSoundId,
    playbackStatus
  };
}

export default useSoundPlayer;
