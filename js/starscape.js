import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';

const canvas = document.getElementById('starscape');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 320);
  const starfield = new THREE.Group();
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
    vertexShader: `
      attribute float aSize;
      attribute float aPhase;
      attribute vec3 aColor;
      uniform float uTime;
      uniform float uPixelRatio;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * viewPosition;
        float depth = max(28.0, -viewPosition.z);
        gl_PointSize = clamp(aSize * 1.5 * uPixelRatio * (96.0 / depth), 1.5, 6.3 * uPixelRatio);
        vColor = aColor;
        vTwinkle = 0.68 + 0.32 * sin(uTime * (0.65 + aPhase) + aPhase * 6.28318);
      }
    `,
    fragmentShader: `
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        float radius = length(gl_PointCoord - vec2(0.5));
        float glow = 1.0 - smoothstep(0.08, 0.5, radius);
        float core = 1.0 - smoothstep(0.0, 0.18, radius);
        gl_FragColor = vec4(vColor, (glow * 0.48 + core * 0.52) * vTwinkle);
      }
    `,
  });

  scene.add(starfield);
  camera.position.z = 88;

  const resize = () => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, width < 700 ? 1.25 : 1.5);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    material.uniforms.uPixelRatio.value = pixelRatio;

    const count = Math.max(180, Math.min(900, Math.round((width * height) / (width < 700 ? 1900 : 1500))));
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);
    const palette = [
      new THREE.Color('#b58cff'),
      new THREE.Color('#718cff'),
      new THREE.Color('#72e8f2'),
      new THREE.Color('#f5f7ff'),
    ];
    const viewHeight = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * 150;
    const viewWidth = viewHeight * camera.aspect;

    for (let i = 0; i < count; i += 1) {
      const offset = i * 3;
      positions[offset] = (Math.random() - 0.5) * viewWidth * 1.55;
      positions[offset + 1] = (Math.random() - 0.5) * viewHeight * 1.55;
      positions[offset + 2] = -Math.random() * 145;
      const color = palette[Math.floor(Math.random() * palette.length)];
      colors[offset] = color.r;
      colors[offset + 1] = color.g;
      colors[offset + 2] = color.b;
      sizes[i] = 1.5 + Math.random() * 2.1;
      phases[i] = Math.random();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    starfield.children[0]?.geometry.dispose();
    starfield.clear();
    starfield.add(new THREE.Points(geometry, material));
    renderer.render(scene, camera);
  };

  let animationId = 0;
  const animate = () => {
    animationId = window.requestAnimationFrame(animate);
    material.uniforms.uTime.value = performance.now() * 0.001;
    starfield.rotation.y += 0.00012;
    starfield.rotation.x = Math.sin(material.uniforms.uTime.value * 0.08) * 0.018;
    renderer.render(scene, camera);
  };

  resize();
  if (!reducedMotion.matches) animate();
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(animationId);
    } else if (!reducedMotion.matches) {
      animate();
    }
  });
  reducedMotion.addEventListener?.('change', (event) => {
    if (event.matches) {
      window.cancelAnimationFrame(animationId);
      material.uniforms.uTime.value = 0;
      renderer.render(scene, camera);
    } else if (!document.hidden) {
      animate();
    }
  });
}
