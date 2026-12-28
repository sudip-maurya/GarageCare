import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODEL_URL = '/assets/bullet-blueprint.glb';
const FULL_TURN_SECONDS = 28; // Slow constant 360° auto-rotation when idle
const DEFAULT_ELEV_DEG = 10; // Fixed gentle camera elevation
const IDLE_RESUME_MS = 4000; // Pause auto-rotate for ~4s after interaction
const CAM_DIST = 3.25; // Fixed distance (zoom & pan disabled)
const DOUBLE_TAP_MS = 320; // Double-tap window to reset on touch devices

const WORLD_X = new THREE.Vector3(1, 0, 0);
const WORLD_Y = new THREE.Vector3(0, 1, 0);

/**
 * Checks whether the current browser/device should safely run the 3D blueprint renderer.
 */
function canRunWebGL3D() {
  if (typeof window === 'undefined') return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return false;

  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    return !!gl;
  } catch {
    return false;
  }
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/**
 * Real-time Three.js glowing blueprint renderer for the classic motorcycle GLB.
 * Full 360° free quaternion trackball rotation (including upside down), inertia,
 * gentle hover-follow, double-click/double-tap upright reset, and idle auto-rotation.
 */
const Motorcycle3D = ({ onReady, onError, onFirstDrag, reducedMotion = false }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    if (!canRunWebGL3D()) {
      onError?.();
      return undefined;
    }

    let disposed = false;
    let rafId = null;
    let isHidden = document.hidden;
    let lastTime = 0;
    let hasNotifiedDrag = false;

    // Quaternion orientation state — free 360° in every direction (zero gimbal lock, zero clamps)
    const homeQuat = new THREE.Quaternion().setFromAxisAngle(WORLD_Y, -Math.PI / 2);
    const targetQuat = homeQuat.clone();
    const currentQuat = homeQuat.clone();

    // Reusable scratch quaternions (zero per-frame allocations)
    const qYaw = new THREE.Quaternion();
    const qPitch = new THREE.Quaternion();
    const qDelta = new THREE.Quaternion();
    const qHover = new THREE.Quaternion();
    const qAuto = new THREE.Quaternion();

    // Angular inertia velocities (radians per frame step)
    let velYaw = 0;
    let velPitch = 0;

    // Gentle hover-follow offsets (applied on top without altering saved orientation)
    let hoverYawTarget = 0;
    let hoverYawCurrent = 0;
    let hoverPitchTarget = 0;
    let hoverPitchCurrent = 0;

    let isPointerInside = false;
    let isDragging = false;
    let activePointerId = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let lastTapTime = 0;
    let lastInteractionTime = -Infinity;
    let hasModelLoaded = false;

    let renderer;
    let scene;
    let camera;
    let pivot;
    const geometriesToDispose = [];
    const materialsToDispose = [];

    const resetToUpright = () => {
      targetQuat.copy(homeQuat);
      velYaw = 0;
      velPitch = 0;
      hoverYawTarget = 0;
      hoverPitchTarget = 0;
      lastInteractionTime = performance.now();
    };

    try {
      scene = new THREE.Scene();

      const width = container.clientWidth || 760;
      const height = container.clientHeight || 416;

      camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
      const elevRad = THREE.MathUtils.degToRad(DEFAULT_ELEV_DEG);
      camera.position.set(0, Math.sin(elevRad) * CAM_DIST, Math.cos(elevRad) * CAM_DIST);
      camera.lookAt(0, -0.02, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);

      const canvas = renderer.domElement;
      canvas.className = 'splash-3d-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      container.appendChild(canvas);

      pivot = new THREE.Group();
      scene.add(pivot);

      const handleContextLost = (e) => {
        e.preventDefault();
        if (!disposed) onError?.();
      };
      canvas.addEventListener('webglcontextlost', handleContextLost, false);

      // Blueprint materials: translucent dark depth fill + Fresnel rim glow + sharp CAD edges
      const fillMat = new THREE.MeshBasicMaterial({
        color: 0x051833,
        transparent: true,
        opacity: 0.44,
        depthWrite: true,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      });

      const rimMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        uniforms: {
          uColor: { value: new THREE.Color(0x3ba6ff) },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.3);
            gl_FragColor = vec4(uColor, fresnel * 0.48);
          }
        `,
      });

      const edgeMat = new THREE.LineBasicMaterial({
        color: 0x4db8ff,
        transparent: true,
        opacity: 0.88,
      });

      const fineEdgeMat = new THREE.LineBasicMaterial({
        color: 0x2e9bff,
        transparent: true,
        opacity: 0.34,
      });

      materialsToDispose.push(fillMat, rimMat, edgeMat, fineEdgeMat);

      const handleResize = () => {
        if (disposed || !container || !renderer || !camera) return;
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w <= 0 || h <= 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        if (hasModelLoaded) renderer.render(scene, camera);
      };

      const resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
      if (resizeObserver) resizeObserver.observe(container);
      window.addEventListener('resize', handleResize);

      // Trackball-style pointer & touch rotation handlers (full 360° in all axes, no zoom/pan)
      const onPointerEnter = (e) => {
        if (e.pointerType === 'mouse') {
          isPointerInside = true;
          lastInteractionTime = performance.now();
        }
      };

      const onPointerLeave = () => {
        isPointerInside = false;
        hoverYawTarget = 0;
        hoverPitchTarget = 0;
        if (!isDragging) {
          lastInteractionTime = performance.now();
        }
      };

      const onPointerDown = (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isDragging = true;
        activePointerId = e.pointerId;
        lastPointerX = e.clientX;
        lastPointerY = e.clientY;
        pointerDownX = e.clientX;
        pointerDownY = e.clientY;
        velYaw = 0;
        velPitch = 0;
        hoverYawTarget = 0;
        hoverPitchTarget = 0;
        lastInteractionTime = performance.now();
        canvas.classList.add('is-dragging');
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if pointer capture is unsupported
        }
        if (!hasNotifiedDrag) {
          hasNotifiedDrag = true;
          onFirstDrag?.();
        }
      };

      const onPointerMove = (e) => {
        const now = performance.now();
        if (isDragging && e.pointerId === activePointerId) {
          const dx = e.clientX - lastPointerX;
          const dy = e.clientY - lastPointerY;
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;

          // Proportional speed: full screen-width drag turns ~220°
          const radPerPx = THREE.MathUtils.degToRad(220) / Math.max(window.innerWidth, 320);
          const dYaw = dx * radPerPx;
          const dPitch = dy * radPerPx;

          // Screen-space trackball quaternion premultiplication (free 360°, zero gimbal lock)
          qYaw.setFromAxisAngle(WORLD_Y, dYaw);
          qPitch.setFromAxisAngle(WORLD_X, dPitch);
          qDelta.copy(qYaw).multiply(qPitch);
          targetQuat.premultiply(qDelta).normalize();

          velYaw = dYaw;
          velPitch = dPitch;
          lastInteractionTime = now;
          return;
        }

        // Gentle hover-follow on desktop when not dragging and reduced motion is off
        if (!reducedMotion && e.pointerType === 'mouse' && isPointerInside) {
          const rect = canvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            hoverYawTarget = clamp(nx * 0.34, -0.17, 0.17);
            hoverPitchTarget = clamp(ny * 0.16, -0.08, 0.08);
            lastInteractionTime = now;
          }
        }
      };

      const endDrag = (e) => {
        if (!isDragging || (e && activePointerId !== null && e.pointerId !== activePointerId)) return;

        // Detect quick double-tap on touch devices to reset upright
        if (e && e.pointerType !== 'mouse') {
          const moved = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
          const now = performance.now();
          if (moved < 14) {
            if (now - lastTapTime < DOUBLE_TAP_MS) {
              resetToUpright();
              lastTapTime = 0;
            } else {
              lastTapTime = now;
            }
          }
        }

        isDragging = false;
        if (activePointerId !== null) {
          try {
            canvas.releasePointerCapture(activePointerId);
          } catch {
            // Ignore if already released
          }
          activePointerId = null;
        }
        canvas.classList.remove('is-dragging');
        lastInteractionTime = performance.now();
      };

      const onDoubleClick = () => {
        resetToUpright();
      };

      canvas.addEventListener('pointerenter', onPointerEnter);
      canvas.addEventListener('pointerleave', onPointerLeave);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);
      canvas.addEventListener('dblclick', onDoubleClick);

      const renderFrame = (now) => {
        if (disposed) return;
        if (isHidden) {
          rafId = null;
          return;
        }
        if (lastTime === 0) lastTime = now;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        // Smooth trackball glide inertia after release
        if (!isDragging && (Math.abs(velYaw) > 0.0001 || Math.abs(velPitch) > 0.0001)) {
          qYaw.setFromAxisAngle(WORLD_Y, velYaw);
          qPitch.setFromAxisAngle(WORLD_X, velPitch);
          qDelta.copy(qYaw).multiply(qPitch);
          targetQuat.premultiply(qDelta).normalize();

          const decay = Math.pow(0.06, dt);
          velYaw *= decay;
          velPitch *= decay;
        }

        // Resume slow vertical-axis auto-rotation from whatever orientation user left it in
        const idleElapsed = now - lastInteractionTime;
        const shouldAutoRotate =
          !reducedMotion &&
          !isDragging &&
          !isPointerInside &&
          (lastInteractionTime === -Infinity || idleElapsed >= IDLE_RESUME_MS);

        if (shouldAutoRotate) {
          qAuto.setFromAxisAngle(WORLD_Y, ((Math.PI * 2) / FULL_TURN_SECONDS) * dt);
          targetQuat.premultiply(qAuto).normalize();
        }

        // Smooth quaternion slerp + gentle hover offset
        const rotLerp = 1 - Math.exp(-10 * dt);
        const hoverLerp = 1 - Math.exp(-6 * dt);

        currentQuat.slerp(targetQuat, rotLerp);
        hoverYawCurrent += (hoverYawTarget - hoverYawCurrent) * hoverLerp;
        hoverPitchCurrent += (hoverPitchTarget - hoverPitchCurrent) * hoverLerp;

        qYaw.setFromAxisAngle(WORLD_Y, hoverYawCurrent);
        qPitch.setFromAxisAngle(WORLD_X, hoverPitchCurrent);
        qHover.copy(qYaw).multiply(qPitch);

        pivot.quaternion.copy(qHover).multiply(currentQuat);

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(renderFrame);
      };

      const handleVisibility = () => {
        isHidden = document.hidden;
        if (isHidden && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!isHidden && !disposed && rafId === null && hasModelLoaded) {
          lastTime = 0;
          rafId = requestAnimationFrame(renderFrame);
        }
      };
      document.addEventListener('visibilitychange', handleVisibility);

      const loader = new GLTFLoader();
      loader.load(
        MODEL_URL,
        (gltf) => {
          if (disposed) {
            gltf.scene.traverse((obj) => {
              if (obj.geometry) obj.geometry.dispose();
            });
            return;
          }

          const modelRoot = new THREE.Group();

          gltf.scene.traverse((child) => {
            if (!child.isMesh || !child.geometry) return;

            const geo = child.geometry;
            geometriesToDispose.push(geo);

            // Translucent dark blueprint body fill for depth
            const fillMesh = new THREE.Mesh(geo, fillMat);
            fillMesh.position.copy(child.position);
            fillMesh.rotation.copy(child.rotation);
            fillMesh.scale.copy(child.scale);
            modelRoot.add(fillMesh);

            // Soft additive Fresnel rim shell for glowing blueprint depth
            const rimMesh = new THREE.Mesh(geo, rimMat);
            rimMesh.position.copy(child.position);
            rimMesh.rotation.copy(child.rotation);
            rimMesh.scale.copy(child.scale);
            modelRoot.add(rimMesh);

            // Crisp outer CAD feature edges (tank, seat, headlamp, exhaust, shocks, mudguards)
            const majorEdges = new THREE.EdgesGeometry(geo, 16);
            geometriesToDispose.push(majorEdges);
            const majorLines = new THREE.LineSegments(majorEdges, edgeMat);
            majorLines.position.copy(child.position);
            majorLines.rotation.copy(child.rotation);
            majorLines.scale.copy(child.scale);
            modelRoot.add(majorLines);

            // Subtle secondary fine contour lines (engine fins, curved ribs)
            const fineEdges = new THREE.EdgesGeometry(geo, 7);
            geometriesToDispose.push(fineEdges);
            const fineLines = new THREE.LineSegments(fineEdges, fineEdgeMat);
            fineLines.position.copy(child.position);
            fineLines.rotation.copy(child.rotation);
            fineLines.scale.copy(child.scale);
            modelRoot.add(fineLines);
          });

          // Normalize scale & center at origin so bike fits neatly at every rotation angle
          const box = new THREE.Box3().setFromObject(modelRoot);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const targetSpan = 1.78;
          const scaleFactor = targetSpan / maxDim;

          modelRoot.position.set(-center.x * scaleFactor, -center.y * scaleFactor, -center.z * scaleFactor);
          modelRoot.scale.setScalar(scaleFactor);

          pivot.quaternion.copy(currentQuat);
          pivot.add(modelRoot);
          hasModelLoaded = true;

          // Render initial classic side-profile frame before signaling ready
          renderer.render(scene, camera);
          onReady?.();

          if (!isHidden) {
            lastTime = 0;
            rafId = requestAnimationFrame(renderFrame);
          }
        },
        undefined,
        () => {
          if (!disposed) onError?.();
        }
      );

      return () => {
        disposed = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        if (resizeObserver) resizeObserver.disconnect();
        window.removeEventListener('resize', handleResize);
        document.removeEventListener('visibilitychange', handleVisibility);
        canvas.removeEventListener('pointerenter', onPointerEnter);
        canvas.removeEventListener('pointerleave', onPointerLeave);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', endDrag);
        canvas.removeEventListener('pointercancel', endDrag);
        canvas.removeEventListener('dblclick', onDoubleClick);
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }
        geometriesToDispose.forEach((g) => g.dispose());
        materialsToDispose.forEach((m) => m.dispose());
        renderer.dispose();
        if (typeof renderer.forceContextLoss === 'function') {
          renderer.forceContextLoss();
        }
      };
    } catch {
      onError?.();
      return undefined;
    }
  }, [onReady, onError, onFirstDrag, reducedMotion]);

  return <div ref={containerRef} className="splash-3d-mount" aria-hidden="true" />;
};

export default Motorcycle3D;
