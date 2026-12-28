import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const MODEL_URL = '/assets/bullet-blueprint.glb';
const FULL_TURN_SECONDS = 28; // Slow constant 360° rotation (~24-30s per turn)
const CAMERA_ELEVATION_DEG = 10; // Slight 8-12° elevation to show tank/seat top while turning

/**
 * Checks whether the current browser/device should safely run the 3D blueprint renderer.
 */
function canRunWebGL3D() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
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

/**
 * Real-time Three.js glowing blueprint renderer for the classic motorcycle GLB.
 * Lazy-loaded in a separate chunk so it never delays app startup or routing.
 */
const Motorcycle3D = ({ onReady, onError }) => {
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

    let renderer;
    let scene;
    let camera;
    let pivot;
    const geometriesToDispose = [];
    const materialsToDispose = [];

    try {
      scene = new THREE.Scene();

      const width = container.clientWidth || 760;
      const height = container.clientHeight || 416;

      camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
      const elevRad = THREE.MathUtils.degToRad(CAMERA_ELEVATION_DEG);
      const camDist = 3.25;
      camera.position.set(0, Math.sin(elevRad) * camDist, Math.cos(elevRad) * camDist);
      camera.lookAt(0, -0.02, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
      renderer.domElement.className = 'splash-3d-canvas';
      renderer.domElement.setAttribute('aria-hidden', 'true');
      container.appendChild(renderer.domElement);

      pivot = new THREE.Group();
      scene.add(pivot);

      // Handle context loss gracefully -> fall back to flat blueprint image
      const handleContextLost = (e) => {
        e.preventDefault();
        if (!disposed) onError?.();
      };
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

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
      };

      const resizeObserver = typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
      if (resizeObserver) resizeObserver.observe(container);
      window.addEventListener('resize', handleResize);

      const renderFrame = (now) => {
        if (disposed) return;
        if (isHidden) {
          rafId = null;
          return;
        }
        if (lastTime === 0) lastTime = now;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        // Smooth continuous Y-axis rotation (360° every ~28s)
        pivot.rotation.y += ((Math.PI * 2) / FULL_TURN_SECONDS) * dt;
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(renderFrame);
      };

      const handleVisibility = () => {
        isHidden = document.hidden;
        if (isHidden && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        } else if (!isHidden && !disposed && rafId === null && pivot.children.length > 0) {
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

          // Normalize scale & center at origin so bike fits neatly inside the exact frame
          const box = new THREE.Box3().setFromObject(modelRoot);
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);

          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const targetSpan = 1.78; // Generous margin so tires/mirrors never clip at any 360° angle
          const scaleFactor = targetSpan / maxDim;

          modelRoot.position.set(-center.x * scaleFactor, -center.y * scaleFactor, -center.z * scaleFactor);
          modelRoot.scale.setScalar(scaleFactor);

          // Start in classic side-profile view (headlamp facing left, matching the flat blueprint)
          pivot.rotation.y = -Math.PI / 2;
          pivot.add(modelRoot);

          // Render initial frame before signaling ready for smooth cross-fade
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
        if (renderer?.domElement) {
          renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
        geometriesToDispose.forEach((g) => g.dispose());
        materialsToDispose.forEach((m) => m.dispose());
        if (renderer) {
          renderer.dispose();
          if (typeof renderer.forceContextLoss === 'function') {
            renderer.forceContextLoss();
          }
        }
      };
    } catch {
      onError?.();
      return undefined;
    }
  }, [onReady, onError]);

  return <div ref={containerRef} className="splash-3d-mount" aria-hidden="true" />;
};

export default Motorcycle3D;
