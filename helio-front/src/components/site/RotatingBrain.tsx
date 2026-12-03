import { Sun } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useEffect, useRef, useState, type CSSProperties } from "react";

/** The supplied anatomical point cloud, rendered without a 3D-engine download. */
export function RotatingBrain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [glow, setGlow] = useState(56);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pausedRef = useRef(false);
  const motionSync = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      premultipliedAlpha: true,
    });
    if (!gl) return;
    const controller = new AbortController();
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(reduced.matches);
    let frame = 0,
      angle = 0.5,
      last = 0,
      disposed = false;
    let program: WebGLProgram | null = null;
    let buffer: WebGLBuffer | null = null;
    let vertex: WebGLShader | null = null;
    let fragment: WebGLShader | null = null;
    let count = 0;
    let aspectLocation: WebGLUniformLocation | null = null;
    let angleLocation: WebGLUniformLocation | null = null;
    let pixelLocation: WebGLUniformLocation | null = null;
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) throw new Error("No shader available");
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        throw new Error("Brain renderer unavailable");
      }
      return shader;
    };
    const draw = () => {
      if (!program || !count || disposed) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(rect.width * dpr)),
        h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(aspectLocation, w / h);
      gl.uniform1f(angleLocation, angle);
      gl.uniform1f(pixelLocation, dpr);
      gl.drawArrays(gl.POINTS, 0, count);
    };
    const tick = (time: number) => {
      frame = 0;
      if (disposed || pausedRef.current || reduced.matches || document.hidden) return;
      // A calm rotation at 30 fps. Cap elapsed time after backgrounding the tab.
      if (time - last >= 1000 / 30) {
        angle += Math.min((time - last) / 1000, 0.05) * 0.12;
        last = time;
        draw();
      }
      frame = requestAnimationFrame(tick);
    };
    const updateMotion = () => {
      setReducedMotion(reduced.matches);
      cancelAnimationFrame(frame);
      frame = 0;
      last = performance.now();
      draw();
      if (!disposed && !pausedRef.current && !reduced.matches && !document.hidden && count)
        frame = requestAnimationFrame(tick);
    };
    motionSync.current = updateMotion;
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    reduced.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateMotion);
    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      setReady(false);
    };
    canvas.addEventListener("webglcontextlost", lost);

    void (async () => {
      try {
        const response = await fetch("/media/brain.glb", { signal: controller.signal });
        if (!response.ok) throw new Error("Brain asset unavailable");
        const bytes = await response.arrayBuffer();
        if (disposed) return;
        const view = new DataView(bytes);
        const jsonLength = view.getUint32(12, true);
        const model = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, jsonLength)));
        const accessor = model.accessors[0],
          data = model.bufferViews[accessor.bufferView];
        const positions = new Float32Array(
          bytes,
          28 + jsonLength + (data.byteOffset || 0) + (accessor.byteOffset || 0),
          accessor.count * 3,
        );
        vertex = compile(
          gl.VERTEX_SHADER,
          `
          attribute vec3 position;
          uniform float aspect, angle, pixelRatio;
          varying float depth;
          void main() {
            float c = cos(angle), s = sin(angle);
            vec3 p = vec3(position.x*c + position.z*s, position.y, position.z*c - position.x*s);
            p.yz = mat2(.985, -.174, .174, .985) * p.yz;
            depth = clamp((p.z + 1.5) / 3.0, 0.0, 1.0);
            float perspective = 4.8 / (4.8 - p.z);
            gl_Position = vec4(p.x * perspective * .52 / max(aspect, 1.0), p.y * perspective * .52 * min(aspect, 1.0), 0.0, 1.0);
            gl_PointSize = (1.0 + depth * .8) * pixelRatio;
          }`,
        );
        fragment = compile(
          gl.FRAGMENT_SHADER,
          `
          precision mediump float;
          varying float depth;
          void main() {
            float radius = length(gl_PointCoord - vec2(.5));
            float alpha = (1.0 - smoothstep(.24, .5, radius)) * (.10 + depth * .22);
            vec3 brand = vec3(1.0, .231, .188);
            vec3 color = mix(brand * .65, vec3(1.0, .83, .80), depth * .55);
            gl_FragColor = vec4(color * alpha, alpha);
          }`,
        );
        program = gl.createProgram();
        if (!program) return;
        gl.attachShader(program, vertex);
        gl.attachShader(program, fragment);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);
        const location = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0);
        aspectLocation = gl.getUniformLocation(program, "aspect");
        angleLocation = gl.getUniformLocation(program, "angle");
        pixelLocation = gl.getUniformLocation(program, "pixelRatio");
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
        count = accessor.count;
        setReady(true);
        updateMotion();
      } catch {
        /* Keep the actual-model SVG visible if loading or WebGL is unavailable. */
      }
    })();
    return () => {
      motionSync.current = null;
      disposed = true;
      controller.abort();
      cancelAnimationFrame(frame);
      observer.disconnect();
      reduced.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateMotion);
      canvas.removeEventListener("webglcontextlost", lost);
      if (buffer) gl.deleteBuffer(buffer);
      if (program) gl.deleteProgram(program);
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
    };
  }, []);

  return (
    <>
      <div
        className="brain-background pointer-events-none fixed inset-0 z-0"
        aria-hidden="true"
        style={{ "--brain-opacity": glow / 100 } as CSSProperties}
      >
        <img
          src="/media/brain.svg"
          alt=""
          width="600"
          height="560"
          className={ready ? "brain-still is-ready" : "brain-still"}
        />
        <canvas ref={canvasRef} className="brain-canvas" />
      </div>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            className="brain-motion-toggle glass"
            aria-label="Adjust brain glow"
          >
            <Sun size={15} />
          </button>
        </PopoverTrigger>
        <PopoverContent
          side="top"
          align="center"
          sideOffset={12}
          className="brain-glow-control border-0 bg-transparent p-0 shadow-none"
        >
          <input
            className="brain-glow-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={glow}
            aria-label="Brain glow"
            aria-orientation="vertical"
            onChange={(event) => {
              const value = Number(event.target.value);
              setGlow(value);
              pausedRef.current = value === 0;
              motionSync.current?.();
            }}
          />
        </PopoverContent>
      </Popover>
    </>
  );
}
