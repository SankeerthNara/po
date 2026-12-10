// Hero portrait drawn with WebGL as a dot-matrix reveal (state.reveal 0 -> 1) that dissolves into
// the photo. Returns null when WebGL is unavailable, so the caller keeps the plain <img>.

const VERT = `attribute vec2 p; varying vec2 vUv;
void main() { vUv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uRes;      // canvas size in device pixels
uniform float uCell;    // dot grid pitch in device pixels
uniform float uReveal;

float hash(vec2 c) { return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
  vec2 uv = vUv;
  // Dot matrix: each grid cell shows one dot in the colour under its centre. Cells switch on
  // from the bottom up with a little jitter, and grow with the cell's brightness.
  vec2 px = uv * uRes;
  vec2 cell = floor(px / uCell);
  vec2 centre = (cell + 0.5) * uCell;
  vec4 cc = texture2D(uTex, centre / uRes);
  float order = 0.7 * (centre.y / uRes.y) + 0.3 * hash(cell);
  float on = clamp((uReveal * 1.6 - order) / 0.35, 0.0, 1.0);
  float lum = dot(cc.rgb / max(cc.a, 1e-3), vec3(0.299, 0.587, 0.114));
  float radius = uCell * 0.5 * on * (0.55 + 0.45 * (1.0 - lum));
  float dotMask = 1.0 - smoothstep(radius - 1.0, radius + 0.5, length(px - centre));
  vec4 dots = cc * dotMask;

  // The finished dots dissolve into the full photo. The cutout ends in a straight cut at the
  // bottom, so the last stretch fades out.
  gl_FragColor = mix(dots, texture2D(uTex, uv), smoothstep(0.72, 1.0, uReveal)) * smoothstep(0.0, 0.16, vUv.y);
}`;

export function portraitFX(img) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
  if (!gl) return null;

  const shader = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['uRes', 'uCell', 'uReveal']
    .map((n) => [n, gl.getUniformLocation(prog, n)]));

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  // The canvas takes the image's place and box; the image stays (invisible) for its alt text.
  canvas.className = `${img.className} hero-gl`;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.aspectRatio = `${img.width} / ${img.height}`;
  img.after(canvas);

  const state = { reveal: 0 };
  let ready = false, drawn = -1;

  const draw = () => {
    gl.uniform1f(u.uReveal, state.reveal);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    drawn = state.reveal;
  };
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), r = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uRes, canvas.width, canvas.height);
    gl.uniform1f(u.uCell, Math.max(6, canvas.width / 46)); // about 46 dots across at any size
    if (ready) draw();
  };
  new ResizeObserver(size).observe(canvas);

  // Redraw only while the reveal is moving; once it reaches 1 the canvas is a still image.
  const frame = () => {
    if (state.reveal !== drawn) draw();
    if (state.reveal < 1) requestAnimationFrame(frame);
  };

  (img.complete ? Promise.resolve() : img.decode()).then(() => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    ready = true;
    size();
    img.style.opacity = '0';
    requestAnimationFrame(frame);
  }).catch(() => canvas.remove());

  return state;
}
