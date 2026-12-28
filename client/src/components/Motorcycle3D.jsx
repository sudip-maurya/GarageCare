import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODEL_URL = '/assets/bullet-blueprint.glb';
const FULL_TURN_SECONDS = 28; // Slow constant 360° auto-rotation when idle
const DEFAULT_ELEV_DEG = 10; // Slight initial camera elevation
const MIN_ELEV_DEG = 0; // Never go below the floor
const MAX_ELEV_DEG = 25; // Never flip overhead
const IDLE_RESUME_MS = 4000; // Pause auto-rotate for ~4s after interaction
const CAM_DIST = 3.25; // Fixed distance (zoom & pan disabled)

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
 * Supports smooth mouse/touch drag rotation, inertia, subtle hover-follow, and idle auto-rotation.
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

    // Rotation state — classic left-facing side profile at start
    let targetYaw = -Math.PI / 2;
    let currentYaw = targetYaw;
    let yawVelocity = 0;

    let targetElevDeg = DEFAULT_ELEV_DEG;
    let currentElevDeg = DEFAULT_ELEV_DEG;

    let hoverYawTarget = 0;
    let hoverYawCurrent = 0;
    let hoverElevTarget = 0;
    let hoverElevCurrent = 0;

    let isPointerInside = false;
    let isDragging = false;
    let activePointerId = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let lastInteractionTime = -Infinity;
    let hasModelLoaded = false;

    let renderer;
    let scene;
    let camera;
    let pivot;
    const geometriesToDispose = [];
    const materialsToDispose = [];

    const updateCamera = (elevDeg) => {
      const elevRad = THREE.MathUtils.degToRad(clamp(elevDeg, MIN_ELEV_DEG, MAX_ELEV_DEG));
      camera.position.set(0, Math.sin(elevRad) * CAM_DIST, Math.cos(elevRad) * CAM_DIST);
      camera.lookAt(0, -0.02, 0);
    };

    try {
      scene = new THREE.Scene();

      const width = container.clientWidth || 760;
      const height = container.clientHeight || 416;

      camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
      updateCamera(DEFAULT_ELEV_DEG);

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

      // Pointer & touch interaction handlers (drag rotates 360°, tilts 0–25°, no zoom/pan)
      const onPointerEnter = (e) => {
        if (e.pointerType === 'mouse') {
          isPointerInside = true;
          lastInteractionTime = performance.now();
        }
      };

      const onPointerLeave = () => {
        isPointerInside = false;
        hoverYawTarget = 0;
        hoverElevTarget = 0;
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
        yawVelocity = 0;
        hoverYawTarget = 0;
        hoverElevTarget = 0;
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

          // Full screen-width drag turns ~220° around vertical axis
          const yawPerPx = THREE.MathUtils.degToRad(220) / Math.max(window.innerWidth, 320);
          const deltaYaw = dx * yawPerPx;
          targetYaw += deltaYaw;
          yawVelocity = deltaYaw;

          // Drag up/down tilts view gently between 0° and 25°
          targetElevDeg = clamp(targetElevDeg + dy * 0.09, MIN_ELEV_DEG, MAX_ELEV_DEG);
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
            hoverElevTarget = clamp(ny * 6, -3, 3);
            lastInteractionTime = now;
          }
        }
      };

      const endDrag = (e) => {
        if (!isDragging || (e && activePointerId !== null && e.pointerId !== activePointerId)) return;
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

      canvas.addEventListener('pointerenter', onPointerEnter);
      canvas.addEventListener('pointerleave', onPointerLeave);
      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', endDrag);
      canvas.addEventListener('pointercancel', endDrag);

      const renderFrame = (now) => {
        if (disposed) return;
        if (isHidden) {
          rafId = null;
          return;
        }
        if (lastTime === 0) lastTime = now;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        // Smooth glide inertia after release
        if (!isDragging && Math.abs(yawVelocity) > 0.0001) {
          targetYaw += yawVelocity;
          yawVelocity *= Math.pow(0.06, dt);
        }

        // Auto-rotate slowly only when idle for ~4s (and not hovering, dragging, or reduced motion)
        const idleElapsed = now - lastInteractionTime;
        const shouldAutoRotate =
          !reducedMotion &&
          !isDragging &&
          !isPointerInside &&
          (lastInteractionTime === -Infinity || idleElapsed >= IDLE_RESUME_MS);

        if (shouldAutoRotate) {
          targetYaw += ((Math.PI * 2) / FULL_TURN_SECONDS) * dt;
        }

        // Smooth damping lerp for yaw, elevation, and gentle hover-follow
        const yawLerp = 1 - Math.exp(-10 * dt);
        const hoverLerp = 1 - Math.exp(-6 * dt);
        const elevLerp = 1 - Math.exp(-9 * dt);

        currentYaw += (targetYaw - currentYaw) * yawLerp;
        hoverYawCurrent += (hoverYawTarget - hoverYawCurrent) * hoverLerp;
        currentElevDeg += (targetElevDeg - currentElevDeg) * elevLerp;
        hoverElevCurrent += (hoverElevTarget - hoverElevCurrent) * hoverLerp;

        pivot.rotation.y = currentYaw + hoverYawCurrent;
        updateCamera(currentElevDeg + hoverElevCurrent);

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

          pivot.rotation.y = currentYaw;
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
