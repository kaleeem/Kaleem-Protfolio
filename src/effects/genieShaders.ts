/**
 * GLSL Shaders & Displacement Field Generators for the Full-Page Genie Pinch Scroll Effect.
 *
 * The WebGL shader renders a responsive 3D elastic membrane overlay matching the
 * portfolio's Arctic Void (#04080f) and Moonstone (#e0e7ff) palette.
 * The displacement generator produces Bayer-dithered RGBA maps used by the live DOM
 * SVG displacement filter so real HTML elements curve smoothly with the same physics.
 */

export const GENIE_VERTEX_SHADER = /* glsl */ `
  uniform float uIntensity;
  uniform float uDirection;
  uniform float uVelocity;
  uniform float uTime;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec2 vWarpedUv;
  varying float vPinchFactor;
  varying float vEdgeGlow;

  // Genie curve envelope across vertical viewport space (0 = top, 1 = bottom)
  float genieEnvelope(float yNorm, float dir) {
    // Shift the waist slightly along scroll direction for organic Genie asymmetry
    float v = dir >= 0.0 ? yNorm : (1.0 - yNorm);
    float skewed = pow(clamp(v, 0.0, 1.0), 0.84);
    float bell = pow(sin(3.14159265 * skewed), 1.45);
    float taper = mix(0.76, 1.24, v);
    return clamp(bell * taper, 0.0, 1.15);
  }

  void main() {
    vUv = uv;

    // uv.y is 0 at bottom, 1 at top in Three.js PlaneGeometry; flip to screen-space top->bottom
    float yScreen = 1.0 - uv.y;
    float xCentered = uv.x - 0.5;

    float absIntensity = clamp(abs(uIntensity), 0.0, 1.0);
    float env = genieEnvelope(yScreen, uDirection);

    // Horizontal inward pinch toward centerline
    float pinchAmount = absIntensity * (0.07 + 0.21 * env);
    float pinchedX = 0.5 + xCentered * (1.0 - pinchAmount);

    // Subtle vertical Poisson stretch + elastic drag bow
    float centerMask = max(0.0, 1.0 - 4.0 * xCentered * xCentered);
    float verticalBow = uDirection * absIntensity * 0.045 * centerMask * sin(3.14159265 * yScreen);
    float poissonStretch = absIntensity * 0.025 * (yScreen - 0.5) * env;

    // Subtle liquid ripple at high velocity
    float wave = sin(yScreen * 9.0 - uTime * 3.5 * uDirection) * 0.004 * absIntensity * env;

    vec3 transformed = position;
    transformed.x = (pinchedX - 0.5) * 2.0 + wave * xCentered;
    transformed.y = position.y + verticalBow * 2.0 - poissonStretch * 2.0;

    // 3D elastic concavity along Z so the pinched waist bows subtly into depth
    transformed.z = -absIntensity * env * 0.18 * (0.4 + 0.6 * centerMask);

    vWarpedUv = vec2(pinchedX, yScreen);
    vPinchFactor = env * absIntensity;

    // Highlight intensity concentrated near curved lateral boundaries of the pinched page
    float distFromEdge = abs(abs(xCentered) - 0.44);
    vEdgeGlow = smoothstep(0.14, 0.0, distFromEdge) * vPinchFactor;

    gl_Position = vec4(transformed, 1.0);
  }
`;

export const GENIE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntensity;
  uniform float uDirection;
  uniform float uTime;
  uniform vec2 uResolution;

  varying vec2 vUv;
  varying vec2 vWarpedUv;
  varying float vPinchFactor;
  varying float vEdgeGlow;

  void main() {
    float absIntensity = clamp(abs(uIntensity), 0.0, 1.0);

    // Completely transparent when at rest so existing portfolio background is 100% untouched
    if (absIntensity < 0.002) {
      discard;
    }

    // Moonstone palette (#e0e7ff & subtle cool ice-blue tint)
    vec3 moonstone = vec3(0.878, 0.906, 1.0);
    vec3 coolAccent = vec3(0.541, 0.675, 0.745);

    // Subtle warped elastic grid streamlines that reveal surface curvature during rapid scroll
    float gridCols = 14.0;
    float gridRows = 10.0;
    float gx = abs(fract(vUv.x * gridCols - 0.5) - 0.5) / max(fwidth(vUv.x * gridCols), 0.0001);
    float gy = abs(fract(vUv.y * gridRows - 0.5) - 0.5) / max(fwidth(vUv.y * gridRows), 0.0001);
    float line = 1.0 - min(min(gx, gy), 1.0);

    // Vignette mask so grid lines feel airy and cinematic near the curved waist & borders
    float edgeDist = abs(vUv.x - 0.5) * 2.0;
    float radialMask = smoothstep(0.18, 0.95, edgeDist) * (0.35 + 0.65 * vPinchFactor);

    // Lateral refractive seam glow tracing the curved Genie pinch silhouette
    float seam = pow(vEdgeGlow, 1.35) * 0.22;

    // Gentle liquid shimmer traveling vertically with scroll direction
    float shimmer = 0.5 + 0.5 * sin(vUv.y * 12.0 + uTime * 4.0 * uDirection);

    vec3 color = mix(coolAccent, moonstone, 0.55 + 0.45 * shimmer);
    float alpha = (line * 0.055 * radialMask * absIntensity) + seam;

    // Subtle central lens sheen during fast motion
    float centerSheen = (1.0 - smoothstep(0.0, 0.75, edgeDist)) * vPinchFactor * 0.025;
    alpha += centerSheen;

    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.26));
  }
`;

const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/**
 * Evaluates the normalized Genie waist curve at screen-vertical position `v` in [0, 1].
 * Positive `direction` biases the pinch for downward scrolling; negative mirrors it upward.
 */
function evaluateGenieCurve(v: number, direction: 1 | -1): number {
  const oriented = direction === 1 ? v : 1 - v;
  const clamped = Math.max(0, Math.min(1, oriented));
  const skewed = Math.pow(clamped, 0.84);
  const bell = Math.pow(Math.sin(Math.PI * skewed), 1.45);
  const taper = 0.76 + 0.48 * clamped;
  return Math.min(1.12, bell * taper);
}

/**
 * Generates a Bayer-dithered displacement PNG Data URL for SVG `<feDisplacementMap>`.
 *
 * Red channel encodes horizontal curved pinch + top/bottom flare relative to baseline compression:
 * - Positive offset (> 0.5) pulls source pixels outward -> visually squeezes content inward at waist.
 * - Negative offset (< 0.5) pulls source pixels slightly inward -> flares top/bottom edges outward.
 *
 * Green channel encodes vertical elastic membrane sag/bow along the horizontal center axis.
 */
export function createGenieDisplacementMap(
  direction: 1 | -1,
  viewportHeight: number,
  verticalPadding: number,
  size = 256
): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  const totalHeight = viewportHeight + verticalPadding * 2;
  const padRatio = totalHeight > 0 ? verticalPadding / totalHeight : 0;
  const vpSpan = Math.max(0.01, 1 - 2 * padRatio);

  for (let py = 0; py < size; py++) {
    const rawV = py / (size - 1);
    // Map padded texture Y back into [0, 1] viewport coordinates, clamping smoothly in pad zones
    const v = Math.max(0, Math.min(1, (rawV - padRatio) / vpSpan));
    const curve = evaluateGenieCurve(v, direction);

    // Strictly non-negative envelope [0 .. 1.12] so outer edges never clip while the waist pinches deeply inward
    const horizontalEnvelope = curve;
    const verticalWave = Math.sin(Math.PI * v);

    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const dxNorm = u - 0.5; // [-0.5, 0.5]

      // Horizontal displacement in [-0.5, 0.5]: pulls source from further out -> inward waist compression
      const dispX = Math.max(-0.5, Math.min(0.5, dxNorm * horizontalEnvelope * 0.92));

      // Parabolic vertical membrane lag + subtle Poisson elongation near waist
      const centerWeight = Math.max(0, 1 - 4 * dxNorm * dxNorm);
      const bowY = -direction * centerWeight * verticalWave * 0.22;
      const poissonY = -(v - 0.5) * curve * 0.09;
      const dispY = bowY + poissonY;

      const dither = (BAYER_4X4[py & 3][px & 3] / 16 - 0.5) / 255;

      const rFloat = Math.max(0, Math.min(1, 0.5 + dispX + dither));
      const gFloat = Math.max(0, Math.min(1, 0.5 + dispY + dither));

      const idx = (py * size + px) * 4;
      data[idx] = Math.round(rFloat * 255);
      data[idx + 1] = Math.round(gFloat * 255);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/png');
}

