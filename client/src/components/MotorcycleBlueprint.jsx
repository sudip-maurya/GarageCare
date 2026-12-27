import { useId } from 'react';

const FRONT_AXLE = { x: 564, y: 796 };
const REAR_AXLE = { x: 1490, y: 796 };

/**
 * Generates realistic cross-laced tangential steel wire spokes for a hub/rim pair.
 */
function buildSpokes(cx, cy, hubR = 34, rimR = 152, pairs = 18) {
  const spokes = [];
  for (let i = 0; i < pairs; i += 1) {
    const baseAngle = (i / pairs) * Math.PI * 2;
    const tangentOffset = 0.58;

    const a1 = baseAngle - tangentOffset;
    const a2 = baseAngle;
    spokes.push(
      `M ${(cx + Math.cos(a1) * hubR).toFixed(1)} ${(cy + Math.sin(a1) * hubR).toFixed(1)} ` +
      `L ${(cx + Math.cos(a2) * rimR).toFixed(1)} ${(cy + Math.sin(a2) * rimR).toFixed(1)}`
    );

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
 * Generates subtle disc brake ventilation slots / cross-drilled arc lines.
 */
function buildBrakeSlots(cx, cy, innerR = 68, outerR = 92, count = 14) {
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
 * Generates dense tilted coil spring windings along the rear shock axis.
 */
function buildShockCoils(x1, y1, x2, y2, coils = 9, halfWidth = 17) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const lines = [];

  for (let i = 0; i < coils; i += 1) {
    const t0 = i / coils;
    const t1 = (i + 0.68) / coils;
    const px0 = x1 + dx * t0 - nx * halfWidth;
    const py0 = y1 + dy * t0 - ny * halfWidth;
    const px1 = x1 + dx * t1 + nx * halfWidth;
    const py1 = y1 + dy * t1 + ny * halfWidth;
    lines.push(`M ${px0.toFixed(1)} ${py0.toFixed(1)} L ${px1.toFixed(1)} ${py1.toFixed(1)}`);
  }
  return lines;
}

/**
 * Registration "+" marks positioned around the bike perimeter.
 * Each mark carries staggered slow breathing timings.
 */
const REGISTRATION_MARKS = [
  { x: 382, y: 224, delay: '0.4s', dur: '7.2s' },
  { x: 642, y: 196, delay: '3.1s', dur: '8.0s' },
  { x: 1082, y: 196, delay: '1.6s', dur: '6.8s' },
  { x: 1418, y: 196, delay: '4.9s', dur: '7.6s' },
  { x: 1692, y: 224, delay: '2.3s', dur: '8.4s' },
  { x: 342, y: 536, delay: '5.4s', dur: '7.0s' },
  { x: 1086, y: 312, delay: '0.9s', dur: '7.8s' },
  { x: 1752, y: 536, delay: '4.1s', dur: '6.6s' },
  { x: 340, y: 970, delay: '2.8s', dur: '8.2s' },
  { x: 1052, y: 988, delay: '6.0s', dur: '7.4s' },
  { x: 1742, y: 970, delay: '1.2s', dur: '7.9s' },
];

/**
 * Classic Bullet air-cooled cylinder cooling fins (13 crisp stacked ribs).
 */
const CYLINDER_FINS = [
  { y: 556, x1: 858, x2: 1002, op: 0.9, sw: 2.2 },
  { y: 567, x1: 854, x2: 1000, op: 0.72, sw: 1.8 },
  { y: 578, x1: 852, x2: 1002, op: 0.88, sw: 2.1 },
  { y: 589, x1: 854, x2: 1002, op: 0.72, sw: 1.8 },
  { y: 600, x1: 856, x2: 1004, op: 0.88, sw: 2.1 },
  { y: 611, x1: 860, x2: 1006, op: 0.72, sw: 1.8 },
  { y: 622, x1: 864, x2: 1004, op: 0.86, sw: 2.0 },
  { y: 633, x1: 866, x2: 1000, op: 0.72, sw: 1.8 },
  { y: 644, x1: 868, x2: 996, op: 0.86, sw: 2.0 },
  { y: 655, x1: 870, x2: 992, op: 0.72, sw: 1.8 },
  { y: 666, x1: 872, x2: 988, op: 0.84, sw: 2.0 },
  { y: 677, x1: 874, x2: 984, op: 0.72, sw: 1.8 },
  { y: 688, x1: 876, x2: 978, op: 0.84, sw: 2.0 },
];

/**
 * Curved transverse tuck-and-roll seat ribs following the scooped classic saddle.
 */
const SEAT_RIBS = [
  'M 1142 478 C 1147 506, 1147 536, 1141 558',
  'M 1178 480 C 1184 510, 1184 542, 1177 564',
  'M 1216 483 C 1222 514, 1222 548, 1214 570',
  'M 1254 486 C 1261 516, 1262 550, 1254 574',
  'M 1292 486 C 1300 516, 1301 548, 1294 572',
  'M 1328 478 C 1338 506, 1340 536, 1334 562',
  'M 1364 464 C 1372 492, 1374 522, 1368 548',
  'M 1400 452 C 1406 480, 1406 508, 1400 532',
  'M 1436 444 C 1440 470, 1440 498, 1435 520',
  'M 1472 440 C 1475 466, 1475 492, 1470 514',
  'M 1502 440 C 1504 464, 1504 488, 1500 508',
];

const FRONT_SPOKES = buildSpokes(FRONT_AXLE.x, FRONT_AXLE.y, 34, 152, 18);
const REAR_SPOKES = buildSpokes(REAR_AXLE.x, REAR_AXLE.y, 36, 148, 18);
const FRONT_BRAKE_SLOTS = buildBrakeSlots(FRONT_AXLE.x, FRONT_AXLE.y, 68, 92, 14);
const SHOCK_COILS = buildShockCoils(1378, 624, 1418, 742, 9, 17);

/**
 * Detailed classic Bullet-silhouette motorcycle side-profile in technical blue blueprint line-art.
 * Proportional to classic roadster dimensions. Zero brand names, emblems, or text anywhere on the bike.
 */
const MotorcycleBlueprint = () => {
  const uid = useId().replace(/:/g, '');
  const glowGradId = `gc-headlamp-${uid}`;
  const bloomId = `gc-bloom-${uid}`;

  return (
    <svg
      className="splash-bike-svg"
      viewBox="280 120 1540 950"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* Soft radial headlamp glow */}
        <radialGradient id={glowGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E6F6FF" stopOpacity="0.95" />
          <stop offset="28%" stopColor="#66BEFF" stopOpacity="0.65" />
          <stop offset="62%" stopColor="#2E9BFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#2E9BFF" stopOpacity="0" />
        </radialGradient>

        {/* Soft ambient blur applied only to the single headlamp glow disc */}
        <filter id={bloomId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      {/* ============================================================
          BLUEPRINT REGISTRATION MARKS & DATUM BASELINE (behind bike)
          ============================================================ */}
      <g className="bp-layer bp-grid-marks">
        {/* Ground datum baseline */}
        <line
          x1="312"
          y1="1020"
          x2="1770"
          y2="1020"
          stroke="#2E9BFF"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          pathLength="1"
        />
        {/* Tire contact highlights on ground line */}
        <line
          x1="490"
          y1="1020"
          x2="638"
          y2="1020"
          stroke="#66BEFF"
          strokeOpacity="0.45"
          strokeWidth="2.2"
          pathLength="1"
        />
        <line
          x1="1416"
          y1="1020"
          x2="1564"
          y2="1020"
          stroke="#66BEFF"
          strokeOpacity="0.45"
          strokeWidth="2.2"
          pathLength="1"
        />

        {/* Faint blueprint dimension/axis hairlines */}
        <line
          x1="430"
          y1="796"
          x2="1640"
          y2="796"
          stroke="#2E9BFF"
          strokeOpacity="0.09"
          strokeWidth="1.2"
          strokeDasharray="10 12"
        />
        <line
          x1="564"
          y1="540"
          x2="564"
          y2="1038"
          stroke="#2E9BFF"
          strokeOpacity="0.1"
          strokeWidth="1.2"
          strokeDasharray="8 10"
        />
        <line
          x1="1490"
          y1="540"
          x2="1490"
          y2="1038"
          stroke="#2E9BFF"
          strokeOpacity="0.1"
          strokeWidth="1.2"
          strokeDasharray="8 10"
        />

        {/* Small "+" registration crosses — staggered gentle breathing */}
        {REGISTRATION_MARKS.map(({ x, y, delay, dur }) => (
          <path
            key={`${x}-${y}`}
            className="bp-reg-mark"
            d={`M ${x - 8} ${y} H ${x + 8} M ${x} ${y - 8} V ${y + 8}`}
            stroke="#3DA6FF"
            strokeWidth="1.6"
            style={{ '--reg-delay': delay, '--reg-dur': dur }}
          />
        ))}
      </g>

      {/* ============================================================
          LAYER 1: MAIN OUTLINE (Tank, Scooped Seat, Side Panel,
          Mudguards, Frame Cradle, Exhaust Pipe & Silencer)
          Draws in first (0.08s -> 1.23s)
          ============================================================ */}
      <g className="bp-layer bp-layer-outline" strokeLinecap="round" strokeLinejoin="round">
        {/* Iconic Classic Bullet Teardrop Fuel Tank (plump rounded nose, NO logo/text) */}
        <path
          d="M 786 468
             C 786 414, 830 392, 892 394
             C 962 396, 1044 426, 1094 468
             C 1114 484, 1122 504, 1114 522
             C 1106 538, 1084 544, 1054 544
             L 854 544
             C 808 544, 786 516, 786 468 Z"
          stroke="#56B8FF"
          strokeWidth="3.8"
          pathLength="1"
        />
        {/* Tank inner sculpted border trim */}
        <path
          d="M 800 468
             C 800 424, 838 406, 894 408
             C 956 410, 1034 438, 1082 476
             C 1098 489, 1104 504, 1098 518
             C 1091 530, 1074 532, 1050 532
             L 858 532
             C 819 532, 800 508, 800 468 Z"
          stroke="#2E9BFF"
          strokeOpacity="0.62"
          strokeWidth="2"
          pathLength="1"
        />
        {/* Subtle tank top highlight arc */}
        <path
          d="M 822 434 C 858 412, 916 410, 976 424"
          stroke="#8AD0FF"
          strokeOpacity="0.45"
          strokeWidth="1.6"
          pathLength="1"
        />
        {/* Clean geometric knee-pad contour (zero text/emblem) */}
        <path
          d="M 976 456
             C 1006 446, 1054 464, 1086 492
             C 1096 502, 1096 518, 1080 526
             C 1050 532, 1004 530, 976 520
             C 964 504, 964 470, 976 456 Z"
          stroke="#2E9BFF"
          strokeOpacity="0.48"
          strokeWidth="1.7"
          pathLength="1"
        />

        {/* Classic Scooped Ribbed Seat with Pillion Hump */}
        <path
          d="M 1110 478
             C 1134 474, 1184 476, 1236 484
             C 1278 490, 1308 486, 1344 470
             C 1384 452, 1432 436, 1492 436
             C 1510 436, 1522 442, 1524 456
             L 1524 508
             C 1516 518, 1492 522, 1458 526
             C 1418 530, 1382 544, 1352 564
             C 1324 582, 1280 584, 1226 574
             C 1178 566, 1138 558, 1116 544
             C 1114 522, 1114 498, 1110 478 Z"
          stroke="#56B8FF"
          strokeWidth="3.6"
          pathLength="1"
        />
        {/* Seat lower contour piping line */}
        <path
          d="M 1118 536 C 1152 552, 1214 568, 1278 570 C 1326 570, 1368 544, 1418 526 C 1460 512, 1502 510, 1522 504"
          stroke="#2E9BFF"
          strokeOpacity="0.6"
          strokeWidth="1.8"
          pathLength="1"
        />
        {/* Seat top bolster edge */}
        <path
          d="M 1114 486 C 1158 484, 1224 494, 1276 498 C 1326 498, 1378 468, 1436 454 C 1472 446, 1504 446, 1520 450"
          stroke="#8AD0FF"
          strokeOpacity="0.44"
          strokeWidth="1.5"
          pathLength="1"
        />
        {/* Upright Classic Pillion Grab Rail Hoop */}
        <path
          d="M 1504 510
             C 1510 510, 1514 518, 1514 524
             C 1526 520, 1538 492, 1540 454
             C 1542 422, 1528 398, 1514 402
             C 1504 406, 1504 422, 1516 426
             C 1526 430, 1526 462, 1522 496"
          stroke="#4DB2FF"
          strokeWidth="3"
          pathLength="1"
        />

        {/* Classic Triangular Utility / Battery Side Panel (blank, NO text/logo) */}
        <path
          d="M 1168 576
             C 1172 562, 1188 558, 1208 564
             L 1308 594
             C 1326 600, 1334 616, 1328 634
             C 1322 652, 1302 674, 1272 698
             L 1226 734
             C 1208 746, 1188 738, 1178 716
             C 1166 686, 1162 630, 1168 576 Z"
          stroke="#56B8FF"
          strokeWidth="3.2"
          pathLength="1"
        />
        {/* Side panel recessed inner line */}
        <path
          d="M 1180 584
             C 1183 574, 1194 572, 1208 576
             L 1298 604
             C 1312 608, 1318 620, 1313 632
             C 1306 648, 1286 670, 1258 692
             L 1222 720
             C 1210 728, 1196 722, 1189 706
             C 1178 680, 1175 628, 1180 584 Z"
          stroke="#2E9BFF"
          strokeOpacity="0.58"
          strokeWidth="1.8"
          pathLength="1"
        />

        {/* Front Deep Curved Mudguard (hugs front tire tightly) */}
        <path
          d="M 384 624
             C 424 558, 502 528, 588 540
             C 686 554, 764 630, 786 736
             C 796 782, 794 824, 774 866
             L 754 854
             C 770 818, 772 778, 762 738
             C 742 646, 672 578, 584 564
             C 510 552, 444 580, 410 638 Z"
          stroke="#56B8FF"
          strokeWidth="3.5"
          pathLength="1"
        />
        {/* Front mudguard rolled bead edge */}
        <path
          d="M 392 628 C 432 566, 506 538, 587 550 C 680 564, 754 636, 775 737 C 784 780, 782 820, 764 858"
          stroke="#8AD0FF"
          strokeOpacity="0.46"
          strokeWidth="1.6"
          pathLength="1"
        />

        {/* Rear Deep Sweeping Mudguard */}
        <path
          d="M 1492 518
             C 1554 514, 1618 540, 1666 590
             C 1712 638, 1742 702, 1752 762
             L 1720 756
             C 1710 704, 1684 648, 1642 608
             C 1602 568, 1546 544, 1484 548"
          stroke="#56B8FF"
          strokeWidth="3.5"
          pathLength="1"
        />
        {/* Rear mudguard inner crown contour */}
        <path
          d="M 1368 552 C 1424 522, 1498 518, 1564 538 C 1632 558, 1688 614, 1722 694"
          stroke="#4DB2FF"
          strokeOpacity="0.72"
          strokeWidth="2.4"
          pathLength="1"
        />
        {/* Rear fender lower skirt valance */}
        <path
          d="M 1718 756 C 1724 776, 1718 794, 1702 800"
          stroke="#2E9BFF"
          strokeOpacity="0.65"
          strokeWidth="2"
          pathLength="1"
        />

        {/* Classic Rear Taillight Housing & License Plate Bracket */}
        <path
          d="M 1648 566 L 1718 566 C 1732 572, 1738 594, 1730 612 L 1664 612 Z"
          stroke="#56B8FF"
          strokeWidth="3"
          pathLength="1"
        />
        <path
          d="M 1702 566 C 1714 574, 1716 598, 1704 612"
          stroke="#8AD0FF"
          strokeOpacity="0.58"
          strokeWidth="1.8"
          pathLength="1"
        />
        {/* Rear turn signal bullet */}
        <ellipse cx="1698" cy="608" rx="16" ry="11" stroke="#4DB2FF" strokeWidth="2.2" pathLength="1" />
        {/* License plate holder */}
        <path
          d="M 1726 608 L 1762 722 L 1746 726 L 1712 612"
          stroke="#4DB2FF"
          strokeOpacity="0.82"
          strokeWidth="2.4"
          pathLength="1"
        />

        {/* Main Steel Cradle Frame */}
        {/* Steep steering head neck */}
        <path
          d="M 762 346 L 716 468"
          stroke="#56B8FF"
          strokeWidth="3.8"
          pathLength="1"
        />
        {/* Front downtube sweeping down in front of cylinder to lower cradle */}
        <path
          d="M 760 444 L 822 706 C 830 744, 836 814, 856 842 C 874 866, 902 872, 940 872 L 1062 872"
          stroke="#4DB2FF"
          strokeWidth="3.6"
          pathLength="1"
        />
        {/* Lower secondary frame cradle brace */}
        <path
          d="M 744 452 L 806 710 C 814 756, 822 824, 846 854"
          stroke="#2E9BFF"
          strokeOpacity="0.62"
          strokeWidth="2"
          pathLength="1"
        />
        {/* Rear subframe diagonal brace behind side panel */}
        <path
          d="M 1184 824 L 1300 704 L 1356 602"
          stroke="#4DB2FF"
          strokeWidth="3.2"
          pathLength="1"
        />
        <path
          d="M 1168 836 L 1310 708"
          stroke="#2E9BFF"
          strokeOpacity="0.58"
          strokeWidth="1.8"
          pathLength="1"
        />

        {/* Long Low Exhaust Header Pipe curving under cradle */}
        <path
          d="M 852 612
             C 824 622, 816 654, 822 702
             L 842 824
             C 848 860, 868 878, 910 880
             L 1170 880"
          stroke="#66BEFF"
          strokeWidth="3.8"
          pathLength="1"
        />
        <path
          d="M 854 634
             C 834 644, 830 668, 836 706
             L 856 818
             C 862 848, 876 862, 912 864
             L 1170 864"
          stroke="#2E9BFF"
          strokeOpacity="0.68"
          strokeWidth="2.2"
          pathLength="1"
        />

        {/* Iconic Long Straight Classic Bullet Silencer / Muffler */}
        <path
          d="M 1172 868
             L 1686 848
             C 1704 848, 1714 860, 1714 876
             C 1714 890, 1704 900, 1686 900
             L 1172 904 Z"
          stroke="#66BEFF"
          strokeWidth="3.8"
          pathLength="1"
        />
        {/* Silencer collar joint at header junction */}
        <path
          d="M 1172 866 L 1172 906 M 1188 866 L 1188 906"
          stroke="#8AD0FF"
          strokeOpacity="0.78"
          strokeWidth="2.2"
          pathLength="1"
        />
        {/* Horizontal exhaust seam & heat shield detail */}
        <line
          x1="1194"
          y1="886"
          x2="1682"
          y2="872"
          stroke="#2E9BFF"
          strokeOpacity="0.54"
          strokeWidth="1.6"
          pathLength="1"
        />
        {/* Silencer bevelled tail cap */}
        <path
          d="M 1684 850 C 1696 854, 1698 892, 1684 898"
          stroke="#8AD0FF"
          strokeOpacity="0.74"
          strokeWidth="2"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 2: WHEELS, FORKS, NACELLE, HEADLAMP, HANDLEBAR & MIRROR
          Staggered (0.30s -> 1.45s)
          ============================================================ */}
      <g className="bp-layer bp-layer-wheels" strokeLinecap="round" strokeLinejoin="round">
        {/* Front Wheel Tires & Rims */}
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="224" stroke="#56B8FF" strokeWidth="4.2" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="204" stroke="#2E9BFF" strokeOpacity="0.48" strokeWidth="1.8" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="178" stroke="#66BEFF" strokeWidth="3.2" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="164" stroke="#2E9BFF" strokeOpacity="0.76" strokeWidth="2.1" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="152" stroke="#2E9BFF" strokeOpacity="0.52" strokeWidth="1.6" pathLength="1" />
        {/* Front Brake Disc Rotor & Hub */}
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="98" stroke="#4DB2FF" strokeOpacity="0.88" strokeWidth="2.6" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="68" stroke="#2E9BFF" strokeOpacity="0.62" strokeWidth="2" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="36" stroke="#66BEFF" strokeWidth="2.8" pathLength="1" />
        <circle cx={FRONT_AXLE.x} cy={FRONT_AXLE.y} r="16" stroke="#8AD0FF" strokeWidth="2.2" pathLength="1" />
        {/* Front Brake Caliper */}
        <path
          d="M 634 742 L 668 756 C 676 776, 672 806, 656 822 L 626 810"
          stroke="#56B8FF"
          strokeWidth="2.6"
          pathLength="1"
        />

        {/* Rear Wheel Tires & Rims */}
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="224" stroke="#56B8FF" strokeWidth="4.2" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="204" stroke="#2E9BFF" strokeOpacity="0.48" strokeWidth="1.8" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="176" stroke="#66BEFF" strokeWidth="3.2" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="162" stroke="#2E9BFF" strokeOpacity="0.76" strokeWidth="2.1" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="148" stroke="#2E9BFF" strokeOpacity="0.52" strokeWidth="1.6" pathLength="1" />
        {/* Rear Brake Drum Hub */}
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="72" stroke="#4DB2FF" strokeOpacity="0.88" strokeWidth="2.8" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="46" stroke="#2E9BFF" strokeOpacity="0.62" strokeWidth="2" pathLength="1" />
        <circle cx={REAR_AXLE.x} cy={REAR_AXLE.y} r="16" stroke="#8AD0FF" strokeWidth="2.2" pathLength="1" />

        {/* Steep Classic Bullet Telescopic Front Fork (parallel legs -> front axle) */}
        {/* Leading & trailing upper fork shrouds / sleeves */}
        <line x1="716" y1="364" x2="544" y2="786" stroke="#66BEFF" strokeWidth="3.6" pathLength="1" />
        <line x1="752" y1="378" x2="584" y2="804" stroke="#56B8FF" strokeWidth="3.4" pathLength="1" />
        {/* Lower fork slider outer sleeves */}
        <path
          d="M 672 476 L 708 492 M 664 494 L 700 510"
          stroke="#8AD0FF"
          strokeWidth="2.6"
          pathLength="1"
        />
        {/* Inner fork tube seam line */}
        <line x1="734" y1="371" x2="564" y2="796" stroke="#2E9BFF" strokeOpacity="0.45" strokeWidth="1.6" pathLength="1" />
        {/* Lower fork axle casting boss */}
        <path
          d="M 544 784 C 534 806, 558 824, 582 806"
          stroke="#66BEFF"
          strokeWidth="3.2"
          pathLength="1"
        />

        {/* Upper Triple Clamp & Chunky Classic Headlight Nacelle Crown */}
        <path
          d="M 690 348 L 708 310 C 724 316, 756 332, 768 344 L 750 382 Z"
          stroke="#56B8FF"
          strokeWidth="3.2"
          pathLength="1"
        />
        {/* Nacelle lower fork clamp bridge */}
        <path
          d="M 664 446 L 732 474"
          stroke="#4DB2FF"
          strokeWidth="2.6"
          pathLength="1"
        />

        {/* Iconic Round Protruding Headlamp Bucket & Bezel */}
        <path
          d="M 628 326
             C 656 320, 696 328, 706 376
             C 712 414, 686 456, 650 464
             L 626 464
             C 608 438, 608 354, 628 326 Z"
          stroke="#66BEFF"
          strokeWidth="3.6"
          pathLength="1"
        />
        {/* Curved protruding front glass lens */}
        <path
          d="M 626 328 C 600 358, 600 432, 626 462"
          stroke="#A6DCFF"
          strokeWidth="3.2"
          pathLength="1"
        />
        {/* Chrome outer bezel rim */}
        <path
          d="M 638 328 C 618 360, 618 430, 638 462"
          stroke="#4DB2FF"
          strokeOpacity="0.72"
          strokeWidth="2.2"
          pathLength="1"
        />
        {/* Small inner glass reflector curve */}
        <path
          d="M 648 338 C 632 368, 632 424, 648 452"
          stroke="#2E9BFF"
          strokeOpacity="0.48"
          strokeWidth="1.5"
          pathLength="1"
        />

        {/* Front small indicator / nacelle side pilot mount */}
        <ellipse cx="758" cy="488" rx="11" ry="12" stroke="#4DB2FF" strokeOpacity="0.82" strokeWidth="2.2" pathLength="1" />

        {/* Classic High-Swept Handlebar, Risers, Controls & Grip */}
        <path
          d="M 754 328 C 770 300, 788 282, 816 280 L 858 280"
          stroke="#66BEFF"
          strokeWidth="4.2"
          pathLength="1"
        />
        <path
          d="M 766 334 C 782 308, 798 294, 822 292 L 852 292"
          stroke="#2E9BFF"
          strokeOpacity="0.65"
          strokeWidth="2.2"
          pathLength="1"
        />
        {/* Handlebar switch housing & throttle grip */}
        <path
          d="M 852 274 L 878 274 L 882 302 L 850 302 Z"
          stroke="#56B8FF"
          strokeWidth="2.6"
          pathLength="1"
        />
        <path
          d="M 882 284 L 930 296 C 936 298, 936 312, 928 314 L 880 302"
          stroke="#66BEFF"
          strokeWidth="3.2"
          pathLength="1"
        />
        {/* Clutch/brake lever */}
        <path
          d="M 850 304 L 842 324 L 858 326 L 866 306"
          stroke="#4DB2FF"
          strokeWidth="2.2"
          pathLength="1"
        />

        {/* Tall Classic Round Rear-View Mirror & Bent Stalk */}
        <path
          d="M 826 278 L 826 226 C 826 218, 832 212, 840 208 L 866 198"
          stroke="#56B8FF"
          strokeWidth="2.8"
          pathLength="1"
        />
        <ellipse
          cx="892"
          cy="192"
          rx="26"
          ry="36"
          transform="rotate(-10 892 192)"
          stroke="#66BEFF"
          strokeWidth="3.2"
          pathLength="1"
        />
        <ellipse
          cx="892"
          cy="192"
          rx="19"
          ry="28"
          transform="rotate(-10 892 192)"
          stroke="#2E9BFF"
          strokeOpacity="0.52"
          strokeWidth="1.6"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 3: ENGINE BLOCK, ROUND CRANKCASE, SWINGARM,
          REAR COIL SHOCK, CHAIN, FOOTPEG & CENTER STAND
          Staggered (0.55s -> 1.60s)
          ============================================================ */}
      <g className="bp-layer bp-layer-engine" strokeLinecap="round" strokeLinejoin="round">
        {/* Cylinder Head Top Cap */}
        <path
          d="M 854 544 L 1004 544 L 1002 556 L 858 556 Z"
          stroke="#56B8FF"
          strokeWidth="2.8"
          pathLength="1"
        />
        {/* 13 Crisp Horizontal Air-Cooled Cylinder Fins */}
        {CYLINDER_FINS.map((fin) => (
          <line
            key={fin.y}
            x1={fin.x1}
            y1={fin.y}
            x2={fin.x2}
            y2={fin.y}
            stroke="#56B8FF"
            strokeOpacity={fin.op}
            strokeWidth={fin.sw}
            pathLength="1"
          />
        ))}
        {/* Cylinder barrel inner vertical sides */}
        <path
          d="M 880 556 L 882 702 M 974 556 L 972 702"
          stroke="#2E9BFF"
          strokeOpacity="0.52"
          strokeWidth="1.8"
          pathLength="1"
        />

        {/* Carburetor & Air Filter Box tucked behind cylinder */}
        <path
          d="M 1002 572 L 1044 572 L 1054 590 L 1050 634 L 1008 634"
          stroke="#4DB2FF"
          strokeOpacity="0.82"
          strokeWidth="2.2"
          pathLength="1"
        />
        <rect
          x="1084"
          y="562"
          width="66"
          height="108"
          rx="4"
          stroke="#4DB2FF"
          strokeOpacity="0.72"
          strokeWidth="2.2"
          pathLength="1"
        />

        {/* Classic Bullet Sculpted Oval Engine Crankcase & Primary Cover */}
        <path
          d="M 876 742
             C 884 708, 922 694, 968 696
             L 1068 698
             C 1106 702, 1134 736, 1134 780
             C 1134 824, 1104 854, 1062 854
             L 942 854
             C 898 854, 870 822, 872 778 Z"
          stroke="#66BEFF"
          strokeWidth="3.6"
          pathLength="1"
        />
        {/* Inner rounded timing / clutch oval casing */}
        <path
          d="M 896 782
             C 896 746, 928 726, 976 726
             C 1024 726, 1056 748, 1056 784
             C 1056 818, 1026 838, 976 838
             C 928 838, 896 818, 896 782 Z"
          stroke="#4DB2FF"
          strokeOpacity="0.82"
          strokeWidth="2.4"
          pathLength="1"
        />
        {/* Round forward crankcase dome & center inspection cap */}
        <circle cx="964" cy="788" r="44" stroke="#56B8FF" strokeOpacity="0.85" strokeWidth="2.4" pathLength="1" />
        <circle cx="964" cy="788" r="24" stroke="#7CC8FF" strokeOpacity="0.72" strokeWidth="1.9" pathLength="1" />
        {/* Upper cam cover hump */}
        <path
          d="M 976 726 C 986 708, 1018 704, 1044 714"
          stroke="#4DB2FF"
          strokeOpacity="0.74"
          strokeWidth="2.2"
          pathLength="1"
        />
        {/* Rear gearbox round cover */}
        <circle cx="1158" cy="782" r="20" stroke="#56B8FF" strokeWidth="2.6" pathLength="1" />
        <circle cx="1158" cy="782" r="10" stroke="#2E9BFF" strokeOpacity="0.62" strokeWidth="1.6" pathLength="1" />

        {/* Rider Footpeg & Mount Assembly */}
        <path
          d="M 1052 848 L 1072 848 L 1072 898 C 1072 908, 1064 912, 1054 912 C 1046 912, 1042 906, 1042 896 Z"
          stroke="#66BEFF"
          strokeWidth="2.8"
          pathLength="1"
        />

        {/* Rear Swingarm connecting pivot to axle */}
        <path
          d="M 1178 776 L 1488 784 L 1492 812 L 1176 804 Z"
          stroke="#56B8FF"
          strokeWidth="3.2"
          pathLength="1"
        />
        {/* Swingarm chain tensioner adjuster */}
        <rect
          x="1464"
          y="784"
          width="32"
          height="24"
          rx="4"
          stroke="#7CC8FF"
          strokeOpacity="0.72"
          strokeWidth="1.8"
          pathLength="1"
        />

        {/* Exposed Rear Coil-Over Shock Absorber */}
        <line x1="1364" y1="588" x2="1428" y2="782" stroke="#2E9BFF" strokeOpacity="0.62" strokeWidth="5.4" pathLength="1" />
        {/* Upper shock mount eye & chrome shroud cup */}
        <circle cx="1362" cy="584" r="14" stroke="#66BEFF" strokeWidth="2.6" pathLength="1" />
        <path
          d="M 1350 606 L 1384 594 L 1394 624 L 1360 636 Z"
          stroke="#66BEFF"
          strokeWidth="2.8"
          pathLength="1"
        />
        {/* Lower shock spring seat collar */}
        <path
          d="M 1404 744 L 1438 732 L 1444 752 L 1410 764 Z"
          stroke="#66BEFF"
          strokeWidth="2.8"
          pathLength="1"
        />
        {/* 9 Crisp Diagonal Coil Spring Windings */}
        {SHOCK_COILS.map((d, idx) => (
          <path key={idx} d={d} stroke="#8AD0FF" strokeOpacity="0.92" strokeWidth="2.6" pathLength="1" />
        ))}

        {/* Parked Center Stand resting neatly on ground baseline y=1020 */}
        <path
          d="M 1142 908 L 1178 1020 L 1208 1020 M 1172 1002 L 1106 992"
          stroke="#4DB2FF"
          strokeOpacity="0.82"
          strokeWidth="2.8"
          pathLength="1"
        />
      </g>

      {/* ============================================================
          LAYER 4: FINE DETAILS (Spokes, Brake Slots, Seat Ribs,
          Fender Stays, Cables, Chain & Crankcase Bolts)
          Draws in last (0.78s -> 1.78s)
          ============================================================ */}
      <g className="bp-layer bp-layer-details" strokeLinecap="round" strokeLinejoin="round">
        {/* Front Wheel Cross-Laced Spokes */}
        <g stroke="#2E9BFF" strokeOpacity="0.34" strokeWidth="1.3">
          {FRONT_SPOKES.map((d, i) => (
            <path key={`fs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Rear Wheel Cross-Laced Spokes */}
        <g stroke="#2E9BFF" strokeOpacity="0.34" strokeWidth="1.3">
          {REAR_SPOKES.map((d, i) => (
            <path key={`rs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Front Disc Rotor Ventilation Slots */}
        <g stroke="#66BEFF" strokeOpacity="0.48" strokeWidth="1.6">
          {FRONT_BRAKE_SLOTS.map((d, i) => (
            <path key={`bs-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Ribbed Seat Tuck-and-Roll Stitch Lines */}
        <g stroke="#4DB2FF" strokeOpacity="0.48" strokeWidth="1.6">
          {SEAT_RIBS.map((d, i) => (
            <path key={`sr-${i}`} d={d} pathLength="1" />
          ))}
        </g>

        {/* Drive Chain Upper & Lower Runs */}
        <g className="bp-dashed-detail" stroke="#2E9BFF" strokeOpacity="0.52" strokeWidth="1.8" strokeDasharray="7 6">
          <line x1="1158" y1="762" x2="1474" y2="736" />
          <line x1="1158" y1="842" x2="1474" y2="852" />
        </g>

        {/* Front & Rear Brake/Clutch Control Cables */}
        <path
          d="M 796 294 C 760 330, 744 378, 720 436"
          stroke="#2E9BFF"
          strokeOpacity="0.46"
          strokeWidth="1.7"
          pathLength="1"
        />
        <path
          d="M 760 478 C 722 574, 680 682, 616 764"
          stroke="#2E9BFF"
          strokeOpacity="0.38"
          strokeWidth="1.6"
          pathLength="1"
        />

        {/* Rear Pillion Footpeg Bracket */}
        <path
          d="M 1304 714 L 1326 764 L 1344 764"
          stroke="#4DB2FF"
          strokeOpacity="0.72"
          strokeWidth="2.2"
          pathLength="1"
        />

        {/* Small Crankcase Perimeter Bolts */}
        <g className="bp-bolts">
          {[
            [892, 748],
            [922, 714],
            [984, 708],
            [1054, 712],
            [1106, 740],
            [1116, 796],
            [1086, 840],
            [1018, 844],
            [938, 844],
          ].map(([bx, by]) => (
            <circle
              key={`cb-${bx}-${by}`}
              cx={bx}
              cy={by}
              r="3.4"
              stroke="#66BEFF"
              strokeOpacity="0.58"
              strokeWidth="1.5"
            />
          ))}
        </g>
      </g>

      {/* ============================================================
          HEADLAMP GLOW POINT (single soft opacity-pulsing light)
          ============================================================ */}
      <g className="bp-headlamp-glow" pointerEvents="none">
        <circle
          cx="612"
          cy="396"
          r="54"
          fill={`url(#${glowGradId})`}
          filter={`url(#${bloomId})`}
        />
        <circle cx="612" cy="396" r="10" fill="#E6F6FF" opacity="0.78" />
      </g>
    </svg>
  );
};

export default MotorcycleBlueprint;
