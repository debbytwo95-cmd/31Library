(() => {
    'use strict';
    // Liquid Gradient GLSL is adapted from the Framer module linked in README.md.
    const fragmentSource = "#version 300 es\nprecision highp float;\nprecision highp int;\nin vec2 v_uv;\nout vec4 fragColor;\nuniform vec2 u_resolution;\nuniform float u_pixelRatio,u_time,u_seed,u_speed,u_scale,u_turbAmp,u_turbFreq,u_turbIter,u_waveFreq,u_loop,u_jellify,u_distBias,u_dither,u_ditherMode,u_exposure,u_contrast,u_saturation;\nuniform int u_colors_length;\nuniform vec4 u_colors[4];\n\n// === CONSTANTS ===\nconst float GOLDEN_ANGLE = 2.3999632;\nconst float TAU = 6.28318530;\n\n// === PCG hash - https://www.jcgt.org/published/0009/03/02/\nuvec3 hash3(uvec3 v) {\n    v = v * 1664525u + 1013904223u;\n    v.x += v.y * v.z;\n    v.y += v.z * v.x;\n    v.z += v.x * v.y;\n    v ^= v >> 16u;\n    v.x += v.y * v.z;\n    v.y += v.z * v.x;\n    v.z += v.x * v.y;\n    return v;\n}\n\n// Seed\nvec3 seedRandom(float seedVal) {\n    uvec3 s = uvec3(\n        floatBitsToUint(seedVal),\n        floatBitsToUint(seedVal * 1.5 + 7.31),\n        floatBitsToUint(seedVal * 2.7 + 13.37)\n    );\n    s = hash3(s);\n    return vec3(s) / float(0xFFFFFFFFu);\n}\n\n// === COLOR SPACE UTILITIES ===\nvec3 toLinear(vec3 c) {\n    return pow(c, vec3(2.2));\n}\n\nvec3 toSrgb(vec3 c) {\n    return pow(clamp(c, 0.0, 1.0), vec3(0.4545));\n}\n\nvec3 linearToOklab(vec3 c) {\n    float l = 0.4122214708 * c.r + 0.5363325363 * c.g + 0.0514459929 * c.b;\n    float m = 0.2119034982 * c.r + 0.6806995451 * c.g + 0.1073969566 * c.b;\n    float s = 0.0883024619 * c.r + 0.2817188376 * c.g + 0.6299787005 * c.b;\n    \n    l = pow(max(l, 0.0), 1.0/3.0);\n    m = pow(max(m, 0.0), 1.0/3.0);\n    s = pow(max(s, 0.0), 1.0/3.0);\n    \n    return vec3(\n        0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,\n        1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,\n        0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s\n    );\n}\n\nvec3 oklabToLinear(vec3 c) {\n    float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;\n    float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;\n    float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;\n    \n    l = l * l * l;\n    m = m * m * m;\n    s = s * s * s;\n    \n    return vec3(\n        +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,\n        -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,\n        -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s\n    );\n}\n\nvec3 oklabToLch(vec3 lab) {\n    return vec3(lab.x, length(lab.yz), atan(lab.z, lab.y));\n}\n\nvec3 lchToOklab(vec3 lch) {\n    return vec3(lch.x, lch.y * cos(lch.z), lch.y * sin(lch.z));\n}\n\nvec3 mixLch(vec3 lab0, vec3 lab1, float t) {\n    vec3 lch0 = oklabToLch(lab0);\n    vec3 lch1 = oklabToLch(lab1);\n    \n    if (lch0.y < 0.05) lch0.z = lch1.z;\n    if (lch1.y < 0.05) lch1.z = lch0.z;\n    \n    float dh = lch1.z - lch0.z;\n    if (dh > 3.14159265) dh -= 6.28318530;\n    if (dh < -3.14159265) dh += 6.28318530;\n    \n    return lchToOklab(vec3(\n        mix(lch0.x, lch1.x, t),\n        mix(lch0.y, lch1.y, t),\n        lch0.z + dh * t\n    ));\n}\n\n// === PALETTE SAMPLING ===\nvec3 getColor(int idx) {\n    if (u_colors_length < 1) return vec3(0.0);\n    int safeIdx = clamp(idx, 0, u_colors_length - 1);\n    return u_colors[safeIdx].rgb;\n}\n\nvec3 paletteN(float t, int count) {\n    if (count < 1) return vec3(0.0);\n    if (count < 2) return toLinear(getColor(0));\n    \n    float segmentSize = 1.0 / float(count - 1);\n    t = clamp(t, 0.0, 1.0);\n    int idx = min(int(floor(t / segmentSize)), count - 2);\n    float localT = clamp((t - float(idx) * segmentSize) / segmentSize, 0.0, 1.0);\n    \n    vec3 lab0 = linearToOklab(toLinear(getColor(idx)));\n    vec3 lab1 = linearToOklab(toLinear(getColor(idx + 1)));\n    \n    return oklabToLinear(mixLch(lab0, lab1, localT));\n}\n\n// === DITHER ===\nfloat IGN(vec2 uv) {\n    return fract(52.9829189 * fract(dot(uv, vec2(0.06711056, 0.00583715))));\n}\n\nfloat quickNoise(vec2 I) {\n    return fract(sin(dot(I, vec2(12.9898, 78.233))) * 43758.5453);\n}\n\n// Dither Mode: 0=Off, 1=IGN, 2=quickNoise\nfloat getDither(vec2 I, float mode) {\n    if (mode < 0.5) return 0.5;          // 0: Off\n    if (mode < 1.5) return IGN(I);       // 1: Smooth\n    return quickNoise(I);                // 2: Grain\n}\n\n// === POST-PROCESS ===\nvec3 softGamutMap(vec3 linearRgb) {\n    float maxC = max(linearRgb.r, max(linearRgb.g, linearRgb.b));\n    float minC = min(linearRgb.r, min(linearRgb.g, linearRgb.b));\n    \n    if (minC >= 0.0 && maxC <= 1.0) return linearRgb;\n    \n    vec3 lab = linearToOklab(max(linearRgb, 0.0));\n    float L = clamp(lab.x, 0.0, 1.0);\n    float C = length(lab.yz);\n    float h = atan(lab.z, lab.y);\n    \n    float maxChroma = 0.4 * (1.0 - pow(abs(2.0 * L - 1.0), 2.0));\n    \n    if (C > maxChroma * 0.7) {\n        float knee = maxChroma * 0.7;\n        C = knee + (maxChroma - knee) * tanh((C - knee) / (maxChroma - knee + 0.001));\n    }\n    \n    return clamp(oklabToLinear(vec3(L, C * cos(h), C * sin(h))), 0.0, 1.0);\n}\n\nvec3 applyContrastSaturation(vec3 linearRgb, float contrast, float saturation) {\n    vec3 lab = linearToOklab(linearRgb);\n    float C = length(lab.yz);\n    float h = atan(lab.z, lab.y);\n    \n    lab.x = clamp((lab.x - 0.5) * contrast + 0.5, 0.0, 1.0);\n    C *= saturation;\n    lab.y = C * cos(h);\n    lab.z = C * sin(h);\n    \n    return oklabToLinear(lab);\n}\n\n// === MAIN ===\nvoid main() {\n    vec2 fragCoord = v_uv * u_resolution;\n    vec2 r = u_resolution;\n    vec2 p = (fragCoord * 2.0 - r) / r.y;\n    \n    int colorCount = u_colors_length;\n    \n    // Early out: no colors -> black\n    if (colorCount < 1) {\n        fragColor = vec4(0.0, 0.0, 0.0, 1.0);\n        return;\n    }\n\n    float t = u_time * 0.3;\n    \n    // Map time onto a circle so animation seamlessly wraps.\n    float looping = step(0.5, u_loop);\n    float phase = TAU * u_time / max(u_loop, 0.01);\n    float radius = u_loop * u_speed * 0.3 / TAU;\n    float tA = sin(phase) * radius;\n    float tB = (1.0 - cos(phase)) * radius;\n    \n    // Seed-based offsets\n    vec3 seedOffset = seedRandom(u_seed);\n    vec3 seedOffset2 = seedRandom(u_seed + 100.0);\n    \n    // Golden angle rotation\n    float seedAngle = u_seed * GOLDEN_ANGLE;\n    vec2 seedPhase = (seedOffset2.xy - 0.5) * TAU;\n    \n    // Seed-based rotation\n    float cs = cos(seedAngle);\n    float sn = sin(seedAngle);\n    p = mat2(cs, -sn, sn, cs) * p;\n    \n    // Get dither value\n    float dither = getDither(floor(fragCoord / u_pixelRatio), u_ditherMode);\n    \n    // === TURBULENCE ===\n    float totalVal = 0.0;\n    float totalWeight = 0.0;\n    int turbIter = int(u_turbIter);\n    \n    float freq = 1.0 / max(u_turbFreq, 0.01);\n    \n    for (float i = 0.0; i < 4.0; i++) {\n        float eph = i / 4.0;\n       \n        vec2 q = p * u_scale;\n        float sq = eph * eph;\n        \n        if (u_jellify > 0.5) {\n            q.yx *= mix(1.0, 0.5, 1.0 - exp(-sq));\n        }\n        \n        float a = seedPhase.x;\n        float d = seedPhase.y;\n        \n        for (int j = 2; j < 13; j++) {\n            if (j >= turbIter) break;\n            float fj = float(j);\n            // When looping, use circular time. Otherwise original t.\n            float t1 = mix(t * u_speed, tA, looping);\n            float t2 = mix(t * u_speed, tB, looping);\n            q += u_turbAmp * sin(q.yx / freq * fj + t1 + vec2(a, d) + seedOffset.xy * fj) / fj;\n            a += cos(fj + d * 1.2 + q.x * 2.0 - t1 + seedOffset2.z + t2 * 0.3 * looping);\n            d += sin(fj * q.y + a + seedOffset.z + t1 + seedOffset2.y + t2 * 0.3 * looping);\n        }\n        \n        float v = 0.5 + 0.5 * sin(length(q.yx + vec2(a, d) * 0.2) * u_waveFreq + i * i + seedOffset.x);\n        float weight = smoothstep(0.0, 0.5, eph) * smoothstep(1.0, 0.5, eph);\n        totalVal += v * weight;\n        totalWeight += weight;\n    }\n    \n    float val = totalVal / totalWeight;\n    val = clamp((val - 0.3) / 0.4, 0.0, 1.0);\n    val = pow(val, exp(-u_distBias));\n    val = clamp(val + (dither - 0.5) * u_dither, 0.0, 1.0);\n    \n    vec3 col = paletteN(val, colorCount);\n    col *= u_exposure;\n    col = applyContrastSaturation(col, u_contrast, u_saturation);\n    col = softGamutMap(col);\n    col = toSrgb(col);\n    \n    fragColor = vec4(col, 1.0);\n}\n";
    const vertexSource = '#version 300 es\nprecision highp float;in vec2 a_position;out vec2 v_uv;void main(){v_uv=a_position*.5+.5;gl_Position=vec4(a_position,0.,1.);}';
    const defaults = Object.freeze({ label:'Shader Button', seed:32, speed:1.6, scale:.4, amplitude:.6, frequency:.1, definition:4, bands:2.4, height:72, padding:48, radius:48, border:2, foreground:'#ffffff' });
    function mount(root, initial = {}) {
        root.libraryComponent?.destroy();
        let config = { ...defaults }, gl, program, buffer, vao, uniforms, raf = 0, last = 0, time = 0, frames = 0;
        let destroyed = false, lost = false, hovered = false, focused = false, pressed = false, suspended = false, inView = true;
        const canvas = root.querySelector('.library-shader-canvas');
        const media = matchMedia('(prefers-reduced-motion: reduce)');
        const events = [];
        const on = (target, name, callback) => { target.addEventListener(name, callback); events.push(() => target.removeEventListener(name, callback)); };
        function compile(type, source) {
            const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const message = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(message); }
            return shader;
        }
        function initialize() {
            gl = canvas.getContext('webgl2', { alpha:false, antialias:false, preserveDrawingBuffer:true });
            if (!gl) { root.dataset.renderer = 'fallback'; return; }
            const vertex = compile(gl.VERTEX_SHADER, vertexSource), fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
            program = gl.createProgram(); gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
            gl.deleteShader(vertex); gl.deleteShader(fragment);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
            vao = gl.createVertexArray(); gl.bindVertexArray(vao);
            buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
            const position = gl.getAttribLocation(program, 'a_position');
            gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
            uniforms = {};
            for (const name of ['resolution','pixelRatio','time','seed','speed','scale','turbAmp','turbFreq','turbIter','waveFreq','loop','jellify','distBias','dither','ditherMode','exposure','contrast','saturation','colors_length','colors[0]']) uniforms[name] = gl.getUniformLocation(program, 'u_' + name);
            root.dataset.renderer = 'webgl2';
        }
        function draw() {
            if (!gl || lost || destroyed) return;
            const rect = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
            const width = Math.max(1, Math.round(rect.width * ratio)), height = Math.max(1, Math.round(rect.height * ratio));
            if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
            gl.viewport(0, 0, width, height); gl.useProgram(program); gl.bindVertexArray(vao);
            gl.uniform2f(uniforms.resolution, width, height);
            const values = { pixelRatio:ratio, time, seed:config.seed, speed:config.speed, scale:config.scale, turbAmp:config.amplitude, turbFreq:config.frequency, turbIter:config.definition, waveFreq:config.bands, loop:0, jellify:0, distBias:0, dither:.2, ditherMode:1, exposure:1.1, contrast:1.1, saturation:1 };
            for (const [name, value] of Object.entries(values)) gl.uniform1f(uniforms[name], value);
            gl.uniform1i(uniforms.colors_length, 4);
            gl.uniform4fv(uniforms['colors[0]'], new Float32Array([10/255,18/255,2/255,1,26/255,46/255,5/255,1,101/255,163/255,13/255,1,163/255,230/255,53/255,1]));
            gl.drawArrays(gl.TRIANGLES, 0, 6); frames++;
        }
        const active = () => !destroyed && !lost && !root.disabled && !document.hidden && (hovered || focused || pressed);
        const canFlow = () => !destroyed && !lost && !root.disabled && !document.hidden && !suspended && inView && !media.matches && gl && config.speed > 0;
        function tick(now) {
            raf = 0;
            if (!canFlow()) { last = 0; return; }
            time += last ? Math.min((now - last) / 1000, .05) : 0; last = now;
            draw(); raf = requestAnimationFrame(tick);
        }
        function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
        function sync() {
            root.toggleAttribute('data-active', active());
            if (canFlow()) { if (!raf) raf = requestAnimationFrame(tick); }
            else stop();
        }
        function reset() { hovered = focused = pressed = false; stop(); time = 0; root.removeAttribute('data-active'); draw(); sync(); }
        function update(next = {}) {
            config = { ...config, ...next };
            const limits = {seed:[0,1000],speed:[0,2],scale:[.1,2],amplitude:[0,1],frequency:[.1,2],definition:[3,10],bands:[.1,5],height:[40,100],padding:[12,64],radius:[0,64],border:[0,6]};
            for (const [key, [min,max]] of Object.entries(limits)) config[key] = Math.min(max, Math.max(min, Number.isFinite(Number(config[key])) ? Number(config[key]) : defaults[key]));
            config.definition = Math.round(config.definition);
            config.label = String(config.label || defaults.label).slice(0,80);
            if (!/^#[0-9a-f]{6}$/i.test(config.foreground)) config.foreground = defaults.foreground;
            root.querySelector('.library-shader-label').textContent = config.label;
            for (const key of ['height','padding','radius','border']) root.style.setProperty('--shader-' + key, config[key] + 'px');
            root.style.setProperty('--shader-foreground', config.foreground);
            reset();
        }
        on(root, 'pointerenter', event => { if (event.pointerType !== 'touch') { hovered = true; sync(); } });
        on(root, 'pointerleave', () => { hovered = pressed = false; sync(); });
        on(root, 'pointerdown', event => { if (event.button === 0) { pressed = true; sync(); } });
        on(window, 'pointerup', event => { pressed = false; if (event.pointerType === 'touch') focused = hovered = false; sync(); });
        on(root, 'pointercancel', reset);
        on(root, 'focus', () => { if (root.matches(':focus-visible')) { focused = true; sync(); } });
        on(root, 'blur', () => { focused = pressed = false; sync(); });
        on(window, 'blur', reset);
        on(document, 'visibilitychange', () => { hovered = focused = pressed = false; sync(); });
        on(media, 'change', reset);
        on(canvas, 'webglcontextlost', event => { event.preventDefault(); lost = true; reset(); root.dataset.renderer = 'lost'; });
        on(canvas, 'webglcontextrestored', () => { lost = false; initialize(); reset(); });
        initialize();
        const resize = new ResizeObserver(draw); resize.observe(root);
        const visibility = new IntersectionObserver(entries => { inView = entries[0].isIntersecting; sync(); }); visibility.observe(root);
        const disabledObserver = new MutationObserver(reset);
        disabledObserver.observe(root, { attributes:true, attributeFilter:['disabled'] });
        const api = { update, reset, setPaused(value) { suspended = Boolean(value); sync(); }, getState:() => ({ config:{...config}, active:active(), time, frames, running:!!raf, destroyed, renderer:root.dataset.renderer }), destroy() {
            if (destroyed) return;
            destroyed = true; reset(); events.forEach(remove => remove()); resize.disconnect(); visibility.disconnect(); disabledObserver.disconnect();
            if (gl && !lost) { gl.deleteBuffer(buffer); gl.deleteVertexArray(vao); gl.deleteProgram(program); gl.getExtension('WEBGL_lose_context')?.loseContext(); }
            // A lost WebGL context cannot synchronously remount on the same canvas.
            // Leave a fresh structural canvas for a later mount on this button.
            const freshCanvas = canvas.cloneNode(false);
            freshCanvas.removeAttribute('width'); freshCanvas.removeAttribute('height');
            canvas.replaceWith(freshCanvas);
            root.removeAttribute('data-renderer'); delete root.libraryComponent;
        } };
        root.libraryComponent = api; update(initial); return api;
    }
    window.LibraryShaderButton = { defaults, mount };
})();
