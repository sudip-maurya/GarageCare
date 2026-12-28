import { useState, useEffect, useCallback, lazy, Suspense, Component } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import './splashScreen.css';

// Simple one-line switch: set to false to instantly restore the flat blueprint image loading page
const USE_3D_BIKE = true;

const FULL_LOGO = '/assets/maurya-automobiles-logo-navbar.png';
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

// Lazy-load Three.js & GLTFLoader in a separate chunk strictly after first paint
const LazyMotorcycle3D = lazy(() => import('./Motorcycle3D'));

class Bike3DErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    if (this.props.onError) this.props.onError();
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

/**
 * Branded GarageCare loading screen with blueprint motorcycle animation.
 * Keeps the flat blueprint image as instant fallback; optionally cross-fades to a lazy 3D model.
 */
const SplashScreen = ({
  isTimeout = false,
  onRetry
}) => {
  const [msgIndex, setMsgIndex] = useState(0);
  const [isSlowLoad, setIsSlowLoad] = useState(false);
  const [isReducedMotion] = useState(
    () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const [is3DReady, setIs3DReady] = useState(false);
  const [is3DFailed, setIs3DFailed] = useState(false);
  const [hasDraggedBike, setHasDraggedBike] = useState(false);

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

  const handle3DReady = useCallback(() => {
    setIs3DReady(true);
  }, []);

  const handle3DError = useCallback(() => {
    setIs3DFailed(true);
    setIs3DReady(false);
  }, []);

  const handleFirstDrag = useCallback(() => {
    setHasDraggedBike(true);
  }, []);

  // Under reduced motion, 3D still mounts for manual drag (auto-rotation & hover-follow disabled)
  const use3DMode = USE_3D_BIKE && !is3DFailed;
  const show3DActive = use3DMode && is3DReady;
  // Emergency fallback ONLY: never render the flat bike photo while 3D is loading normally
  const show2DFallback = !USE_3D_BIKE || is3DFailed;

  const allMessages = [...STATUS_MESSAGES, SLOW_LOAD_MESSAGE];
  const activeMsgIndex = isSlowLoad ? STATUS_MESSAGES.length : msgIndex;

  return (
    <div className="splash-screen" role="status" aria-live="polite">
      {/* Continuous full-screen blueprint dotted grid (faint left, slightly stronger right) */}
      <div className="splash-blueprint-grid" aria-hidden="true" />

      {/* Left-aligned Brand & Loading Content */}
      <div className="splash-content">
        <img
          src={FULL_LOGO}
          alt="Maurya Automobiles"
          className="splash-full-logo splash-enter splash-enter-1"
          draggable={false}
        />

        <div className="splash-accent-line splash-enter splash-enter-2" aria-hidden="true" />

        {!isTimeout ? (
          <>
            <div className="splash-status-stack splash-enter splash-enter-3">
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
              className="splash-progress-wrap splash-enter splash-enter-4"
              role="progressbar"
              aria-label="Loading GarageCare"
            >
              <div className="splash-progress-track">
                <span className="splash-progress-fill" />
              </div>
            </div>

            <div className="splash-dots splash-enter splash-enter-5" aria-hidden="true">
              <span className="splash-dot" />
              <span className="splash-dot" />
              <span className="splash-dot" />
            </div>
          </>
        ) : (
          <div className="splash-timeout-block splash-enter splash-enter-3">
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
        <div className={`splash-bike-frame${show3DActive ? ' is-3d-active' : ''}`}>
          {/* Soft subtle blue glow beneath the wheels in 3D mode */}
          {use3DMode && (
            <div className={`splash-3d-floor-glow${show3DActive ? ' is-visible' : ''}`} />
          )}

          {/* Emergency fallback ONLY (when USE_3D_BIKE is false, WebGL fails, or reduced motion) */}
          {show2DFallback && (
            <div className="splash-bike-reveal splash-2d-layer">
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
          )}

          {/* Lazy-loaded real-time 3D blueprint bike — starts loading immediately, fades in smoothly */}
          {use3DMode && (
            <div className={`splash-3d-layer${show3DActive ? ' is-visible' : ''}`}>
              <Bike3DErrorBoundary onError={handle3DError}>
                <Suspense fallback={null}>
                  <LazyMotorcycle3D
                    onReady={handle3DReady}
                    onError={handle3DError}
                    onFirstDrag={handleFirstDrag}
                    reducedMotion={isReducedMotion}
                  />
                </Suspense>
              </Bike3DErrorBoundary>
            </div>
          )}

          {use3DMode && (
            <span
              className={`splash-drag-hint${show3DActive && !hasDraggedBike ? ' is-visible' : ''}`}
              aria-hidden="true"
            >
              Drag to rotate
            </span>
          )}

          {show2DFallback && <span className="splash-headlamp-glow" />}
          <div className="splash-scan-sweep" />
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
