import { useState, useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import './splashScreen.css';

const GARAGECARE_LOGO = '/images/garagecare-logo.jpeg';
const BIKE_BLUEPRINT_IMG = '/assets/bullet-blueprint.jpg';

const STATUS_MESSAGES = [
  'Connecting to your workshop...',
  'Loading service records...',
  "Checking today's jobs...",
  'Almost ready...'
];

const SLOW_LOAD_MESSAGE =
  'Waking up the server — first load can take a little longer.';

const ROTATE_INTERVAL_MS = 2200;
const SLOW_LOAD_THRESHOLD_MS = 8000;

/**
 * Branded GarageCare loading screen with blueprint motorcycle animation.
 * Preserves existing timeout/retry props and loading behavior.
 */
const SplashScreen = ({
  garageName,
  isTimeout = false,
  onRetry
}) => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [imgError, setImgError] = useState(false);

  // Ensure dark navy body/html background while loading screen is mounted (prevents white overscroll/flash)
  useEffect(() => {
    const prevBodyBg = document.body.style.backgroundColor;
    const prevHtmlBg = document.documentElement.style.backgroundColor;
    document.body.style.backgroundColor = '#050b18';
    document.documentElement.style.backgroundColor = '#050b18';
    return () => {
      document.body.style.backgroundColor = prevBodyBg;
      document.documentElement.style.backgroundColor = prevHtmlBg;
    };
  }, []);

  // Rotate status text every ~2.2s; stop and switch after 8s of loading
  useEffect(() => {
    if (isTimeout) return undefined;

    const rotateTimer = setInterval(() => {
      setMsgIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, ROTATE_INTERVAL_MS);

    const slowTimer = setTimeout(() => {
      setIsSlowLoad(true);
      clearInterval(rotateTimer);
    }, SLOW_LOAD_THRESHOLD_MS);

    return () => {
      clearInterval(rotateTimer);
      clearTimeout(slowTimer);
    };
  }, [isTimeout]);

  // Resolve garage name, defaulting cleanly to "MAURYA AUTOMOBILE"
  const rawGarageName = (() => {
    if (garageName && garageName.trim()) return garageName.trim();
    try {
      return (
        localStorage.getItem('gc_garage_name') ||
        localStorage.getItem('garage_name') ||
        ''
      ).trim();
    } catch {
      return '';
    }
  })();

  const displayGarageName =
    !rawGarageName || rawGarageName.toLowerCase() === 'maurya automobiles'
      ? 'MAURYA AUTOMOBILE'
      : rawGarageName.toUpperCase();

  const allMessages = [...STATUS_MESSAGES, SLOW_LOAD_MESSAGE];
  const activeMsgIndex = isSlowLoad ? STATUS_MESSAGES.length : msgIndex;

  return (
    <div className="splash-screen" role="status" aria-live="polite">
      {/* Continuous full-screen blueprint dotted grid (faint left, slightly stronger right) */}
      <div className="splash-blueprint-grid" aria-hidden="true" />

      {/* Left-aligned Brand & Loading Content */}
      <div className="splash-content">
        <div className="splash-logo-wrap splash-enter splash-enter-1">
          {!imgError ? (
            <img
              src={GARAGECARE_LOGO}
              alt="GarageCare"
              className="splash-logo-img"
              onError={() => setImgError(true)}
            />
          ) : (
            <svg
              className="splash-logo-fallback"
              viewBox="0 0 48 48"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <polygon
                points="24,4 42,14 42,34 24,44 6,34 6,14"
                stroke="#0F172A"
                strokeWidth="3.2"
                fill="none"
              />
              <line x1="16" y1="16" x2="32" y2="32" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
              <line x1="32" y1="16" x2="16" y2="32" stroke="#0F172A" strokeWidth="3.6" strokeLinecap="round" />
            </svg>
          )}
        </div>

        <h1 className="splash-wordmark splash-enter splash-enter-2">
          Garage<span>Care</span>
        </h1>

        <p className="splash-subtitle splash-enter splash-enter-3">
          {displayGarageName}
        </p>

        <div className="splash-accent-line splash-enter splash-enter-4" aria-hidden="true" />

        {!isTimeout ? (
          <>
            <div className="splash-status-stack splash-enter splash-enter-5">
              {allMessages.map((text, idx) => {
                const isActive = idx === activeMsgIndex;
                return (
                  <p
                    key={text}
                    className={`splash-status-text${isActive ? ' is-active' : ''}`}
                    aria-hidden={!isActive}
                  >
                    {text}
                  </p>
                );
              })}
            </div>

            <div
              className="splash-progress-wrap splash-enter splash-enter-6"
              role="progressbar"
              aria-label="Loading GarageCare"
            >
              <div className="splash-progress-track">
                <span className="splash-progress-fill" />
              </div>
            </div>

            <div className="splash-dots splash-enter splash-enter-7" aria-hidden="true">
              <span className="splash-dot" />
              <span className="splash-dot" />
              <span className="splash-dot" />
            </div>
          </>
        ) : (
          <div className="splash-timeout-block splash-enter splash-enter-5">
            <div className="splash-timeout-msg">
              <AlertTriangle size={16} aria-hidden="true" />
              <span>Unable to reach the server. It may take a moment to wake up.</span>
            </div>

            <button
              type="button"
              className="splash-retry-btn"
              onClick={onRetry}
              autoFocus
            >
              <RefreshCw size={15} aria-hidden="true" />
              <span>Retry connection</span>
            </button>
          </div>
        )}
      </div>

      {/* Right / Bottom Blueprint Motorcycle Stage */}
      <div className="splash-bike-stage" aria-hidden="true">
        <div className="splash-measure-layer">
          <div className="splash-measure-line is-h is-h1">
            <span className="splash-measure-pulse" />
          </div>
          <div className="splash-measure-line is-h is-h2">
            <span className="splash-measure-pulse" />
          </div>
          <div className="splash-measure-line is-v is-v1">
            <span className="splash-measure-pulse" />
          </div>
          <div className="splash-measure-line is-v is-v2">
            <span className="splash-measure-pulse" />
          </div>
        </div>
        <div className="splash-bike-frame">
          <div className="splash-bike-reveal">
            <img
              src={BIKE_BLUEPRINT_IMG}
              alt=""
              className="splash-bike-img"
              width={1350}
              height={740}
              decoding="async"
              draggable={false}
            />
          </div>
          <span className="splash-headlamp-glow" />
          <div className="splash-scan-sweep" />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
