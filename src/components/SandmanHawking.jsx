import { useEffect, useState } from 'react';
import './SandmanHawking.css';

import sandmanIdle from '../assets/sandman-idle.webp';
import sandmanSpeaking from '../assets/sandman-speaking.webp';
import sandmanExcited from '../assets/sandman-excited.webp';
import sandmanListening from '../assets/sandman-listening.webp';

const moodImages = {
  idle: sandmanIdle,
  speaking: sandmanSpeaking,
  excited: sandmanExcited,
  listening: sandmanListening
};

function SandmanHawking({
  selectedSound,
  playbackStatus
}) {
  const [mood, setMood] = useState('idle');
  const [message, setMessage] = useState(
    "Welcome aboard! I'm Sandman Hawking."
  );

  function speak(text) {
    if (!('speechSynthesis' in window)) {
      setMessage('Speech is not supported by this browser.');
      return;
    }

    window.speechSynthesis.cancel();

    const announcement = new SpeechSynthesisUtterance(text);

    announcement.rate = 0.95;
    announcement.pitch = 0.9;
    announcement.volume = 1;

    announcement.onstart = () => setMood('speaking');
    announcement.onend = () => setMood('idle');

    setMood('speaking');
    setMessage(text);

    window.speechSynthesis.speak(announcement);
  }

  function resetSandman() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    setMood('idle');
    setMessage('Standing by. Ready for action.');
  }

  // React to audio playback events.
  useEffect(() => {
    if (playbackStatus === 'playing' && selectedSound) {
      setMood('excited');
      setMessage(`LET'S HEAR IT! ${selectedSound.name}!`);
    } else if (playbackStatus === 'loading' && selectedSound) {
      setMood('listening');
      setMessage(`Getting ready: ${selectedSound.name}.`);
    } else if (playbackStatus === 'unavailable' && selectedSound) {
      setMood('idle');
      setMessage(
        `${selectedSound.name} is selected. Its audio file hasn't been added yet.`
      );
    } else if (playbackStatus === 'error') {
      setMood('idle');
      setMessage('Something went wrong with that audio file.');
    } else if (playbackStatus === 'idle') {
      setMood('idle');
      setMessage('Standing by. Ready for action.');
    }
  }, [playbackStatus, selectedSound]);

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <section className="sandman-section">

      <div className={`sandman-display mood-${mood}`}>

        <div className="sandman-art-placeholder">
          <img
            src={moodImages[mood] || moodImages.idle}
            alt={`Sandman Hawking - ${mood} expression`}
            className="sandman-image"
          />
        </div>

        <div className="sandman-speech">
          <p>{message}</p>
          <span>— Sandman Hawking</span>
        </div>

      </div>

      <div className="sandman-controls">

        <button
          onClick={() =>
            speak(
              "Welcome aboard! I'm Sandman Hawking. Let's make some noise!"
            )
          }
        >
          TEST VOICE
        </button>

        <button
          onClick={() => {
            setMood('excited');
            setMessage("LET'S MAKE SOME NOISE!");
          }}
        >
          TEST EXCITED
        </button>

        <button
          onClick={() => {
            setMood('listening');
            setMessage("I'm all ears. What's that sound?");
          }}
        >
          TEST LISTENING
        </button>

        <button onClick={resetSandman}>
          RESET
        </button>

      </div>

    </section>
  );
}

export default SandmanHawking;
