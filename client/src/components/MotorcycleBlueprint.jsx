import { useId } from 'react';

const FRONT_AXLE = { x: 215, y: 388 };
const REAR_AXLE = { x: 710, y: 388 };

/**
 * Generates 32 classic cross-laced tangential wire spokes for a wheel hub/rim pair.
 * Pure static geometry so paths remain crisp and deterministic at every viewport size.
 */
function buildSpokes(cx, cy, hubR = 17, rimR = 74, pairs = 16) {
  const spokes = [];
  for (let i = 0; i < pairs; i += 1) {
    const baseAngle = (i / pairs) * Math.PI * 2;
    const tangentOffset = 0.56;

    // Leading spoke
    const a1 = baseAngle - tangentOffset;
    const a2 = baseAngle;
    spokes.push(
      `M ${(cx + Math.cos(a1) * hubR).toFixed(1)} ${(cy + Math.sin(a1) * hubR).toFixed(1)} ` +
      `L ${(cx + Math.cos(a2) * rimR).toFixed(1)} ${(cy + Math.sin(a2) * rimR).toFixed(1)}`
    );

    // Trailing crossing spoke
    const b1 = baseAngle + tangentOffset + Math.PI / pairs;
    const b2 = baseAngle + Math.PI / pairs;
    spokes.push(
      `M ${(cx + Math.cos(b1) * hubR).toFixed(1)} ${(cy + Math.sin(b1) * hubR).toFixed(1)} ` +
      `L ${(cx + Math.cos(b2) * rimR).toFixed(1)} ${(cy + Math.sin(b2) * rimR).toFixed(1)}`
    );
  }
  return spokes;
}

/**
 * Generates faint blueprint registration "+" marks positioned behind the bike.
 * Each mark receives a staggered slow fade timing so they breathe gently one by one.
 */
const REGISTRATION_MARKS = [
  { x: 90, y: 92, delay: '0.4s', dur: '7.2s' },
  { x: 260, y: 68, delay: '3.1s', dur: '8.0s' },
  { x: 468, y: 68, delay: '1.6s', dur: '6.8s' },
  { x: 678, y: 68, delay: '4.9s', dur: '7.6s' },
  { x: 848, y: 92, delay: '2.3s', dur: '8.4s' },
  { x: 88, y: 274, delay: '5.4s', dur: '7.0s' },
  { x: 468, y: 152, delay: '0.9s', dur: '7.8s' },
  { x: 856, y: 274, delay: '4.1s', dur: '6.6s' },
  { x: 86, y: 464, delay: '2.8s', dur: '8.2s' },
  { x: 468, y: 466, delay: '6.0s', dur: '7.4s' },
  { x: 856, y: 464, delay: '1.2s', dur: '7.9s' },
];

/**
 * Generates subtle front brake disc ventilation slots around the rotor ring.
 */
function buildBrakeSlots(cx, cy, innerR = 35, outerR = 46, count = 12) {
  const slots = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2;
    const b = a + 0.14;
    slots.push(
      `M ${(cx + Math.cos(a) * innerR).toFixed(1)} ${(cy + Math.sin(a) * innerR).toFixed(1)} ` +
      `L ${(cx + Math.cos(b) * outerR).toFixed(1)} ${(cy + Math.sin(b) * outerR).toFixed(1)}`
    );
  }
  return slots;
}

/**
 * Generates coil spring lines along the vector between top and bottom shock mounts.
 */
function buildShockCoils(x1, y1, x2, y2, coils = 8, halfWidth = 8.5) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const lines = [];

  for (let i = 0; i < coils; i += 1) {
    const t0 = i / coils;
    const t1 = (i + 0.72) / coils;
    const px0 = x1 + dx * t0 - nx * halfWidth;
    const py0 = y1 + dy * t0 - ny * halfWidth;
    const px1 = x1 + dx * t1 + nx * halfWidth;
    const py1 = y1 + dy * t1 + ny * halfWidth;
    lines.push(`M ${px0.toFixed(1)} ${py0.toFixed(1)} L ${px1.toFixed(1)} ${py1.toFixed(1)}`);
  }
  return lines;
}

/**
 * Generates ribbed telescopic fork gaiter lines along the fork axis.
 */
function buildForkGaiters(x1, y1, x2, y2, ribs = 6, halfWidth = 9) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const lines = [];
  for (let i = 0; i <= ribs; i += 1) {
    const t = i / ribs;
    const cx = x1 + dx * t;
    const cy = y1 + dy * t;
    lines.push(
      `M ${(cx - nx * halfWidth).toFixed(1)} ${(cy - ny * halfWidth).toFixed(1)} ` +
      `L ${(cx + nx * halfWidth).toFixed(1)} ${(cy + ny * halfWidth).toFixed(1)}`
    );
  }
  return lines;
}

const FRONT_SPOKES = buildSpokes(FRONT_AXLE.x, FRONT_AXLE.y, 17, 74, 16);
const REAR_SPOKES = buildSpokes(REAR_AXLE.x, REAR_AXLE.y, 18, 73, 16);
const FRONT_BRAKE_SLOTS = buildBrakeSlots(FRONT_AXLE.x, FRONT_AXLE.y, 35, 46, 12);
const SHOCK_COILS = buildShockCoils(676, 266, 701, 352, 8, 8.2);
const FORK_GAITERS = buildForkGaiters(278, 258, 253, 307, 6, 8.5);

/**
 * Generic classic motorcycle side-profile in technical blue blueprint line-art.
 * Contains zero brand names, emblems, or logos.
 */
const MotorcycleBlueprint = () => {
  const uid = useId().replace(/:/g, '');
  const glowGradId = `gc-headlamp-${uid}`;
  const bloomId = `gc-bloom-${uid}`;

  return (
    <svg
      className="splash-bike-svg"
      viewBox="0 0 920 536"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Tiny soft radial glow for the headlamp lens */}
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D8F1FF" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#5CB8FF" stopOpacity="0.65" />
          <stop offset="62%" stopColor="#2E9BFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#2E9BFF" stopOpacity="0" />
        </radialGradient>

        {/* Soft ambient blur used solely on the single headlamp glow disc */}
        <filter id={bloomId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* ============================================================
          BLUEPRINT REGISTRATION MARKS & DATUM LINES (behind bike only)
          ============================================================ */}
      <g className="bp-layer bp-grid-marks">
        {/* Ground datum baseline */}
        <line x1="28" y1="500" x2="892" y2="500" stroke="#2E9BFF" strokeOpacity="0.24" strokeWidth="1" pathLength="1" />
        {/* Contact ground tick lines under axles */}
        <line x1="175" y1="500" x2="255" y2="500" stroke="#5CB8FF" strokeOpacity="0.45" strokeWidth="1.2" pathLength="1" />
        <line x1="670" y1="500" x2="750" y2="500" stroke="#5CB8FF" strokeOpacity="0.45" strokeWidth="1.2" pathLength="1" />

        {/* Subtle dashed axle centerlines */}
        <line
          x1="100"
          y1="388"
          x2="828"
          y2="388"
          stroke="#2E9BFF"
          strokeOpacity="0.12"
          strokeWidth="0.9"
          strokeDasharray="6 6"
        />
        <line
          x1="215"
          y1="252"
          x2="215"
          y2="514"
          stroke="#2E9BFF"
          strokeOpacity="0.13"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />
        <line
          x1="710"
          y1="252"
          x2="710"
          y2="514"
          stroke="#2E9BFF"
          strokeOpacity="0.13"
          strokeWidth="0.9"
          strokeDasharray="4 6"
        />

        {/* Wheelbase measurement hairline */}
        <g stroke="#2E9BFF" strokeOpacity="0.16" strokeWidth="0.85">
          <line x1="215" y1="518" x2="710" y2="518" strokeDasharray="3 4" />
          <line x1="215" y1="513" x2="215" y2="523" />
          <line x1="710" y1="513" x2="710" y2="523" />
        </g>

        {/* Small "+" registration crosses — individually staggered gentle fade */}
        {REGISTRATION_MARKS.map(({ x, y, delay, dur }) => (
          <path
            key={`${x}-${y}`}
            className="bp-reg-mark"
            d={`M ${x - 5} ${y} H ${x + 5} M ${x} ${y - 5} V ${y + 5}`}
            stroke="#3DA6FF"
            strokeWidth="1"
            style={{ '--reg-delay': delay, '--reg-dur': dur }}
          />
        ))}
      </g>

      {/* ============================================================
          LAYER 1: MAIN OUTLINE (Tank, Seat, Fenders, Frame, Exhaust)
          Draws in first (0.08s -> 1.23s)
          ============================================================ */}
      <g className="bp-layer bp-layer-outline" strokeLinecap="round" strokeLinejoin="round">
        {/* Classic Teardrop Fuel Tank (NO badges, NO text) */}
        <path
          d="M 326 202
             C 340 174, 378 164, 412 169
             C 448 175, 480 198, 508 224
             L 504 236
             C 448 238, 386 242, 336 236
             C 326 228, 322 214, 326 202 Z"
          stroke="#4DB2FF"
          strokeWidth="2.1"
          pathLength="1"
        />
        {/* Tank lower seam / chrome trim contour */}
        <path
          d="M 332 222 C 378 228, 444 226, 500 227"
          stroke="#2E9BFF"
          strokeOpacity="0.52"
          strokeWidth="1.05"
          pathLength="1"
        />
        {/* Tank top contour highlight */}
        <path
          d="M 342 195 C 368 176, 405 174, 438 184"
          stroke="#7CC8FF"
          strokeOpacity="0.45"
          strokeWidth="1"
          pathLength="1"
        />
        {/* Generic geometric recessed knee pad outline */}
        <path
          d="M 426 203
             C 446 201, 472 206, 486 218
             C 476 224, 444 226, 424 221
             C 418 216, 419 207, 426 203 Z"
          stroke="#2E9BFF"
          strokeOpacity="0.42"
          strokeWidth="1.05"
          pathLength="1"
        />
        {/* Fuel filler cap */}
        <path
          d="M 380 166 L 382 159 C 388 156, 400 156, 406 159 L 408 168"
          stroke="#4DB2FF"
          strokeWidth="1.5"
          pathLength="1"
        />

        {/* Classic Bench / Roadster Seat */}
        <path
          d="M 506 223
             C 518 217, 540 215, 568 217
             L 682 217
             C 712 217, 738 224, 748 238
             L 745 247
             L 510 247
             C 504 240, 502 230, 506 223 Z"
          stroke="#4DB2FF"
          strokeWidth="2"
          pathLength="1"
        />
        {/* Seat lower trim molding */}
        <path
          d="M 508 240 L 744 240"
          stroke="#2E9BFF"
          strokeOpacity="0.58"
          strokeWidth="1.15"
          pathLength="1"
        />
        {/* Pillion rear grab rail */}
        <path
          d="M 716 244 L 764 224 C 772 221, 779 225, 777 233 L 764 252"
          stroke="#3AA3FF"
          strokeOpacity="0.82"
          strokeWidth="1.6"
          pathLength="1"
        />

        {/* Front Fender (Mudguard) */}
        <path
          d="M 103 326
             C 122 276, 174 252, 228 258
             C 276 263, 314 298, 330 347
             L 318 351
             C 301 307, 267 278, 226 273
             C 178 267, 134 289, 114 332 Z"
          stroke="#4DB2FF"
          strokeWidth="1.95"
          pathLength="1"
        />
        {/* Front fender rolled lip edge */}
        <path
          d="M 107 328 C 127 281, 176 258, 227 264 C 272 269, 309 302, 325 349"
          stroke="#7CC8FF"
          strokeOpacity="0.4"
          strokeWidth="0.95"
          pathLength="1"
        />

        {/* Rear Fender (Deep classic mudguard) */}
        <path
          d="M 602 292
             C 626 256, 676 244, 728 253
             C 786 263, 830 306, 845 362
             L 826 368
             C 812 319, 775 282, 724 273
             C 679 265, 637 278, 616 306"
          stroke="#4DB2FF"
          strokeWidth="1.95"
          pathLength="1"
        />
        {/* Rear fender lower skirt edge */}
        <path
          d="M 744 268 C 788 282, 822 318, 836 365"
          stroke="#7CC8FF"
          strokeOpacity="0.42"
          strokeWidth="0.95"
          pathLength="1"
        />
        {/* Taillight housing & rear license plate bracket */}
        <path
          d="M 792 276 L 814 274 C 822 277, 825 289, 820 298 L 802 298 Z"
          stroke="#4DB2FF"
          strokeWidth="1.5"
          pathLength="1"
        />
        <path
          d="M 822 294 L 844 338 L 836 341 L 814 298"
          stroke="#2E9BFF"
          strokeOpacity="0.72"
          strokeWidth="1.3"
          pathLength="1"
        />

        {/* Main Chassis Cradle Frame */}
        {/* Steering head tube */}
        <path
          d="M 320 196 L 336 234"
          stroke="#4DB2FF"
          strokeWidth="2.1"
          pathLength="1"
        />
        {/* Front downtube -> lower cradle rail */}
        <path
          d="M 332 232 L 368 416 C 370 423, 376 426, 384 426 L 520 426 C 527 426, 532 421, 532 414 L 532 374"
          stroke="#3AA3FF"
          strokeWidth="2"
          pathLength="1"
        />
        {/* Seat-post spine & subframe */}
        <path
          d="M 505 244 L 532 372"
          stroke="#3AA3FF"
          strokeOpacity="0.88"
          strokeWidth="1.8"
          pathLength="1"
        />
        <path
          d="M 514 248 L 722 248"
          stroke="#3AA3FF"
          strokeOpacity="0.8"
          strokeWidth="1.6"
          pathLength="1"
        />
        <path
          d="M 594 316 L 672 252"
          stroke="#2E9BFF"
          strokeOpacity="0.72"
          strokeWidth="1.45"
          pathLength="1"
        />

        {/* Classic Side Utility / Battery Cover (clean, blank, NO logo) */}
        <path
          d="M 508 256
             L 592 256
             C 596 256, 599 260, 598 265
             L 585 322
             C 583 328, 578 332, 572 332
             L 522 332
             C 514 332, 508 326, 506 318
             L 502 266
             C 502 260, 504 256, 508 256 Z"
          stroke="#3AA3FF"
          strokeOpacity="0.88"
          strokeWidth="1.65"
          pathLength="1"
        />

        {/* Exhaust Header Pipe sweeping from cylinder front under cradle */}
        <path
          d="M 404 294
             C 374 294, 344 318, 344 352
             C 344 396, 356 436, 392 438
             L 548 438"
          stroke="#5CB8FF"
          strokeWidth="2.1"
          pathLength="1"
        />
        <path
          d="M 406 306
             C 382 306, 358 325, 358 353
             C 358 392, 368 424, 395 426"
          stroke="#2E9BFF"
          strokeOpacity="0.65"
          strokeWidth="1.25"
          pathLength="1"
        />
        {/* Classic Tapered Peashooter Silencer / Muffler */}
        <path
          d="M 548 429
             L 626 420
             L 812 406
             C 822 406, 826 413, 826 421
             C 826 429, 822 436, 812 436
             L 626 446
             L 548 446 Z"
          stroke="#5CB8FF"
          strokeWidth="1.95"
          pathLength="1"
        />
        {/* Exhaust collar joint connecting header pipe to silencer */}
        <path
          d="M 546 427 L 546 448 M 552 428 L 552 447"
          stroke="#7CC8FF"
          strokeOpacity="0.72"
          strokeWidth="1.2"
          pathLength="1"
        />
        {/* Exhaust tip baffle inner contour */}
        <path
          d="M 812 411 C 818 414, 818 428, 812 431"
          stroke="#7CC8FF"
          strokeOpacity="0.65"
          strokeWidth="1.1"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 2: WHEELS, FORKS, HEADLAMP, HANDLEBAR & MIRROR
          Slightly staggered (0.30s -> 1.45s)
          ============================================================ */}
      <g className="bp-layer bp-layer-wheels" strokeLinecap="round" strokeLinejoin="round">
        {/* Front Wheel Tires & Rims */}
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="112" stroke="#4DB2FF" strokeWidth="2.2" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="102" stroke="#2E9BFF" strokeOpacity="0.45" strokeWidth="1" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="88" stroke="#5CB8FF" strokeWidth="1.75" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="80" stroke="#2E9BFF" strokeOpacity="0.8" strokeWidth="1.2" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="74" stroke="#2E9BFF" strokeOpacity="0.52" strokeWidth="1" pathLength="1" />
        {/* Front Brake Disc Rotor */}
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="52" stroke="#3AA3FF" strokeOpacity="0.88" strokeWidth="1.45" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="32" stroke="#2E9BFF" strokeOpacity="0.62" strokeWidth="1.1" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="18" stroke="#5CB8FF" strokeWidth="1.5" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="7.5" stroke="#7CC8FF" strokeWidth="1.2" pathLength="1" />
        {/* Front Brake Caliper */}
        <path
          d="M 248 358 L 266 364 C 272 373, 271 388, 263 398 L 246 394"
          stroke="#4DB2FF"
          strokeWidth="1.5"
          pathLength="1"
        />

        {/* Rear Wheel Tires & Rims */}
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="112" stroke="#4DB2FF" strokeWidth="2.2" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="102" stroke="#2E9BFF" strokeOpacity="0.45" strokeWidth="1" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="87" stroke="#5CB8FF" strokeWidth="1.75" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="79" stroke="#2E9BFF" strokeOpacity="0.8" strokeWidth="1.2" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="73" stroke="#2E9BFF" strokeOpacity="0.52" strokeWidth="1" pathLength="1" />
        {/* Rear Hub / Drum / Sprocket */}
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="35" stroke="#3AA3FF" strokeOpacity="0.88" strokeWidth="1.5" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="23" stroke="#2E9BFF" strokeOpacity="0.65" strokeWidth="1.15" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="8.5" stroke="#7CC8FF" strokeWidth="1.25" pathLength="1" />

        {/* Front Telescopic Fork (parallel sliders from triple clamps to axle) */}
        {/* Upper fork tubes / triple clamps */}
        <path
          d="M 299 194 L 323 194 L 332 232 L 306 234"
          stroke="#4DB2FF"
          strokeWidth="1.5"
          pathLength="1"
        />
        {/* Leading fork leg line */}
        <line x1="298" y1="196" x2="207" y2="380" stroke="#5CB8FF" strokeWidth="1.95" pathLength="1" />
        {/* Trailing fork leg line */}
        <line x1="316" y1="205" x2="225" y2="389" stroke="#4DB2FF" strokeWidth="1.9" pathLength="1" />
        {/* Lower slider bottle collar */}
        <path
          d="M 244 301 L 264 311"
          stroke="#5CB8FF"
          strokeWidth="1.65"
          pathLength="1"
        />
        {/* Lower slider axle boss */}
        <path
          d="M 206 380 C 202 389, 214 399, 224 391"
          stroke="#5CB8FF"
          strokeWidth="1.75"
          pathLength="1"
        />

        {/* Classic Round Headlamp Shell & Bezel (facing left) */}
        <path
          d="M 248 188
             C 264 185, 290 192, 296 218
             C 296 236, 282 251, 256 254
             L 246 254
             C 237 244, 236 202, 248 188 Z"
          stroke="#5CB8FF"
          strokeWidth="2"
          pathLength="1"
        />
        {/* Curved front glass lens */}
        <path
          d="M 248 189 C 234 205, 234 239, 246 254"
          stroke="#9CD6FF"
          strokeWidth="1.75"
          pathLength="1"
        />
        {/* Headlamp inner reflector rim */}
        <path
          d="M 254 193 C 244 208, 244 236, 254 251"
          stroke="#2E9BFF"
          strokeOpacity="0.6"
          strokeWidth="1.1"
          pathLength="1"
        />
        {/* Small front turn indicator bullet lamp */}
        <path
          d="M 278 248 L 270 258 C 266 261, 260 259, 260 253 L 266 246"
          stroke="#3AA3FF"
          strokeOpacity="0.82"
          strokeWidth="1.25"
          pathLength="1"
        />

        {/* Twin-pod Speedometer Cluster above crown */}
        <path
          d="M 276 184 L 278 168 C 284 162, 299 162, 304 169 L 304 186"
          stroke="#3AA3FF"
          strokeWidth="1.45"
          pathLength="1"
        />

        {/* Swept Classic Handlebar, Risers, Grip & Lever */}
        <path
          d="M 304 193 L 310 166"
          stroke="#4DB2FF"
          strokeWidth="1.8"
          pathLength="1"
        />
        <path
          d="M 310 166
             C 316 156, 330 151, 348 148
             L 382 146"
          stroke="#5CB8FF"
          strokeWidth="2.2"
          pathLength="1"
        />
        {/* Rubber handgrip & bar end */}
        <path
          d="M 358 141 L 385 140 C 388 140, 389 144, 389 147 C 389 150, 387 153, 384 153 L 358 153 Z"
          stroke="#4DB2FF"
          strokeWidth="1.5"
          pathLength="1"
        />
        {/* Front brake/clutch lever */}
        <path
          d="M 356 154 L 332 162 C 329 163, 327 166, 330 167 L 354 160"
          stroke="#2E9BFF"
          strokeOpacity="0.8"
          strokeWidth="1.2"
          pathLength="1"
        />

        {/* Classic Round Rear-View Mirror */}
        <path
          d="M 341 148 L 348 106 L 356 98"
          stroke="#4DB2FF"
          strokeWidth="1.45"
          pathLength="1"
        />
        <ellipse
          cx="364"
          cy="94"
          rx="14"
          ry="10"
          transform="rotate(-14 364 94)"
          stroke="#5CB8FF"
          strokeWidth="1.65"
          pathLength="1"
        />
        <ellipse
          cx="364"
          cy="94"
          rx="10.5"
          ry="7"
          transform="rotate(-14 364 94)"
          stroke="#2E9BFF"
          strokeOpacity="0.48"
          strokeWidth="0.9"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 3: ENGINE, GEARBOX, SWINGARM, SHOCK, CHAIN & STAND
          Staggered (0.55s -> 1.60s)
          ============================================================ */}
      <g className="bp-layer bp-layer-engine" strokeLinecap="round" strokeLinejoin="round">
        {/* Rocker cover / cylinder head top */}
        <path
          d="M 402 252
             C 408 242, 424 240, 444 241
             C 462 242, 470 248, 470 258
             L 400 264 Z"
          stroke="#4DB2FF"
          strokeWidth="1.75"
          pathLength="1"
        />
        {/* Cylinder barrel silhouette */}
        <path
          d="M 406 264 L 408 332 M 464 259 L 464 332"
          stroke="#3AA3FF"
          strokeWidth="1.5"
          pathLength="1"
        />
        {/* Classic air-cooled cylinder fins */}
        {[270, 278, 286, 294, 302, 310, 318, 326].map((fy, idx) => (
          <line
            key={fy}
            x1={392 + idx * 1.4}
            y1={fy}
            x2={474 - idx * 0.8}
            y2={fy - 2}
            stroke="#4DB2FF"
            strokeOpacity={idx % 2 === 0 ? '0.88' : '0.62'}
            strokeWidth={idx % 2 === 0 ? '1.35' : '1.05'}
            pathLength="1"
          />
        ))}
        {/* Pushrod tubes (classic vertical twin rods) */}
        <line x1="454" y1="262" x2="454" y2="334" stroke="#7CC8FF" strokeOpacity="0.65" strokeWidth="1.35" pathLength="1" />
        <line x1="460" y1="262" x2="460" y2="334" stroke="#7CC8FF" strokeOpacity="0.55" strokeWidth="1.2" pathLength="1" />

        {/* Carburetor & intake manifold tucked behind cylinder */}
        <path
          d="M 468 286 L 496 282 L 502 296 L 498 310 L 474 312"
          stroke="#3AA3FF"
          strokeOpacity="0.82"
          strokeWidth="1.3"
          pathLength="1"
        />

        {/* Sculpted Crankcase & Primary Cover */}
        <path
          d="M 386 352
             C 386 334, 408 328, 434 330
             L 486 332
             C 510 334, 524 352, 524 376
             C 524 402, 506 416, 478 416
             L 414 416
             C 394 416, 386 400, 386 380 Z"
          stroke="#5CB8FF"
          strokeWidth="1.95"
          pathLength="1"
        />
        {/* Inner oval clutch/timing cover */}
        <path
          d="M 400 374
             C 400 356, 416 346, 438 346
             C 462 346, 476 358, 476 376
             C 476 394, 462 405, 438 405
             C 414 405, 400 393, 400 374 Z"
          stroke="#2E9BFF"
          strokeOpacity="0.72"
          strokeWidth="1.3"
          pathLength="1"
        />
        {/* Circular inspection cap */}
        <circle cx="436" cy="376" r="14" stroke="#4DB2FF" strokeOpacity="0.75" strokeWidth="1.2" pathLength="1" />
        {/* Gearbox rear boss */}
        <circle cx="496" cy="374" r="18" stroke="#3AA3FF" strokeOpacity="0.75" strokeWidth="1.25" pathLength="1" />
        {/* Kick-starter lever */}
        <path
          d="M 498 378 L 516 364 L 522 332 L 538 330"
          stroke="#5CB8FF"
          strokeWidth="1.5"
          pathLength="1"
        />

        {/* Rear Swingarm */}
        <path
          d="M 530 368 L 708 380 L 712 396 L 530 384 Z"
          stroke="#4DB2FF"
          strokeWidth="1.8"
          pathLength="1"
        />
        {/* Swingarm pivot bolt */}
        <circle cx="532" cy="376" r="7.5" stroke="#5CB8FF" strokeWidth="1.25" pathLength="1" />

        {/* Drive Chain & Upper Chain Guard */}
        <path
          d="M 526 360 L 686 352 C 708 352, 728 360, 738 374"
          stroke="#3AA3FF"
          strokeOpacity="0.82"
          strokeWidth="1.5"
          pathLength="1"
        />
        <line
          x1="516"
          y1="398"
          x2="704"
          y2="412"
          className="bp-dashed-detail"
          stroke="#2E9BFF"
          strokeOpacity="0.58"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Exposed Rear Twin Coil Shock Absorber */}
        <line x1="671" y1="248" x2="706" y2="372" stroke="#2E9BFF" strokeOpacity="0.65" strokeWidth="3.2" pathLength="1" />
        {/* Top & bottom shock caps */}
        <path d="M 664 252 L 681 247 L 685 262 L 668 267 Z" stroke="#5CB8FF" strokeWidth="1.35" pathLength="1" />
        <path d="M 694 353 L 711 348 L 715 364 L 698 369 Z" stroke="#5CB8FF" strokeWidth="1.35" pathLength="1" />
        {/* Shock coil windings */}
        {SHOCK_COILS.map((d, idx) => (
          <path key={idx} d={d} stroke="#7CC8FF" strokeOpacity="0.86" strokeWidth="1.35" pathLength="1" />
        ))}

        {/* Rider footpeg & rear brake lever */}
        <circle cx="468" cy="422" r="5" stroke="#5CB8FF" strokeWidth="1.3" pathLength="1" />
        <path d="M 468 422 L 420 416 L 414 409" stroke="#3AA3FF" strokeOpacity="0.8" strokeWidth="1.3" pathLength="1" />

        {/* Parked Center Stand resting neatly on ground datum y=500 */}
        <path
          d="M 526 426 L 548 500 L 566 500 M 546 492 L 512 486"
          stroke="#3AA3FF"
          strokeOpacity="0.72"
          strokeWidth="1.6"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 4: FINE DETAILS (Spokes, Gaiters, Seat Pleats, Cables)
          Draws in last (0.78s -> 1.78s)
          ============================================================ */}
      <g className="bp-layer bp-layer-details" strokeLinecap="round" strokeLinejoin="round">
        {/* Front Wheel Cross-Laced Spokes */}
        <g stroke="#2E9BFF" strokeOpacity="0.34" strokeWidth="0.75">
          {FRONT_SPOKES.map((d, i) => (
            <path key={`fs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Rear Wheel Cross-Laced Spokes */}
        <g stroke="#2E9BFF" strokeOpacity="0.34" strokeWidth="0.75">
          {REAR_SPOKES.map((d, i) => (
            <path key={`rs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Front Brake Disc Ventilation Slots */}
        <g stroke="#5CB8FF" strokeOpacity="0.48" strokeWidth="0.95">
          {FRONT_BRAKE_SLOTS.map((d, i) => (
            <path key={`bs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Ribbed Fork Gaiters */}
        <g stroke="#4DB2FF" strokeOpacity="0.72" strokeWidth="1.2">
          {FORK_GAITERS.map((d, i) => (
            <path key={`fg-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Front Fender Stays to Axle */}
        <path
          d="M 164 294 L 212 380 M 292 316 L 222 382"
          stroke="#2E9BFF"
          strokeOpacity="0.58"
          strokeWidth="1.15"
          pathLength="1"
        />

        {/* Classic Horizontal Seat Pleats / Stitch Lines */}
        <g stroke="#2E9BFF" strokeOpacity="0.36" strokeWidth="0.9">
          {[544, 570, 596, 622, 648, 674, 700].map((sx) => (
            <line key={`st-${sx}`} x1={sx} y1="219" x2={sx - 6} y2="237" pathLength="1" />
          ))}
        </g>

        {/* Control cable sweeping gracefully from lever into headlamp nacelle */}
        <path
          d="M 340 163 C 316 172, 294 180, 290 206"
          stroke="#2E9BFF"
          strokeOpacity="0.45"
          strokeWidth="1"
          pathLength="1"
        />
        <path
          d="M 332 166 C 322 204, 302 288, 250 364"
          stroke="#2E9BFF"
          strokeOpacity="0.38"
          strokeWidth="0.95"
          pathLength="1"
        />

        {/* Spark plug cap & lead wire */}
        <path
          d="M 412 246 L 406 238 C 398 228, 386 226, 376 232"
          stroke="#2E9BFF"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          pathLength="1"
        />

        {/* Small crankcase bolts */}
        <g className="bp-bolts">
          {[
            [400, 355],
            [416, 338],
            [452, 338],
            [476, 352],
            [474, 398],
            [440, 408],
            [404, 394],
          ].map(([bx, by]) => (
            <circle
              key={`cb-${bx}-${by}`}
              cx={bx}
              cy={by}
              r="2"
              stroke="#5CB8FF"
              strokeOpacity="0.55"
              strokeWidth="0.9"
            />
          ))}
        </g>
      </g>

      {/* ============================================================
          HEADLAMP GLOW POINT (single soft pulsing opacity-only light)
          ============================================================ */}
      <g className="bp-headlamp-glow" pointerEvents="none">
        <circle
          cx="241"
          cy="222"
          r="28"
          fill={`url(#${glowGradId})`}
          filter={`url(#${bloomId})`}
        />
        <circle cx="241" cy="222" r="5" fill="#DDF3FF" opacity="0.72" />
      </g>
    </svg>
  );
};

export default MotorcycleBlueprint;
