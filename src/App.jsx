import { useState, useEffect } from 'react';
import './App.css';
import sounds from './data/sounds';
import SandmanHawking from './components/SandmanHawking';
import useSoundPlayer from './hooks/useSoundPlayer';

const keypadKeys = [
  '1', '2', '3',
  '4', '5', '6',
  '7', '8', '9',
  '*', '0', '#'
];

const SOUNDS_PER_BANK = 12;
const INITIAL_SOUND_COUNT = 192;

// Automatically assign sounds to banks and keypad keys.
const assignedSounds = sounds.map((sound, index) => ({
  ...sound,
  bank: Math.floor(index / SOUNDS_PER_BANK) + 1,
  key: keypadKeys[index % SOUNDS_PER_BANK]
}));

// Generate the required number of banks.
const bankCount = Math.max(
  Math.ceil(sounds.length / SOUNDS_PER_BANK),
  Math.ceil(INITIAL_SOUND_COUNT / SOUNDS_PER_BANK)
);

const banks = Array.from({ length: bankCount }, (_, index) => ({
  id: index + 1,
  name: `BANK ${String(index + 1).padStart(2, '0')}`
}));

const categories = [
  'Animal Sounds',
  'Cinematic Effects',
  'Musical Sounds',
  'Alarms',
  'Unconventional Sounds',
  'Custom Categories'
];

function App() {
  const [selectedKey, setSelectedKey] = useState(null);
  const [selectedSoundId, setSelectedSoundId] = useState(null);

  const [activeBank, setActiveBank] = useState(1);
  const [activeCategory, setActiveCategory] = useState('Animal Sounds');
  const [searchQuery, setSearchQuery] = useState('');

  // Audio playback engine.
  const {
    playSound,
    stopSound,
    changeVolume,
    volume,
    playingSoundId,
    playbackStatus
  } = useSoundPlayer();

  // Sounds assigned to the active bank.
  const activeBankSounds = assignedSounds.filter(
    (sound) => sound.bank === activeBank
  );

  // Currently selected sound.
  const selectedSound = assignedSounds.find(
    (sound) => sound.id === selectedSoundId
  );

  // Filter the library by category and search.
  const filteredSounds = sounds.filter((sound) => {
    const matchesCategory = sound.category === activeCategory;
    const searchText = searchQuery.toLowerCase().trim();

    const matchesSearch =
      (sound.name ?? '').toLowerCase().includes(searchText) ||
      (sound.description ?? '').toLowerCase().includes(searchText) ||
      (sound.keywords ?? []).some((keyword) =>
        typeof keyword === 'string' &&
        keyword.toLowerCase().includes(searchText)
      );

    return matchesCategory && matchesSearch;
  });

  // Select and play a keypad sound.
  function selectSound(key) {
    const sound = activeBankSounds.find(
      (item) => item.key === key
    );

    setSelectedKey(key);
    setSelectedSoundId(sound?.id ?? null);

    playSound(sound);
  }

  // Select and play a sound from the library.
  function selectLibrarySound(soundId) {
    const sound = assignedSounds.find(
      (item) => item.id === soundId
    );

    if (!sound) return;

    setActiveBank(sound.bank);
    setSelectedKey(sound.key);
    setSelectedSoundId(sound.id);

    playSound(sound);
  }

  // Switch banks and clear the previous selection.
  function selectBank(bankId) {
    stopSound();

    setActiveBank(bankId);
    setSelectedKey(null);
    setSelectedSoundId(null);
  }

  function goToPreviousBank() {
    if (activeBank > 1) {
      selectBank(activeBank - 1);
    }
  }

  function goToNextBank() {
    if (activeBank < banks.length) {
      selectBank(activeBank + 1);
    }
  }

  // Physical keyboard support.
  useEffect(() => {
    function handleKeyDown(event) {
      const activeElement = document.activeElement;

      if (
        activeElement?.tagName === 'INPUT' ||
        activeElement?.tagName === 'TEXTAREA' ||
        activeElement?.isContentEditable
      ) {
        return;
      }

      if (keypadKeys.includes(event.key)) {
        selectSound(event.key);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeBank]);

  return (
    <div className="app">

      {/* HEADER */}
      <header className="app-header">
        <h1>PERSONAL SOUNDBOARD</h1>
        <p>Welcome to the sound experience.</p>
      </header>

      <main>

        {/* SANDMAN HAWKING */}
        <SandmanHawking
          selectedSound={selectedSound}
          playbackStatus={playbackStatus}
        />

        {/* SOUNDBOARD SECTION */}
        <section className="soundboard-section">

          <h2>Soundboard</h2>
          <p>Select a key to explore the soundboard.</p>

          <div className="bank-header">
            <h3>{banks[activeBank - 1].name}</h3>
            <p>12 sound slots</p>
          </div>

          {/* BANK NAVIGATION */}
          <div className="bank-navigation">

            <button
              className="bank-arrow"
              onClick={goToPreviousBank}
              disabled={activeBank === 1}
            >
              PREVIOUS
            </button>

            <div className="bank-list">
              {banks.map((bank) => (
                <button
                  key={bank.id}
                  className={`bank-button ${
                    activeBank === bank.id ? 'active-bank' : ''
                  }`}
                  onClick={() => selectBank(bank.id)}
                  aria-pressed={activeBank === bank.id}
                >
                  {String(bank.id).padStart(2, '0')}
                </button>
              ))}
            </div>

            <button
              className="bank-arrow"
              onClick={goToNextBank}
              disabled={activeBank === banks.length}
            >
              NEXT
            </button>

          </div>

          {/* NUMERICAL KEYPAD */}
          <div className="keypad">
            {keypadKeys.map((key) => {
              const assignedSound = activeBankSounds.find(
                (sound) => sound.key === key
              );

              return (
                <button
                  key={key}
                  className={`keypad-button ${
                    selectedKey === key ? 'selected' : ''
                  }`}
                  onClick={() => selectSound(key)}
                  aria-label={`Key ${key}: ${
                    assignedSound?.name ?? 'Empty slot'
                  }`}
                  aria-pressed={selectedKey === key}
                >
                  <span>{key}</span>

                  <small>
                    {assignedSound?.name ?? 'EMPTY SLOT'}
                  </small>
                </button>
              );
            })}
          </div>

          {/* SELECTED SOUND DISPLAY */}
          <div className="selected-sound">

            {selectedKey === null ? (
              <p>No key selected.</p>
            ) : (
              <p>
                Selected:{' '}
                <strong>
                  {selectedSound?.name ?? 'Unassigned'}
                </strong>
                {' — Key '}
                <strong>{selectedKey}</strong>
                {' in '}
                <strong>{banks[activeBank - 1].name}</strong>
              </p>
            )}

          </div>

          {/* AUDIO PLAYBACK CONTROLS */}
          <section className="playback-controls">

            <h3>Audio Controls</h3>

            <p>
              Playback status:{' '}
              <strong>{playbackStatus.toUpperCase()}</strong>
            </p>

            {playingSoundId && (
              <p>
                Currently playing:{' '}
                <strong>
                  {assignedSounds.find(
                    (sound) => sound.id === playingSoundId
                  )?.name}
                </strong>
              </p>
            )}

            <div className="audio-buttons">

              <button
                onClick={() => playSound(selectedSound)}
                disabled={!selectedSound?.audioSrc}
              >
                REPLAY SOUND
              </button>

              <button
                onClick={stopSound}
                disabled={!playingSoundId}
              >
                STOP SOUND
              </button>

            </div>

            <div className="volume-control">

              <label htmlFor="sound-volume">
                Volume: {Math.round(volume * 100)}%
              </label>

              <input
                id="sound-volume"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={(event) =>
                  changeVolume(Number(event.target.value))
                }
              />

            </div>

          </section>

          <p className="bank-notice">
            Select a keypad slot to view its assigned sound.
          </p>

        </section>

        {/* SOUND MANUAL */}
        <section className="sound-manual-section">

          <h2>Sound Manual</h2>

          <p>
            Your complete guide to every sound, bank and keypad assignment.
          </p>

          {banks.map((bank) => {
            const bankSounds = assignedSounds.filter(
              (sound) => sound.bank === bank.id
            );

            return (
              <div className="manual-bank" key={bank.id}>

                <h3>{bank.name}</h3>

                <div className="manual-sound-list">

                  {keypadKeys.map((key) => {
                    const sound = bankSounds.find(
                      (item) => item.key === key
                    );

                    return (
                      <article
                        className={`manual-sound-card ${
                          selectedSoundId === sound?.id
                            ? 'active-manual-sound'
                            : ''
                        }`}
                        key={key}
                      >

                        <strong className="manual-key">
                          {key}
                        </strong>

                        <div className="manual-sound-info">

                          <h4>
                            {sound?.name ?? 'EMPTY SLOT'}
                          </h4>

                          <p>
                            {sound?.description ??
                              'No sound assigned to this key yet.'}
                          </p>

                          {sound && (
                            <>
                              <span>{sound.category}</span>

                              <span
                                className={`sound-status ${
                                  playingSoundId === sound.id
                                    ? 'sound-playing'
                                    : sound.audioSrc
                                    ? 'sound-ready'
                                    : 'sound-pending'
                                }`}
                              >
                                {playingSoundId === sound.id
                                  ? 'PLAYING'
                                  : sound.audioSrc
                                  ? 'READY'
                                  : 'PENDING'}
                              </span>
                            </>
                          )}

                        </div>

                      </article>
                    );
                  })}

                </div>

              </div>
            );
          })}

        </section>

        {/* SOUND CATEGORIES */}
        <section className="category-section">

          <h2>Sound Categories</h2>
          <p>Explore sounds by category.</p>

          <div className="category-list">

            {categories.map((category) => (
              <button
                key={category}
                className={`category-button ${
                  activeCategory === category
                    ? 'active-category'
                    : ''
                }`}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}

          </div>

        </section>

        {/* SEARCHABLE SOUND LIBRARY */}
        <section className="library-section">

          <h2>Sound Library</h2>

          <div className="library-header">
            <p>Currently browsing:</p>
            <h3>{activeCategory}</h3>
          </div>

          <div className="search-container">

            <input
              type="search"
              className="sound-search"
              placeholder="Search sounds by name or keyword..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              aria-label="Search the sound library"
            />

            {searchQuery && (
              <button
                className="clear-search"
                onClick={() => setSearchQuery('')}
              >
                CLEAR
              </button>
            )}

          </div>

          <p className="search-results-count">
            {filteredSounds.length} sounds found
          </p>

          <div className="sound-results">

            {filteredSounds.length > 0 ? (
              filteredSounds.map((sound) => (
                <article
                  className={`sound-card ${
                    selectedSoundId === sound.id
                      ? 'active-sound-card'
                      : ''
                  }`}
                  key={sound.id}
                  onClick={() => selectLibrarySound(sound.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      event.preventDefault();
                      selectLibrarySound(sound.id);
                    }
                  }}
                  aria-pressed={selectedSoundId === sound.id}
                  aria-label={`Select ${sound.name}`}
                >

                  <h3>{sound.name}</h3>
                  <p>{sound.description}</p>
                  <span>{sound.category}</span>

                  {/* LIVE SOUND AVAILABILITY */}
                  <span
                    className={`sound-status ${
                      playingSoundId === sound.id
                        ? 'sound-playing'
                        : sound.audioSrc
                        ? 'sound-ready'
                        : 'sound-pending'
                    }`}
                  >
                    {playingSoundId === sound.id
                      ? 'PLAYING'
                      : sound.audioSrc
                      ? 'READY'
                      : 'PENDING'}
                  </span>

                </article>
              ))
            ) : (
              <div className="library-empty">

                <p>
                  {searchQuery
                    ? 'No sounds match your search.'
                    : 'No sounds have been added to this category yet.'}
                </p>

                <p>
                  Your curated sound collection will appear here.
                </p>

              </div>
            )}

          </div>

        </section>

      </main>

      {/* FOOTER */}
      <footer>
        <p>PERSONAL SOUNDBOARD © 2026</p>
      </footer>

    </div>
  );
}

export default App;
