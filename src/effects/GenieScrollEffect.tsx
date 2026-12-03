import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from 'three';
import gsap from 'gsap';
import {
  GENIE_FRAGMENT_SHADER,
  GENIE_VERTEX_SHADER,
  createGenieDisplacementMap,
} from './genieShaders';

interface GenieScrollEffectProps {
  mainRef: React.RefObject<HTMLElement | null>;
  rightAsideRef?: React.RefObject<HTMLElement | null>;
}

const SETTLE_EPSILON = 0.0015;

function isWebGLSupported(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const GenieScrollEffect: React.FC<GenieScrollEffectProps> = ({
  mainRef,
  rightAsideRef,
}) => {
  const filterId = useId().replace(/:/g, '');
  const fullFilterId = `genie-pinch-${filterId}`;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const filterRef = useRef<SVGFilterElement | null>(null);
  const feImageRef = useRef<SVGFEImageElement | null>(null);
  const feDispRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const mainEl = mainRef.current;
    if (!mainEl) return;

    // Helper to completely clear DOM deformation styles
    const resetDomStyles = () => {
      mainEl.style.filter = '';
      mainEl.style.transform = '';
      mainEl.style.transformOrigin = '';
      if (rightAsideRef?.current) {
        rightAsideRef.current.style.transform = '';
      }
      const leftAside = document.querySelector<HTMLElement>('aside.fixed.left-0');
      if (leftAside) {
        leftAside.style.transform = '';
      }
    };

    if (reducedMotion) {
      resetDomStyles();
      return;
    }

    // Detect Safari/WebKit where CSS url(#svgFilter) on tall HTML layers can clip sticky elements
    const isSafariEngine =
      typeof navigator !== 'undefined' &&
      /^((?!chrome|chromium|crios|android|edg|firefox).)*safari/i.test(navigator.userAgent);

    // Track viewport & un-transformed layout metrics without causing layout thrashing
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let isMobile = vw < 1024;
    let vPad = Math.round(Math.min(140, vh * 0.16));
    let mainWidth = Math.max(1, mainEl.offsetWidth);
    let mainDocTop = mainEl.offsetTop;

    let downMapUrl = '';
    let upMapUrl = '';
    let activeDir: 1 | -1 = 1;
    let svgFilterReady = false;
    let isDisposed = false;

    const feImageEl = feImageRef.current;
    const feDispEl = feDispRef.current;
    const filterEl = filterRef.current;

    const preloadFilterMaps = () => {
      if (isSafariEngine || isDisposed) {
        svgFilterReady = false;
        return;
      }
      const nextDown = createGenieDisplacementMap(1, vh, vPad);
      const nextUp = createGenieDisplacementMap(-1, vh, vPad);
      if (!nextDown || !nextUp) return;

      downMapUrl = nextDown;
      upMapUrl = nextUp;

      const warmDown = new Image();
      const warmUp = new Image();
      warmDown.src = downMapUrl;
      warmUp.src = upMapUrl;

      Promise.all([
        warmDown.decode ? warmDown.decode().catch(() => {}) : Promise.resolve(),
        warmUp.decode ? warmUp.decode().catch(() => {}) : Promise.resolve(),
      ]).then(() => {
        if (isDisposed) return;
        const currentUrl = activeDir === 1 ? downMapUrl : upMapUrl;
        if (feImageEl && currentUrl) {
          feImageEl.setAttribute('href', currentUrl);
          feImageEl.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', currentUrl);
        }
        svgFilterReady = true;
      });
    };

    preloadFilterMaps();

    const syncMetrics = () => {
      vw = window.innerWidth;
      vh = window.innerHeight;
      isMobile = vw < 1024;
      vPad = Math.round(Math.min(140, vh * 0.16));
      mainWidth = Math.max(1, mainEl.offsetWidth);
      mainDocTop = mainEl.offsetTop;
      if (isMobile) {
        if (rightAsideRef?.current) rightAsideRef.current.style.transform = '';
        const leftAside = document.querySelector<HTMLElement>('aside.fixed.left-0');
        if (leftAside) leftAside.style.transform = '';
      }
      preloadFilterMaps();
    };

    // Initialize Three.js WebGL shader overlay with graceful fallback
    let renderer: WebGLRenderer | null = null;
    let scene: Scene | null = null;
    let camera: OrthographicCamera | null = null;
    let geometry: PlaneGeometry | null = null;
    let material: ShaderMaterial | null = null;
    let webglActive = false;

    const canvasEl = canvasRef.current;
    if (canvasEl && isWebGLSupported()) {
      try {
        renderer = new WebGLRenderer({
          canvas: canvasEl,
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(vw, vh, false);
        renderer.setClearColor(0x000000, 0);

        scene = new Scene();
        camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        camera.position.z = 1;

        const segs = isMobile ? 36 : 64;
        geometry = new PlaneGeometry(2, 2, segs, segs);
        material = new ShaderMaterial({
          vertexShader: GENIE_VERTEX_SHADER,
          fragmentShader: GENIE_FRAGMENT_SHADER,
          transparent: true,
          depthTest: false,
          depthWrite: false,
          uniforms: {
            uIntensity: { value: 0 },
            uDirection: { value: 1 },
            uVelocity: { value: 0 },
            uTime: { value: 0 },
            uResolution: { value: new Vector2(vw, vh) },
          },
        });

        const mesh = new Mesh(geometry, material);
        scene.add(mesh);
        webglActive = true;
      } catch {
        webglActive = false;
      }
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      webglActive = false;
    };

    const handleContextRestored = () => {
      if (renderer && scene && camera) {
        renderer.setSize(vw, vh, false);
        webglActive = true;
      }
    };

    canvasEl?.addEventListener('webglcontextlost', handleContextLost);
    canvasEl?.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      syncMetrics();
      if (renderer && material) {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(vw, vh, false);
        material.uniforms.uResolution.value.set(vw, vh);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      mainWidth = Math.max(1, mainEl.offsetWidth);
      mainDocTop = mainEl.offsetTop;
    });
    resizeObserver.observe(mainEl);
    window.addEventListener('resize', handleResize, { passive: true });

    // Scroll velocity & spring-damper physics state
    let lastScrollY = window.scrollY;
    let smoothedVel = 0;
    let springPos = 0;
    let springVel = 0;
    let wheelBoost = 0;
    let isActive = false;
    let elapsed = 0;

    // Subtle instantaneous impulse on wheel/touch gestures for ultra-responsive onset
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > 0) {
        wheelBoost = Math.max(-1, Math.min(1, e.deltaY / 160)) * 0.22;
      }
    };
    window.addEventListener('wheel', handleWheel, { passive: true });

    let lastTouchY: number | null = null;
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length > 0) lastTouchY = e.touches[0].clientY;
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0 && lastTouchY !== null) {
        const currentY = e.touches[0].clientY;
        const dyTouch = lastTouchY - currentY;
        lastTouchY = currentY;
        if (Math.abs(dyTouch) > 1) {
          wheelBoost = Math.max(-1, Math.min(1, dyTouch / 60)) * 0.18;
        }
      }
    };
    const handleTouchEnd = () => {
      lastTouchY = null;
    };
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });

    const leftAsideEl = document.querySelector<HTMLElement>('aside.fixed.left-0');

    const tick = (_time: number, deltaTimeMs: number) => {
      const dt = Math.min(Math.max(deltaTimeMs / 1000, 0.001), 0.05);
      elapsed += dt;

      const currentScrollY = window.scrollY;
      const frameDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      const instantVelocity = frameDelta / dt;
      const isScrollingNow = Math.abs(frameDelta) > 0.25 || Math.abs(wheelBoost) > 0.02;

      // Exponential smoothing: fast attack when scrolling, smooth decay when idle
      const velRate = isScrollingNow ? 16 : 9;
      smoothedVel += (instantVelocity - smoothedVel) * (1 - Math.exp(-velRate * dt));

      // Decay wheel boost quickly so real scroll distance dominates
      wheelBoost *= Math.exp(-18 * dt);

      // Nonlinear velocity-to-distortion mapping (noticeable on slow scroll, dramatic on fast flick)
      const velocityScale = isMobile ? 1700 : 2100;
      const normalized = Math.tanh(smoothedVel / velocityScale) + wheelBoost * 0.35;
      const clampedNorm = Math.max(-1, Math.min(1, normalized));
      const shapedTarget =
        Math.sign(clampedNorm) * Math.pow(Math.abs(clampedNorm), 0.72);

      // Damped harmonic spring for organic elastic follow-through & snap-back
      const stiffness = isScrollingNow ? 190 : 125;
      const damping = isScrollingNow ? 22 : 14.5;
      const accel = (shapedTarget - springPos) * stiffness - springVel * damping;
      springVel += accel * dt;
      springPos += springVel * dt;

      const absIntensity = Math.min(1, Math.abs(springPos));

      // Pause distortion if a mobile modal drawer is open over main
      const hasOpenOverlay = document.querySelector('[role="listbox"]') !== null;

      if (
        hasOpenOverlay ||
        (absIntensity <= SETTLE_EPSILON &&
          Math.abs(springVel) <= 0.005 &&
          Math.abs(shapedTarget) <= SETTLE_EPSILON)
      ) {
        if (isActive) {
          springPos = 0;
          springVel = 0;
          isActive = false;
          resetDomStyles();

          if (webglActive && renderer && scene && camera && material) {
            material.uniforms.uIntensity.value = 0;
            renderer.render(scene, camera);
          }
        }
        return;
      }

      isActive = true;

      const direction: 1 | -1 = springPos >= 0 ? 1 : -1;
      if (direction !== activeDir) {
        activeDir = direction;
        const mapUrl = direction === 1 ? downMapUrl : upMapUrl;
        if (feImageEl && mapUrl) {
          feImageEl.setAttribute('href', mapUrl);
          feImageEl.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', mapUrl);
        }
      }

      // Scale intensity modestly on smaller mobile viewports for readability
      const responsiveFactor = isMobile ? 0.62 : 1.0;
      const effectiveIntensity = absIntensity * responsiveFactor;

      // 1. Update SVG <filter> viewport window & displacement scale when ready
      const localViewTop = currentScrollY - mainDocTop;
      if (svgFilterReady && filterEl && feImageEl && feDispEl) {
        const regionY = localViewTop - vPad;
        const regionHeight = vh + vPad * 2;

        filterEl.setAttribute('x', '0');
        filterEl.setAttribute('y', String(regionY));
        filterEl.setAttribute('width', String(mainWidth));
        filterEl.setAttribute('height', String(regionHeight));

        feImageEl.setAttribute('x', '0');
        feImageEl.setAttribute('y', String(regionY));
        feImageEl.setAttribute('width', String(mainWidth));
        feImageEl.setAttribute('height', String(regionHeight));

        // Displacement scale creates deep curved Genie waist pinch without clipping outer bounds
        const maxDispScale = Math.min(240, mainWidth * 0.25);
        feDispEl.setAttribute('scale', (effectiveIntensity * maxDispScale).toFixed(2));
      }

      // 2. Apply paired GPU floating-point 3D elastic compression & tilt around viewport center
      const baseScaleX = 1 - effectiveIntensity * (svgFilterReady ? 0.065 : 0.16);
      const baseScaleY = 1 + effectiveIntensity * 0.025;
      const tiltDeg = direction * effectiveIntensity * (isMobile ? 2.4 : 3.8);
      const originY = localViewTop + vh * 0.5;

      mainEl.style.filter = svgFilterReady ? `url(#${fullFilterId})` : '';
      mainEl.style.transformOrigin = `50% ${originY.toFixed(1)}px`;
      mainEl.style.transform = `perspective(1350px) rotateX(${tiltDeg.toFixed(2)}deg) scaleX(${baseScaleX.toFixed(4)}) scaleY(${baseScaleY.toFixed(4)})`;

      // Synchronize desktop sidebars gently inward so the full frame participates
      if (!isMobile) {
        const sidebarPull = effectiveIntensity * 22;
        if (leftAsideEl) {
          leftAsideEl.style.transform = `translate3d(${sidebarPull.toFixed(2)}px, 0, 0) scale(${(1 - effectiveIntensity * 0.04).toFixed(4)})`;
        }
        if (rightAsideRef?.current) {
          rightAsideRef.current.style.transform = `translate3d(${(-sidebarPull).toFixed(2)}px, 0, 0) scale(${(1 - effectiveIntensity * 0.04).toFixed(4)})`;
        }
      }

      // 3. Render Three.js WebGL GLSL Genie refraction & curvature field
      if (webglActive && renderer && scene && camera && material) {
        material.uniforms.uIntensity.value = effectiveIntensity;
        material.uniforms.uDirection.value = direction;
        material.uniforms.uVelocity.value = smoothedVel;
        material.uniforms.uTime.value = elapsed;
        renderer.render(scene, camera);
      }
    };

    gsap.ticker.add(tick);

    return () => {
      isDisposed = true;
      gsap.ticker.remove(tick);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      canvasEl?.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl?.removeEventListener('webglcontextrestored', handleContextRestored);

      resetDomStyles();

      if (geometry) geometry.dispose();
      if (material) material.dispose();
      if (renderer) renderer.dispose();
    };
  }, [mainRef, rightAsideRef, reducedMotion, fullFilterId]);

  if (reducedMotion) {
    return null;
  }

  return (
    <>
      {/* Hidden SVG Displacement Filter for live DOM curved Genie pinch */}
      <svg
        aria-hidden="true"
        className="fixed w-0 h-0 pointer-events-none overflow-hidden"
        style={{ position: 'fixed', width: 0, height: 0 }}
      >
        <defs>
          <filter
            ref={filterRef}
            id={fullFilterId}
            filterUnits="userSpaceOnUse"
            primitiveUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feImage
              ref={feImageRef}
              result="genieMap"
              preserveAspectRatio="none"
            />
            <feDisplacementMap
              ref={feDispRef}
              in="SourceGraphic"
              in2="genieMap"
              scale="0"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Three.js WebGL GLSL Genie Distortion Surface Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen pointer-events-none z-[15]"
      />
    </>
  );
};

export default GenieScrollEffect;
