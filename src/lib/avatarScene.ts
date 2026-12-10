import {
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  type Texture,
} from 'three';

/** Field of view; narrow keeps the perspective natural rather than fish-eyed. */
const FOV = 28;
/** Parallax strength: UV shift per unit of depth per radian of turn. */
const PARALLAX = 0.17;
/** Share of the turn applied to the plane itself (the rest is parallax). */
const PLANE_TILT = 0.45;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uColor;
  uniform sampler2D uDepth;
  uniform vec2 uShift;
  varying vec2 vUv;

  void main() {
    // Fixed-point iteration: look up depth where we land, not where we start,
    // so near parts slide over far parts instead of smearing into them.
    // A mip bias softens the depth so edges stretch smoothly.
    vec2 uv = vUv;
    for (int i = 0; i < 5; i++) {
      float depth = texture2D(uDepth, uv, 1.5).r;
      uv = vUv + uShift * (depth - 0.5);
    }
    vec4 c = texture2D(uColor, uv);
    if (c.a < 0.02) discard;
    gl_FragColor = c;
  }
`;

export type AvatarScene = {
  /** Turn the figure (radians) and draw a frame. */
  render: (rotY: number, rotX: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
};

/**
 * Builds a 2.5D avatar: the cut-out render shifts per pixel by its depth
 * map as it turns, revealing parallax between near and far body parts.
 */
export async function createAvatarScene(
  canvas: HTMLCanvasElement,
  colorUrl: string,
  depthUrl: string
): Promise<AvatarScene> {
  // Create the renderer first: without WebGL this throws before any texture
  // is downloaded. Antialiasing does nothing for a single cut-out quad.
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  let color: Texture;
  let depth: Texture;
  try {
    const loader = new TextureLoader();
    [color, depth] = await Promise.all([
      loader.loadAsync(colorUrl),
      loader.loadAsync(depthUrl),
    ]);
  } catch (error) {
    // Keep the context alive (no forceContextLoss): the same canvas may host
    // a new renderer later, and a lost context cannot be recreated on it
    renderer.dispose();
    throw error;
  }
  // Raw texel values in, raw values out: the image is already display-ready
  for (const texture of [color, depth]) {
    texture.colorSpace = NoColorSpace;
  }

  const image = color.image as { width: number; height: number };
  const aspect = image.width / image.height;

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 10);
  const geometry = new PlaneGeometry(aspect, 1);
  const shift = new Vector2();
  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    uniforms: {
      uColor: { value: color },
      uDepth: { value: depth },
      uShift: { value: shift },
    },
  });
  const mesh = new Mesh(geometry, material);
  scene.add(mesh);

  const resize = (width: number, height: number) => {
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Frame the plane like object-fit: contain
    const visibleHeight = camera.aspect >= aspect ? 1 : aspect / camera.aspect;
    camera.position.z = visibleHeight / (2 * Math.tan((FOV * Math.PI) / 360));
    camera.updateProjectionMatrix();
  };

  return {
    render: (rotY, rotX) => {
      mesh.rotation.y = rotY * PLANE_TILT;
      mesh.rotation.x = rotX * PLANE_TILT;
      // Near pixels (depth > 0.5) move with the turn, far ones against it
      shift.set(-rotY * PARALLAX, rotX * PARALLAX);
      renderer.render(scene, camera);
    },
    resize,
    dispose: () => {
      geometry.dispose();
      material.dispose();
      color.dispose();
      depth.dispose();
      renderer.dispose();
    },
  };
}
