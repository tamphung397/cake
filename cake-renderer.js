(() => {
  const canvas = document.getElementById("cakeCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const WIDTH = 1080;
  const HEIGHT = 960;
  const MAX_HEADLINE_WIDTH = WIDTH * 0.82;
  const CELL_WIDTH = 9;
  const CELL_HEIGHT = 14;
  const COLS = WIDTH / CELL_WIDTH;
  const ROWS = Math.floor(HEIGHT / CELL_HEIGHT);
  const ASPECT = (COLS * CELL_WIDTH) / (ROWS * CELL_HEIGHT);
  const TAU = Math.PI * 2;
  const LOOP = 18;
  const BUILD = 3.4;
  const RADIUS = 1.6;
  const FROST_THICKNESS = 0.08;
  const TOP = 0.98;
  const HEADLINE_FONT = '"Birthday Headline", "Segoe UI Black", "Arial Black", Arial, sans-serif';
  const ANGLE_MIN = -28 * Math.PI / 180;
  const ANGLE_MAX = 30 * Math.PI / 180;
  const CENTER = [1, 0, 0];
  const CANDLE = [0.62 * RADIUS, 0, 0];
  const CHARS = " .,:~+*^01|/\\-_#()x";
  const POOLS = ["1il!;:", "rtfjcvxz=+", "aeoun0{}[]<>", "08B$#&%Q"];
  const CHAR_INDEX = {};
  const FILL = [];
  const COLOR = [
    [236, 160, 52], [150, 84, 36], [255, 250, 238], [255, 246, 232],
    [240, 50, 70], [255, 140, 150], [232, 222, 206], [228, 176, 84],
    [255, 250, 228], [255, 158, 52], [255, 184, 96], [90, 70, 60],
    [255, 184, 72], [255, 226, 168], [255, 212, 138], [255, 176, 204],
    [255, 96, 160], [70, 160, 255], [60, 200, 110], [255, 214, 50],
    [255, 128, 40], [245, 245, 255],
  ];
  const TYPE = {
    SPONGE: 0, CRUST: 1, CREAM: 2, FROST: 3, RED: 4, RED_HI: 5,
    PLATE: 6, GOLD: 7, CORE: 8, FLAME: 9, GLOW: 10, WICK: 11,
    LIT_SPONGE: 12, LIT_FROST: 13, HAPPY: 14, BIRTHDAY: 15,
  };
  const LIGHT_TAGS = [16, 17, 18, 19, 20, 21];
  const CHARS_ALL = CHARS + POOLS.join("");

  for (let i = 0; i < CHARS_ALL.length; i++) CHAR_INDEX[CHARS_ALL[i]] = i;
  for (const pool of POOLS) {
    FILL.push(Array.from({ length: 12 }, (_, i) => CHAR_INDEX[pool[i % pool.length]]));
  }

  const rng = (seed) => {
    let state = seed >>> 0;
    return () => {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  };
  const randomNormal = (random) => {
    const u = Math.max(random(), 1e-12);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * random());
  };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const x = clamp(value, 0, 1);
    return x * x * (3 - 2 * x);
  };
  const dot = (ax, ay, az, bx, by, bz) => ax * bx + ay * by + az * bz;
  const frosting = (x, z) => {
    const radius = Math.hypot(x, z);
    const angle = Math.atan2(-z, x);
    const edge = 0.15 * Math.exp(-(((radius - 1.3) / 0.26) ** 2))
      * (0.55 + 0.45 * Math.sin(angle * 22 - radius * 14));
    const distance = Math.hypot(x - CANDLE[0], z - CANDLE[2]);
    const swirl = 0.2 * Math.exp(-((distance / 0.34) ** 2))
      * (0.6 + 0.4 * Math.sin(Math.atan2(z, x - CANDLE[0]) * 3 + distance * 30));
    return TOP + 0.04 + edge + swirl;
  };

  const pointLists = {
    x: [], y: [], z: [], nx: [], ny: [], nz: [], type: [], part: [],
  };
  const addPoint = (x, y, z, nx, ny, nz, type, part) => {
    pointLists.x.push(x);
    pointLists.y.push(y);
    pointLists.z.push(z);
    pointLists.nx.push(nx);
    pointLists.ny.push(ny);
    pointLists.nz.push(nz);
    pointLists.type.push(type);
    pointLists.part.push(part);
  };
  const ring = (angle) => [Math.cos(angle), 0, -Math.sin(angle)];

  function buildCake() {
    const random = rng(7);

    for (const [angle, side] of [[ANGLE_MIN, 1], [ANGLE_MAX, -1]]) {
      for (let i = 0; i < 9000; i++) {
        const radius = random() * (RADIUS + FROST_THICKNESS);
        const y = random() * TOP;
        const crust = y < 0.05 || (y > 0.37 && y < 0.42) || (y > 0.56 && y < 0.6) || (y > 0.9 && y < 0.95);
        const cream = y > 0.42 && y < 0.56;
        const frost = y >= 0.950222 || radius > RADIUS;
        const type = frost ? TYPE.FROST : cream ? TYPE.CREAM : crust ? TYPE.CRUST : TYPE.SPONGE;
        const part = frost ? 3 : cream ? 2 : 1;
        addPoint(
          radius * Math.cos(angle), y, -radius * Math.sin(angle),
          side * Math.sin(angle), 0, side * Math.cos(angle), type, part,
        );
      }
    }

    for (let i = 0; i < 9000; i++) {
      const angle = ANGLE_MIN + random() * (ANGLE_MAX - ANGLE_MIN);
      const y = random() * (TOP + 0.040222);
      const radius = RADIUS + FROST_THICKNESS + 0.025 * Math.sin(angle * 40 + y * 9);
      addPoint(radius * Math.cos(angle), y, -radius * Math.sin(angle),
        Math.cos(angle), 0, -Math.sin(angle), TYPE.FROST, 3);
    }

    for (let i = 0; i < 12000; i++) {
      const radius = (RADIUS + FROST_THICKNESS) * Math.sqrt(random());
      const angle = ANGLE_MIN + random() * (ANGLE_MAX - ANGLE_MIN);
      const x = radius * Math.cos(angle);
      const z = -radius * Math.sin(angle);
      const y = frosting(x, z);
      const dx = (frosting(x + 0.01, z) - y) / 0.01;
      const dz = (frosting(x, z + 0.01) - y) / 0.01;
      const length = Math.hypot(dx, 1, dz);
      addPoint(x, y, z, -dx / length, 1 / length, -dz / length, TYPE.FROST, 3);
    }

    const candleBase = frosting(CANDLE[0], CANDLE[2]) - 0.05;
    for (let i = 0; i < 2500; i++) {
      const angle = random() * TAU;
      const y = random() * 0.620222;
      const nx = Math.cos(angle);
      const nz = Math.sin(angle);
      const type = Math.sin(angle + y * 16) > 0.45 ? TYPE.RED_HI : TYPE.RED;
      addPoint(CANDLE[0] + 0.075 * nx, candleBase + y, CANDLE[2] + 0.075 * nz,
        nx, 0, nz, type, 4);
    }
    for (let i = 0; i < 30; i++) {
      const y = 0.07 * i / 29;
      addPoint(CANDLE[0], candleBase + 0.62 + y, CANDLE[2], 0, 0, 1, TYPE.WICK, 4);
    }

    const plateRadius = 1.3;
    for (let i = 0; i < 9000; i++) {
      const angle = random() * TAU;
      const u = Math.sqrt(random());
      const rim = plateRadius + 0.06 * Math.sin(angle * 12);
      const radius = u * rim;
      addPoint(1 + radius * Math.cos(angle), -0.02 + 0.06 * u ** 4, radius * Math.sin(angle),
        0, 1, 0, u > 0.93 ? TYPE.GOLD : TYPE.PLATE, 0);
    }
    for (let i = 0; i < 3000; i++) {
      const angle = random() * TAU;
      const y = -0.1 + random() * 0.14;
      const rim = plateRadius + 0.06 * Math.sin(angle * 12);
      addPoint(1 + rim * Math.cos(angle), y, rim * Math.sin(angle),
        Math.cos(angle), 0, Math.sin(angle), TYPE.GOLD, 0);
    }

    for (let i = 0; i < 110; i++) {
      let x;
      let y;
      let z;
      if (i < 90) {
        const radius = 0.25 + random() * (RADIUS - 0.25);
        const angle = ANGLE_MIN + 0.05 + random() * (ANGLE_MAX - ANGLE_MIN - 0.1);
        x = radius * Math.cos(angle);
        z = -radius * Math.sin(angle);
        if (Math.hypot(x - CANDLE[0], z - CANDLE[2]) < 0.12) continue;
        y = frosting(x, z) + 0.02;
      } else {
        const angle = 1.2 + random() * 3.4;
        const radius = 0.95 + random() * 0.25;
        x = 1 + radius * Math.cos(angle);
        y = 0;
        z = radius * Math.sin(angle);
      }
      let dx = randomNormal(random);
      let dy = randomNormal(random) * 0.3;
      let dz = randomNormal(random);
      const length = Math.hypot(dx, dy, dz) || 1;
      dx /= length;
      dy /= length;
      dz /= length;
      const color = LIGHT_TAGS[Math.floor(random() * LIGHT_TAGS.length)];
      for (let j = 0; j < 10; j++) {
        const offset = -0.06 + 0.12 * j / 9;
        addPoint(x + offset * dx, y + offset * dy, z + offset * dz, 0, 1, 0, color, 5);
      }
    }

    const count = pointLists.x.length;
    const randomGrain = rng(5);
    const randomFlight = random;
    const data = {};
    for (const key of ["x", "y", "z", "nx", "ny", "nz", "type", "part"]) {
      data[key] = Float32Array.from(pointLists[key]);
    }
    data.order = new Float32Array(count);
    data.flyX = new Float32Array(count);
    data.flyY = new Float32Array(count);
    data.flyZ = new Float32Array(count);
    data.grain = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const y = data.y[i];
      data.order[i] = (y + 0.12) / 2.3 + randomFlight() * 0.1;
      if (randomFlight() < 1 / 30) {
        data.flyX[i] = randomNormal(randomFlight) * 2.2;
        data.flyY[i] = randomNormal(randomFlight) * 2.2;
        data.flyZ[i] = randomNormal(randomFlight) * 2.2;
      }
      data.grain[i] = data.type[i] === TYPE.SPONGE || data.type[i] === TYPE.CRUST
        ? 0.6 + randomGrain() * 0.4
        : 1;
    }
    data.count = count;
    return data;
  }

  const points = buildCake();
  const flameRandom = rng(3);
  const flameU = new Float32Array(900);
  const flameV = new Float32Array(900);
  for (let i = 0; i < flameU.length; i++) {
    flameU[i] = flameRandom() * 2 - 1;
    flameV[i] = flameRandom();
  }

  const eye = [1, 2.6, 7];
  const target = [1, 1.45, 0];
  const forwardLength = Math.hypot(target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]);
  const fwd = [(target[0] - eye[0]) / forwardLength, (target[1] - eye[1]) / forwardLength,
    (target[2] - eye[2]) / forwardLength];
  const rightLength = Math.hypot(fwd[2], fwd[0]);
  const right = [-fwd[2] / rightLength, 0, fwd[0] / rightLength];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const view = [-fwd[0], -fwd[1], -fwd[2]];
  const keyLength = Math.hypot(-0.5, 0.8, 0.6);
  const key = [-0.5 / keyLength, 0.8 / keyLength, 0.6 / keyLength];
  const rim = [0.8, 0.3, -0.5];
  const halfKey = [
    key[0] + view[0], key[1] + view[1], key[2] + view[2],
  ];
  const halfKeyLength = Math.hypot(...halfKey);
  for (let i = 0; i < 3; i++) halfKey[i] /= halfKeyLength;
  const halfRim = [rim[0] + view[0], rim[1] + view[1], rim[2] + view[2]];
  const halfRimLength = Math.hypot(...halfRim);
  for (let i = 0; i < 3; i++) halfRim[i] /= halfRimLength;

  const cells = COLS * ROWS;
  const part = new Int8Array(cells);
  const depth = new Float32Array(cells);
  const lum = new Float32Array(cells);
  const tag = new Uint8Array(cells);
  const chars = new Uint8Array(cells);
  const body = new Uint8Array(cells);
  const outline = new Uint8Array(cells);
  const gx = new Int8Array(cells);
  const gy = new Int8Array(cells);
  const cellHash = new Uint16Array(cells);
  const crumbChars = Array.from("o0ae.:o0", (char) => CHAR_INDEX[char]);
  const waveChars = [CHAR_INDEX["^"], CHAR_INDEX["~"]];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      cellHash[row * COLS + col] = (row * 7919 + col * 104729) % 9973;
    }
  }

  const shapeCanvas = document.createElement("canvas");
  shapeCanvas.width = WIDTH;
  shapeCanvas.height = HEIGHT;
  const shape = shapeCanvas.getContext("2d", { alpha: false });
  const trailCanvas = document.createElement("canvas");
  trailCanvas.width = WIDTH;
  trailCanvas.height = HEIGHT;
  const trail = trailCanvas.getContext("2d", { alpha: false });
  const quarterGlowCanvas = document.createElement("canvas");
  quarterGlowCanvas.width = WIDTH / 4;
  quarterGlowCanvas.height = HEIGHT / 4;
  const quarterGlow = quarterGlowCanvas.getContext("2d", { alpha: false });
  const eighthGlowCanvas = document.createElement("canvas");
  eighthGlowCanvas.width = WIDTH / 8;
  eighthGlowCanvas.height = HEIGHT / 8;
  const eighthGlow = eighthGlowCanvas.getContext("2d", { alpha: false });
  const textCanvas = document.createElement("canvas");
  textCanvas.width = COLS * 3;
  textCanvas.height = ROWS * 3;
  const textContext = textCanvas.getContext("2d", { willReadFrequently: true });
  const textCache = new Map();
  let paused = false;
  let time = 0;
  let lastFrameTime = 0;
  let animationId = 0;

  function transformPoint(x, y, z, cosine, sine) {
    const localX = x - CENTER[0];
    const localZ = z - CENTER[2];
    return [
      cosine * localX + sine * localZ + CENTER[0],
      y,
      -sine * localX + cosine * localZ + CENTER[2],
    ];
  }

  function projectAndSet(x, y, z, nx, ny, nz, shade, colorTag, bodyPart) {
    const relX = x - eye[0];
    const relY = y - eye[1];
    const relZ = z - eye[2];
    const camX = dot(relX, relY, relZ, right[0], right[1], right[2]);
    const camY = dot(relX, relY, relZ, up[0], up[1], up[2]);
    const camZ = dot(relX, relY, relZ, fwd[0], fwd[1], fwd[2]);
    if (camZ <= 0.2) return;
    const col = Math.trunc((0.5 + camX / camZ * 2.9 * 0.5) * COLS);
    const row = Math.trunc((0.5 - camY / camZ * 2.9 * 0.5 * ASPECT) * ROWS);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return;
    const index = row * COLS + col;
    if (camZ < depth[index]) {
      depth[index] = camZ;
      part[index] = bodyPart;
      lum[index] = shade;
      tag[index] = colorTag;
    }
  }

  function textCoverage(text, scale, rowFraction) {
    const roundedScale = Math.round(scale * 100) / 100;
    textContext.setTransform(1, 0, 0, 1, 0, 0);
    textContext.font = `900 ${Math.max(1, Math.floor(136 * roundedScale))}px ${HEADLINE_FONT}`;
    const desiredFontSize = Math.max(1, Math.floor(136 * roundedScale));
    const measuredWidth = textContext.measureText(text).width;
    const fontSize = Math.max(1, Math.floor(desiredFontSize * Math.min(1, MAX_HEADLINE_WIDTH / measuredWidth)));
    const key = `${text}:${fontSize}:${rowFraction}`;
    if (textCache.has(key)) return textCache.get(key);
    textContext.clearRect(0, 0, textCanvas.width, textCanvas.height);
    textContext.setTransform(1 / 3, 0, 0, 3 / 14, 0, 0);
    textContext.textAlign = "center";
    textContext.textBaseline = "middle";
    textContext.fillStyle = "#fff";
    textContext.font = `900 ${fontSize}px ${HEADLINE_FONT}`;
    textContext.fillText(text, COLS * CELL_WIDTH / 2, ROWS * rowFraction * CELL_HEIGHT);
    const pixels = textContext.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
    const coverage = new Float32Array(cells);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        let alpha = 0;
        for (let dy = 0; dy < 3; dy++) {
          for (let dx = 0; dx < 3; dx++) {
            alpha += pixels[((row * 3 + dy) * textCanvas.width + col * 3 + dx) * 4 + 3];
          }
        }
        coverage[row * COLS + col] = alpha / (9 * 255);
      }
    }
    textCache.set(key, coverage);
    return coverage;
  }

  function outlineCharacter(x, y) {
    const ax = Math.abs(x);
    const ay = Math.abs(y);
    if (ax + ay === 0) return CHAR_INDEX["+"];
    if (ax > 2 * ay) return CHAR_INDEX["|"];
    if (ay > 2 * ax) return y > 0 ? CHAR_INDEX["_"] : CHAR_INDEX["-"];
    return x * y > 0 ? CHAR_INDEX["/"] : CHAR_INDEX["\\"];
  }

  function addRays(centerY, centerX, reach, glintTag, diagonal = 0.7) {
    for (let distance = 1; distance <= reach; distance++) {
      const fade = 1 - distance / (reach + 1);
      for (const [dy, dx, char] of [
        [0, 1, "-"], [0, -1, "-"], [1, 0, "|"], [-1, 0, "|"],
      ]) {
        const y = centerY + dy * distance;
        const x = centerX + dx * distance * 2;
        if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
          const index = y * COLS + x;
          if (lum[index] < fade) {
            chars[index] = CHAR_INDEX[char];
            lum[index] = fade;
            tag[index] = glintTag;
          }
        }
      }
      if (distance <= Math.floor(reach / 2)) {
        for (const [dy, dx, char] of [
          [1, 1, "\\"], [-1, -1, "\\"], [1, -1, "/"], [-1, 1, "/"],
        ]) {
          const y = centerY + dy * distance;
          const x = centerX + dx * distance;
          if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
            const index = y * COLS + x;
            if (lum[index] < fade * diagonal) {
              chars[index] = CHAR_INDEX[char];
              lum[index] = fade * diagonal;
              tag[index] = glintTag;
            }
          }
        }
      }
    }
    const center = centerY * COLS + centerX;
    chars[center] = CHAR_INDEX["*"];
    lum[center] = 1;
  }

  function renderFrame(t) {
    part.fill(-1);
    depth.fill(99);
    lum.fill(0);
    tag.fill(0);
    chars.fill(0);
    body.fill(0);
    outline.fill(0);
    gx.fill(0);
    gy.fill(0);

    const turn = 0.95 + 0.08 * Math.sin(t * 0.5);
    const cosine = Math.cos(turn);
    const sine = Math.sin(turn);
    const head = (t - 0.2) / (BUILD - 0.2) * 1.25;
    const on = smooth((t - 4.4) / 0.8);
    const flicker = 0.82 + 0.1 * Math.sin(t * 13) + 0.06 * Math.sin(t * 29 + 1)
      + 0.04 * Math.sin(t * 47 + 2);
    const candleBase = frosting(CANDLE[0], CANDLE[2]) - 0.05;
    const wickTop = candleBase + 0.69;
    const rotatedTip = transformPoint(CANDLE[0], wickTop, CANDLE[2], cosine, sine);
    const lightX = rotatedTip[0] + 0.03 * Math.sin(t * 2.3);
    const lightY = rotatedTip[1] + 0.18;
    const lightZ = rotatedTip[2] + 0.05;

    for (let i = 0; i < points.count; i++) {
      const reveal = smooth((head - points.order[i]) / 0.12);
      if (reveal <= 0.01) continue;
      let x = points.x[i];
      let y = points.y[i];
      let z = points.z[i];
      const localX = x - CENTER[0];
      const localZ = z - CENTER[2];
      x = cosine * localX + sine * localZ + CENTER[0] + (1 - reveal) * points.flyX[i];
      y += (1 - reveal) * points.flyY[i];
      z = -sine * localX + cosine * localZ + CENTER[2] + (1 - reveal) * points.flyZ[i];
      const relX = x - eye[0];
      const relY = y - eye[1];
      const relZ = z - eye[2];
      const camX = relX * right[0] + relY * right[1] + relZ * right[2];
      const camY = relX * up[0] + relY * up[1] + relZ * up[2];
      const camZ = relX * fwd[0] + relY * fwd[1] + relZ * fwd[2];
      if (camZ <= 0.2) continue;
      const col = Math.trunc((0.5 + camX / camZ * 2.9 * 0.5) * COLS);
      const row = Math.trunc((0.5 - camY / camZ * 2.9 * 0.5 * ASPECT) * ROWS);
      if (col < 0 || col >= COLS || row < 0 || row >= ROWS) continue;
      const cell = row * COLS + col;
      if (camZ >= depth[cell]) continue;

      const nx = cosine * points.nx[i] + sine * points.nz[i];
      const ny = points.ny[i];
      const nz = -sine * points.nx[i] + cosine * points.nz[i];
      const diffuse = Math.max(0, dot(nx, ny, nz, key[0], key[1], key[2]));
      const specular = Math.max(0, dot(nx, ny, nz, halfKey[0], halfKey[1], halfKey[2])) ** 24
        + 0.7 * Math.max(0, dot(nx, ny, nz, halfRim[0], halfRim[1], halfRim[2])) ** 18;
      const dx = lightX - x;
      const dy = lightY - y;
      const dz = lightZ - z;
      const distance = Math.hypot(dx, dy, dz);
      const glow = on * flicker * (0.3 + 0.7 * Math.max(0, (nx * dx + ny * dy + nz * dz) / distance))
        * Math.exp(-((distance / 1.6) ** 2)) * 1.3;
      const pointType = points.type[i];
      const colorTag = glow > 0.3
        ? pointType === TYPE.SPONGE || pointType === TYPE.CRUST
          ? TYPE.LIT_SPONGE
          : pointType === TYPE.FROST ? TYPE.LIT_FROST : pointType
        : pointType;
      const shade = (0.3 + 0.45 * diffuse + 0.12 * specular + 0.45 * glow)
        * reveal * points.grain[i] * (points.part[i] === 0 ? 0.6 : 1);
      depth[cell] = camZ;
      part[cell] = points.part[i];
      lum[cell] = shade;
      tag[cell] = colorTag;
    }

    const grow = smooth((t - 4.3) / 0.7);
    if (grow > 0) {
      const lean = 0.05 * Math.sin(t * 2.3) + 0.02 * Math.sin(t * 7);
      const height = 0.6 * flicker * grow;
      for (let i = 0; i < flameU.length; i++) {
        const u = flameU[i];
        const v = flameV[i];
        const width = 0.15 * Math.sin(Math.PI * v ** 0.75) * (1 - 0.35 * v);
        const x = rotatedTip[0] + u * width * grow + lean * v ** 2;
        const y = rotatedTip[1] + (v - 0.12) * height;
        const z = rotatedTip[2] + 0.05;
        const core = Math.abs(u) < 0.5 && v < 0.62;
        projectAndSet(x, y, z, 0, 1, 0, (core ? 1 : 0.82) * (0.6 + 0.4 * grow),
          core ? TYPE.CORE : TYPE.FLAME, 6);
      }
    }

    let bodyCount = 0;
    for (let index = 0; index < cells; index++) {
      if (part[index] >= 0) {
        body[index] = 1;
        bodyCount++;
      }
    }

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const index = row * COLS + col;
        if (!body[index]) continue;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const y = row + dy;
            const x = col + dx;
            const neighbor = y >= 0 && y < ROWS && x >= 0 && x < COLS ? y * COLS + x : -1;
            const outside = neighbor < 0 || part[neighbor] < 0
              || (part[neighbor] !== part[index] && depth[neighbor] > depth[index] + 0.035);
            if (outside) {
              gx[index] += dx;
              gy[index] += dy;
              if (dx === 0 || dy === 0) outline[index] = 1;
            }
          }
        }
      }
    }

    const textureExcluded = new Set([
      CHAR_INDEX["/"], CHAR_INDEX["|"], CHAR_INDEX["\\"], CHAR_INDEX["-"],
      CHAR_INDEX["_"], CHAR_INDEX["+"],
    ]);
    const textureTime = Math.floor(t * 2);
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const index = row * COLS + col;
        const hash = cellHash[index];
        const level = clamp(Math.trunc(lum[index] * 3.2), 0, 3);
        const fillIndex = (hash + Math.trunc(t * 4 + hash % 11)) % 12;
        const edge = outline[index] !== 0;
        chars[index] = body[index] && edge
          ? outlineCharacter(gx[index], gy[index])
          : body[index] ? FILL[level][fillIndex] : 0;
        if (body[index]) {
          if (edge) lum[index] = Math.max(0.5, lum[index]);
          else lum[index] = clamp(lum[index], 0, 1);
        }
        const inner = body[index] && !textureExcluded.has(chars[index]);
        if (inner) {
          const pointType = tag[index];
          if (pointType === TYPE.SPONGE || pointType === TYPE.LIT_SPONGE) {
            chars[index] = crumbChars[(hash + (hash % 3 === 0 ? textureTime : 0)) % 8];
          } else if (pointType === TYPE.CRUST) {
            chars[index] = CHAR_INDEX["="];
          } else if (pointType === TYPE.CREAM) {
            chars[index] = CHAR_INDEX["~"];
          } else if (pointType === TYPE.FROST || pointType === TYPE.LIT_FROST) {
            chars[index] = waveChars[hash % 5 === 0 ? 0 : 1];
          } else if (pointType === TYPE.PLATE) {
            chars[index] = hash % 4 === 0 ? CHAR_INDEX[":"] : CHAR_INDEX["."];
          } else if (pointType === TYPE.GOLD) {
            chars[index] = CHAR_INDEX["="];
          }
        }
        if (inner && tag[index] === TYPE.CREAM) lum[index] = Math.max(lum[index], 0.85);
        if (body[index] && tag[index] === TYPE.PLATE) lum[index] *= 0.8;
      }
    }

    const candleOn = smooth((t - 4.4) / 0.8);
    const relLightX = lightX - eye[0];
    const relLightY = lightY - eye[1];
    const relLightZ = lightZ - eye[2];
    const lightCamX = dot(relLightX, relLightY, relLightZ, right[0], right[1], right[2]);
    const lightCamY = dot(relLightX, relLightY, relLightZ, up[0], up[1], up[2]);
    const lightCamZ = dot(relLightX, relLightY, relLightZ, fwd[0], fwd[1], fwd[2]);
    const haloY = Math.trunc((0.5 - lightCamY / lightCamZ * 2.9 * 0.5 * ASPECT) * ROWS);
    const haloX = Math.trunc((0.5 + lightCamX / lightCamZ * 2.9 * 0.5) * COLS);

    if (candleOn > 0) {
      const radius = (6 + 1.5 * flicker) * candleOn;
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const index = row * COLS + col;
          const falloff = 1 - Math.hypot(row - haloY, (col - haloX) * 9 / 14) / radius;
          const hash = cellHash[index];
          if (chars[index] === 0 && falloff > 0 && (hash + Math.floor(t * 9)) % 3 !== 0) {
            chars[index] = falloff < 0.4 ? CHAR_INDEX["."] : falloff < 0.7 ? CHAR_INDEX[":"] : CHAR_INDEX["+"];
            lum[index] = 0.6 * falloff * candleOn * flicker;
            tag[index] = TYPE.GLOW;
          }
        }
      }
    }

    let confettiCount = 0;
    const confettiRandom = rng(11);
    for (let i = 0; i < 110; i++) {
      const startX = confettiRandom() * COLS;
      const speed = 4 + confettiRandom() * 5;
      const delay = confettiRandom() * 5;
      const amplitude = 1 + confettiRandom() * 3;
      const waveSpeed = 1 + confettiRandom() * 1.5;
      const phase = confettiRandom() * TAU;
      const color = LIGHT_TAGS[Math.floor(confettiRandom() * LIGHT_TAGS.length)];
      const age = t - 6.2 - delay;
      if (age < 0) continue;
      const y = Math.trunc(age * speed % (ROWS + 4)) - 2;
      const x = Math.trunc(startX + amplitude * Math.sin(waveSpeed * t + phase));
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
        const index = y * COLS + x;
        if (chars[index] === 0 || tag[index] === TYPE.GLOW) {
          const spin = i % 7 ? "-/|\\"[Math.trunc(t * waveSpeed * 3 + phase) % 4] : "o";
          chars[index] = CHAR_INDEX[spin];
          lum[index] = 0.85;
          tag[index] = color;
          confettiCount++;
        }
      }
    }

    for (const [text, start, rowFraction, textTag] of [
      ["HAPPY", 8.0, 0.09, TYPE.HAPPY],
      ["BIRTHDAY", 8.55, 0.21, TYPE.BIRTHDAY],
    ]) {
      const progress = clamp((t - start) / 0.5, 0, 1);
      if (progress <= 0) continue;
      const scale = 1.55 - 0.55 * (1 + 2.70158 * (progress - 1) ** 3 + 1.70158 * (progress - 1) ** 2);
      const coverage = textCoverage(text, scale, rowFraction);
      const threshold = smooth(progress * 1.6);
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const index = row * COLS + col;
          const cov = coverage[index];
          const hash = cellHash[index];
          if (cov <= 0.45 || hash % 997 / 997 >= threshold) continue;
          const gradientX = -(coverage[row * COLS + ((col + 1) % COLS)] - coverage[row * COLS + ((col + COLS - 1) % COLS)]);
          const upRow = Math.max(0, row - 1);
          const downRow = Math.min(ROWS - 1, row + 1);
          const gradientY = -(coverage[downRow * COLS + col] - coverage[upRow * COLS + col]);
          const boundary = (row > 0 && coverage[(row - 1) * COLS + col] < 0.45)
            || (row + 1 < ROWS && coverage[(row + 1) * COLS + col] < 0.45)
            || (col > 0 && coverage[row * COLS + col - 1] < 0.45)
            || (col + 1 < COLS && coverage[row * COLS + col + 1] < 0.45);
          const fillIndex = (hash + Math.trunc(t * 4) + hash % 11) % 12;
          chars[index] = boundary
            ? outlineCharacter(gradientX * 10, gradientY * 10)
            : FILL[3][fillIndex];
          const shine = 0.8 + 0.2 * Math.sin(t * 3 - col * 0.12);
          lum[index] = clamp(shine * (1 + 0.5 * (1 - progress)), 0, 1);
          tag[index] = textTag;
        }
      }
    }

    if (t > 9.6) {
      const happyCells = [];
      for (let i = 0; i < cells; i++) if (tag[i] === TYPE.HAPPY) happyCells.push(i);
      for (let n = 0; n < 2; n++) {
        const q = Math.trunc(t * 1.3 + n * 0.5);
        if (happyCells.length) {
          const index = happyCells[(q * 7919 + n * 104729) % happyCells.length];
          const row = Math.trunc(index / COLS);
          const col = index % COLS;
          const reach = Math.trunc(2 + 4 * Math.sin(((t * 1.3 + n * 0.5) % 1) * Math.PI));
          addRays(row, col, reach, TYPE.CORE);
        }
      }
    }

    drawCharacters();
    const info = {
      candle: candleOn > 0.5 ? "lit" : "off",
      flame: flicker * candleOn,
      confetti: confettiCount,
    };
    drawHud(info, bodyCount, t);
    updateTrail();
  }

  function drawCharacters() {
    shape.fillStyle = "#000";
    shape.fillRect(0, 0, WIDTH, HEIGHT);
    shape.font = '15px Consolas, Menlo, "DejaVu Sans Mono", "Courier New", monospace';
    shape.textAlign = "center";
    shape.textBaseline = "middle";
    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const index = row * COLS + col;
        if (chars[index] === 0) continue;
        const color = COLOR[clamp(tag[index], 0, COLOR.length - 1)];
        const brightness = clamp(lum[index], 0, 1);
        shape.fillStyle = `rgb(${Math.round(color[0] * brightness)},${Math.round(color[1] * brightness)},${Math.round(color[2] * brightness)})`;
        shape.fillText(CHARS_ALL[chars[index]], col * CELL_WIDTH + CELL_WIDTH / 2,
          row * CELL_HEIGHT + CELL_HEIGHT / 2);
      }
    }
  }

  function drawHud(info, count, t) {
    shape.textAlign = "left";
    shape.textBaseline = "top";
    shape.font = '17px Consolas, Menlo, "DejaVu Sans Mono", "Courier New", monospace';
    shape.fillStyle = "rgb(120,112,128)";
    shape.fillText("@jin_22ee · 2026", 64, HEIGHT - 96);
    shape.fillStyle = "rgb(110,104,120)";
    shape.fillText(`candle ${info.candle}   flame ${info.flame.toFixed(2)}   confetti ${info.confetti}`, 64, HEIGHT - 70);
    shape.fillText(`letters ${count.toLocaleString("en-US").padStart(5, "0")}`, 64, HEIGHT - 44);
    shape.textAlign = "right";
    shape.fillStyle = "rgb(255,122,182)";
    shape.fillText(`${Math.trunc(t * 2) % 2 === 0 ? "●" : " "} t ${t.toFixed(2).padStart(5, "0")}s`, WIDTH - 64, 30);
  }

  function updateTrail() {
    trail.globalCompositeOperation = "multiply";
    trail.fillStyle = "rgb(102,102,102)";
    trail.fillRect(0, 0, WIDTH, HEIGHT);
    trail.globalCompositeOperation = "lighten";
    trail.drawImage(shapeCanvas, 0, 0);

    quarterGlow.filter = "blur(1px)";
    quarterGlow.drawImage(trailCanvas, 0, 0, WIDTH / 4, HEIGHT / 4);
    quarterGlow.filter = "none";
    eighthGlow.filter = "blur(3px)";
    eighthGlow.drawImage(trailCanvas, 0, 0, WIDTH / 8, HEIGHT / 8);
    eighthGlow.filter = "none";

    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.drawImage(trailCanvas, 0, 0);
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 0.75;
    ctx.drawImage(quarterGlowCanvas, 0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 0.45;
    ctx.drawImage(eighthGlowCanvas, 0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
  }

  function reset() {
    time = 0;
    textCache.clear();
    trail.globalCompositeOperation = "source-over";
    trail.fillStyle = "#000";
    trail.fillRect(0, 0, WIDTH, HEIGHT);
    renderFrame(0);
  }

  function animate(timestamp) {
    animationId = requestAnimationFrame(animate);
    if (!lastFrameTime) lastFrameTime = timestamp;
    if (timestamp - lastFrameTime < 1000 / 30) return;
    const delta = Math.min((timestamp - lastFrameTime) / 1000, 1);
    lastFrameTime = timestamp;
    if (paused) return;
    time += delta;
    if (time > LOOP) {
      time = 0;
      textCache.clear();
      trail.globalCompositeOperation = "source-over";
      trail.fillStyle = "#000";
      trail.fillRect(0, 0, WIDTH, HEIGHT);
    }
    renderFrame(time);
  }

  window.addEventListener("keydown", (event) => {
    if (event.code === "Space" && event.target.tagName !== "BUTTON") {
      event.preventDefault();
      paused = !paused;
    } else if (event.key.toLowerCase() === "r") {
      reset();
    }
  });

  const headlineFont = '900 136px "Birthday Headline"';
  document.fonts.load(headlineFont, "HAPPY BIRTHDAY")
    .then(() => {
      if (!document.fonts.check(headlineFont, "HAPPY BIRTHDAY")) {
        throw new Error("The bundled birthday headline font is unavailable.");
      }
    })
    .catch((error) => {
      console.error("Could not load the bundled birthday headline font.", error);
    })
    .then(() => {
      reset();
      animationId = requestAnimationFrame(animate);
    });
  window.addEventListener("pagehide", () => cancelAnimationFrame(animationId), { once: true });
})();
