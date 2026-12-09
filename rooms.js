/* 화성바른초 3D 학교 탐방: 실 내부 모형 (본 사이트와 따로 만들어 두었다가 나중에 붙인다)
   쓰는 법: const room = SchoolRooms.build('gym', THREE);  scene.add(room.group);
   좌표: 실의 북서쪽 모서리가 (0,0,0), x는 동쪽, z는 남쪽, 단위는 m. 본 사이트의 방 사각형과 같은 방향이다.
   room.size {w,d,h}, room.spawn {x,z,yaw}, room.blocks [[x0,z0,x1,z1]...] (못 지나가는 곳), room.doors (본 사이트 문 자리) */
(function () {
  'use strict';
  const LOGO = (typeof LOGO_URI !== 'undefined') ? LOGO_URI : null;

  function kit(THREE) {
    const g = new THREE.Group();
    const lam = (c, o) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o || {}));
    const bas = (c, o) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o || {}));
    const mats = {};
    const M = c => mats[c] || (mats[c] = lam(c));
    /* 상자: 두 모서리 좌표로 만든다 */
    const box = (x0, y0, z0, x1, y1, z1, c, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)), mat || M(c));
      m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); g.add(m); return m;
    };
    /* 그림 판: ry 0이면 +z(남쪽)를, PI면 북쪽을, PI/2면 동쪽(+x)을, -PI/2면 서쪽을 본다 */
    const plane = (w, h, x, y, z, ry, mat) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
    };
    const tex = (w, h, draw, rx, ry) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c);
      draw(c.getContext('2d'), w, h, t);
      if (rx) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry || 1); }
      t.anisotropy = 4; return t;
    };
    /* 가구처럼 개수가 많은 상자는 하나의 덩어리로 합쳐 그린다(휴대폰에서도 가볍게) */
    const mb = { pos: [], nor: [], col: [] };
    const mbox = (x0, y0, z0, x1, y1, z1, c) => {
      const ge = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)).toNonIndexed();
      const p = ge.attributes.position.array, n = ge.attributes.normal.array, cc = new THREE.Color(c), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, cz = (z0 + z1) / 2;
      for (let i = 0; i < p.length; i += 3) { mb.pos.push(p[i] + cx, p[i + 1] + cy, p[i + 2] + cz); mb.nor.push(n[i], n[i + 1], n[i + 2]); mb.col.push(cc.r, cc.g, cc.b); }
      ge.dispose();
    };
    const mflush = () => {
      if (!mb.pos.length) return; const ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(mb.pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(mb.nor, 3)); ge.setAttribute('color', new THREE.Float32BufferAttribute(mb.col, 3));
      g.add(new THREE.Mesh(ge, new THREE.MeshLambertMaterial({ vertexColors: true }))); mb.pos = []; mb.nor = []; mb.col = [];
    };
    const flagTex = () => tex(480, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = 80, a = Math.atan2(2, 3); c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.fill(); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(-r / 2, 0, r / 2, 0, 7); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(r / 2, 0, r / 2, 0, 7); c.fill(); c.restore(); const bars = (ang, pat) => { c.save(); c.translate(cx, cy); c.rotate(ang); c.fillStyle = '#111'; pat.forEach((b, i) => { const x = r + 40 + i * 20; if (b) c.fillRect(x, -40, 13, 80); else { c.fillRect(x, -40, 13, 36); c.fillRect(x, 4, 13, 36); } }); c.restore(); }; bars(a + Math.PI, [1, 1, 1]); bars(a, [0, 0, 0]); bars(-a, [1, 0, 1]); bars(Math.PI - a, [0, 1, 0]); });
    return { g, lam, bas, M, box, plane, tex, mbox, mflush, flagTex };
  }

  /* ───────── 체육관 ───────── */
  function gym(THREE) {
    const K = kit(THREE), { g, lam, bas, M, box, plane, tex } = K;
    const W = 21, D = 34, H = 9.2, WAIN = 2.7, TOP = 7.2;
    const BEIGE = '#c9ae88', BEIGE2 = '#bfa37c', PADS = ['#f3a4c1', '#6d9a2f', '#2b56c9', '#f2a63b'];

    /* 바닥: 단풍나무 마루와 경기장 선 (1m = 50px) */
    const S = 50;
    const ft = tex(W * S, D * S, (c, w, h) => {
      c.fillStyle = '#e2c79c'; c.fillRect(0, 0, w, h);
      let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let x = 0; x < w; x += 6) for (let z = -Math.floor(R() * 60); z < h; z += 45 + Math.floor(R() * 40)) {
        const t = R(); c.fillStyle = t < 0.35 ? 'rgba(120,80,30,0.10)' : t < 0.7 ? 'rgba(255,255,255,0.13)' : 'rgba(150,100,40,0.04)'; c.fillRect(x, z, 5.4, 60);
      }
      const L = (col, lw) => { c.strokeStyle = col; c.lineWidth = lw; };
      const rect = (x0, z0, x1, z1) => c.strokeRect(x0 * S, z0 * S, (x1 - x0) * S, (z1 - z0) * S);
      const line = (x0, z0, x1, z1) => { c.beginPath(); c.moveTo(x0 * S, z0 * S); c.lineTo(x1 * S, z1 * S); c.stroke(); };
      const arc = (x, z, r, a0, a1) => { c.beginPath(); c.arc(x * S, z * S, r * S, a0, a1); c.stroke(); };
      /* 배드민턴(초록) 세 면 */
      L('#2f8a45', 4);
      [4.6, 13.95, 23.3].forEach(z0 => { rect(3.8, z0, 17.2, z0 + 6.1); line(3.8, z0 + 3.05, 17.2, z0 + 3.05); line(10.5, z0, 10.5, z0 + 6.1); line(8.52, z0, 8.52, z0 + 6.1); line(12.48, z0, 12.48, z0 + 6.1); line(3.8, z0 + 0.46, 17.2, z0 + 0.46); line(3.8, z0 + 5.64, 17.2, z0 + 5.64); });
      /* 배구(흰색) */
      L('#f4f4f0', 5); rect(6, 8, 15, 26); line(6, 17, 15, 17); line(6, 14, 15, 14); line(6, 20, 15, 20);
      /* 노란 선 */
      L('#e6c531', 4); rect(4.5, 5.5, 16.5, 28.5);
      /* 농구(파랑) */
      L('#1f55d0', 6); rect(3, 3, 18, 31); line(3, 17, 18, 17); arc(10.5, 17, 1.8, 0, 7);
      [[4.575, 1], [29.425, -1]].forEach(q => {
        const hz = q[0], s = q[1], base = s > 0 ? 3 : 31;
        rect(8.05, Math.min(base, base + s * 5.8), 12.95, Math.max(base, base + s * 5.8));
        arc(10.5, base + s * 5.8, 1.8, s > 0 ? 0 : Math.PI, s > 0 ? Math.PI : Math.PI * 2);
        const a = Math.acos((10.5 - 3.9) / 6.75); line(3.9, base, 3.9, hz + s * 6.75 * Math.sin(a)); line(17.1, base, 17.1, hz + s * 6.75 * Math.sin(a));
        if (s > 0) arc(10.5, hz, 6.75, a, Math.PI - a); else arc(10.5, hz, 6.75, Math.PI + a, Math.PI * 2 - a);
      });
    });
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);

    /* 벽: 아래(허리 높이까지)는 조금 짙은 베이지, 가운데는 흡음판, 맨 위는 옅은 회녹색 */
    const wt = tex(256, 256, (c, w, h) => { c.fillStyle = BEIGE; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,60,20,0.10)'; c.lineWidth = 1; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); } c.strokeStyle = 'rgba(90,60,20,0.18)'; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); } }, 1, 1);
    const wallMat = (len, hh) => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len / 3, hh / 3); return lam('#ffffff', { map: t }); };
    /* 네 벽: [이름, 길이, 판 만드는 함수] */
    const walls = {
      N: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, (a + b) / 2, (y0 + y1) / 2, 0, 0, mat),
      S: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, (a + b) / 2, (y0 + y1) / 2, D, Math.PI, mat),
      W: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, 0, (y0 + y1) / 2, (a + b) / 2, Math.PI / 2, mat),
      E: (a, b, y0, y1, mat) => plane(b - a, y1 - y0, W, (y0 + y1) / 2, (a + b) / 2, -Math.PI / 2, mat)
    };
    const lenOf = k => (k === 'N' || k === 'S') ? W : D;
    Object.keys(walls).forEach(k => {
      const L = lenOf(k);
      if (k === 'W') { walls.W(0, 10, 0, TOP, wallMat(10, TOP)); walls.W(25, D, 0, TOP, wallMat(9, TOP)); walls.W(10, 25, 5.2, TOP, wallMat(15, 2)); }
      else walls[k](0, L, 0, TOP, wallMat(L, TOP));
      walls[k](0, L, TOP, H, lam('#cfd8cf'));
    });
    /* 허리 높이 턱(벽이 살짝 들어간 선) */
    box(0, WAIN, 0, W, WAIN + 0.12, 0.1, BEIGE2); box(0, WAIN, D - 0.1, W, WAIN + 0.12, D, BEIGE2);
    box(W - 0.1, WAIN, 0, W, WAIN + 0.12, D, BEIGE2); box(0, WAIN, 0, 0.1, WAIN + 0.12, 10, BEIGE2); box(0, WAIN, 25, 0.1, WAIN + 0.12, D, BEIGE2);

    /* 기둥: 벽에서 튀어나온 베이지 기둥과 위쪽 받침, 회색 철골 */
    const col = (x, z, alongX) => {
      const a = alongX ? 0.4 : 0.3, b = alongX ? 0.3 : 0.4;
      box(x - a, 0, z - b, x + a, TOP - 0.6, z + b, BEIGE2); box(x - a - 0.12, TOP - 1.5, z - b - 0.12, x + a + 0.12, TOP - 0.3, z + b + 0.12, '#c6aa82');
      box(x - 0.14, TOP - 0.3, z - 0.14, x + 0.14, H, z + 0.14, '#b7bdb5');
    };
    const CZ = [5.67, 11.33, 20, 28.33];
    CZ.forEach(z => { col(W - 0.3, z, false); if (z < 10 || z > 25) col(0.3, z, false); });
    col(0.3, 9.7, false); col(0.3, 25.3, false);
    [7, 14].forEach(x => { col(x, 0.3, true); col(x, D - 0.3, true); });

    /* 벽 아래 알록달록 보호대와 나무 단. skip은 문이나 창이 있어 비워 두는 구간 */
    const blocks = [];
    const pads = (k, a, b, skip, bench) => {
      let i = (k.charCodeAt(0) + Math.floor(a)) % 4;
      for (let t = a; t < b - 0.2; t += 1.05) {
        const t1 = Math.min(b, t + 1.05); i++;
        if (skip.some(s => t1 > s[0] && t < s[1])) continue;
        const c = PADS[i % 4], y0 = bench ? 0.45 : 0.12, y1 = 1.78, d = 0.07;
        if (k === 'N') box(t, y0, 0, t1 - 0.03, y1, d, c); else if (k === 'S') box(t, y0, D - d, t1 - 0.03, y1, D, c);
        else if (k === 'W') box(0, y0, t, d, y1, t1 - 0.03, c); else box(W - d, y0, t, W, y1, t1 - 0.03, c);
      }
    };
    const bench = (k, a, b) => {
      const d = 0.55, c = '#d9bb8c';
      if (k === 'N') { box(a, 0, 0, b, 0.42, d, c); blocks.push([a, 0, b, d]); } else if (k === 'S') { box(a, 0, D - d, b, 0.42, D, c); blocks.push([a, D - d, b, D]); }
      else if (k === 'W') { box(0, 0, a, d, 0.42, b, c); blocks.push([0, a, d, b]); } else { box(W - d, 0, a, W, 0.42, b, c); blocks.push([W - d, a, W, b]); }
    };

    /* 창문 그림 */
    const winT = tex(256, 128, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#a9d0e6'); gr.addColorStop(1, '#d9ecf3'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = '#eef1f2'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.lineWidth = 6; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
    const winM = bas('#ffffff', { map: winT });
    const wins = (k, a, b, y0, y1, each) => { for (let t = a; t < b - 0.3; t += each) walls[k](t + 0.02, Math.min(b, t + each) - 0.02, y0, y1, winM).position[(k === 'N' || k === 'S') ? 'z' : 'x'] += (k === 'N' || k === 'W') ? 0.02 : -0.02; };

    /* 북쪽 벽(바깥 창 쪽): 아래 띠창, 위 높은 창, 보호대, 빨간 긴 매트, 농구대 */
    wins('N', 0.9, 20.2, 1.86, 2.62, 1.75); wins('N', 0.8, 20.2, 7.35, 8.95, 2.4);
    pads('N', 1.6, 20.6, [], true); bench('N', 1.6, 6.6); bench('N', 15.4, 20.6);
    box(7.4, 0, 0, 14.6, 0.42, 0.62, '#e2453c'); [9.2, 11, 12.8].forEach(x => box(x, 0, 0.62, x + 0.02, 0.42, 0.625, '#b9352e')); blocks.push([7.4, 0, 14.6, 0.62]);
    /* 남쪽 벽: 가운데 위 작은 창, 보호대, 농구대 */
    wins('S', 7.5, 13.5, 5.7, 6.35, 1.5); wins('S', 0.9, 6.4, 5.7, 6.35, 1.4);
    pads('S', 0.3, 20.7, [], true); bench('S', 0.3, 7.4); bench('S', 13.6, 20.7); box(7.6, 0, D - 0.62, 13.4, 0.42, D, '#e2453c'); blocks.push([7.6, D - 0.62, 13.4, D]);

    /* 농구대: 투명 백보드, 파란 보호대, 주황 림과 그물 */
    const hoop = (z, s) => {
      const bz = z + s * 1.2;
      box(10.5 - 0.06, 3.2, z, 10.5 + 0.06, 3.32, bz, '#eef1f2'); box(10.5 - 0.5, 3.9, z, 10.5 + 0.5, 3.98, z + s * 0.12, '#eef1f2');
      const bb = box(10.5 - 0.9, 2.9, bz - 0.02, 10.5 + 0.9, 3.95, bz + 0.02, null, new THREE.MeshLambertMaterial({ color: '#f4f8fa', transparent: true, opacity: 0.45 }));
      [[-0.9, 0.9, 3.91, 3.95], [-0.9, 0.9, 2.9, 2.94], [-0.9, -0.86, 2.9, 3.95], [0.86, 0.9, 2.9, 3.95], [-0.3, 0.3, 3.5, 3.53], [-0.3, -0.27, 3.08, 3.53], [0.27, 0.3, 3.08, 3.53]].forEach(q => box(10.5 + q[0], q[2], bz + s * 0.021, 10.5 + q[1], q[3], bz + s * 0.03, '#ffffff'));
      box(10.5 - 0.92, 2.82, bz - 0.04, 10.5 + 0.92, 2.92, bz + 0.04, '#1f55d0');
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.018, 8, 24), lam('#e8622c')); rim.rotation.x = Math.PI / 2; rim.position.set(10.5, 3.05, bz + s * 0.27); g.add(rim);
      const net = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.14, 0.4, 12, 3, true), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true })); net.position.set(10.5, 2.85, bz + s * 0.27); g.add(net);
    };
    hoop(0, 1); hoop(D, -1);

    /* 동쪽 벽(복도 쪽): 파란 문과 초록 문, 그 사이 기둥의 빨간 숫자 시계, 왼쪽에 유리 외짝 문 두 개, 환풍기 */
    const doorT = (c1, c2) => tex(256, 300, (c, w, h) => { c.fillStyle = c2; c.fillRect(0, 0, w, h); c.fillStyle = c1; c.fillRect(8, 8, w / 2 - 11, h - 8); c.fillRect(w / 2 + 3, 8, w / 2 - 11, h - 8); c.fillStyle = '#e9edf0'; c.fillRect(w / 2 - 22, 150, 9, 30); c.fillRect(w / 2 + 13, 150, 9, 30); });
    const edoor = (z0, z1, t, hh) => { walls.E(z0, z1, 0, hh, bas('#ffffff', { map: t })).position.x -= 0.03; box(W - 0.06, 0, z0 - 0.08, W, hh + 0.08, z0, '#c7c9c6'); box(W - 0.06, 0, z1, W, hh + 0.08, z1 + 0.08, '#c7c9c6'); box(W - 0.06, hh, z0 - 0.08, W, hh + 0.08, z1 + 0.08, '#c7c9c6'); };
    edoor(17.5, 19.5, doorT('#3f9be0', '#2f77b3'), 2.3); edoor(20.5, 22.5, doorT('#58b256', '#3d8a3f'), 2.3);
    const glassT = tex(128, 300, (c, w, h) => { c.fillStyle = '#b9c0c4'; c.fillRect(0, 0, w, h); c.fillStyle = '#8fa6ae'; c.fillRect(10, 10, w - 20, h - 14); c.fillStyle = 'rgba(235,242,240,0.75)'; c.fillRect(10, 90, w - 20, 130); c.fillStyle = '#d9dde0'; c.fillRect(w - 26, 130, 7, 60); });
    edoor(8.6, 9.6, glassT, 2.25); edoor(15.7, 16.7, glassT, 2.25);
    pads('E', 0.3, 33.7, [[8.4, 9.8], [15.5, 22.7]], false); bench('E', 23.4, 33.7); bench('E', 0.3, 8.3);
    const clk = document.createElement('canvas'); clk.width = 200; clk.height = 80; const clkT = new THREE.CanvasTexture(clk);
    const tick = () => { const d = new Date(), c = clk.getContext('2d'); c.fillStyle = '#120808'; c.fillRect(0, 0, 200, 80); c.fillStyle = '#ff3b30'; c.font = '700 58px "Courier New",monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), 100, 44); clkT.needsUpdate = true; };
    tick(); const timer = setInterval(tick, 15000);
    plane(0.85, 0.34, W - 0.72, 3.35, 20, -Math.PI / 2, bas('#ffffff', { map: clkT }));
    [18.5, 21.5].forEach(z => box(W - 0.06, 2.62, z - 0.16, W, 2.95, z + 0.16, '#3fae5a'));
    box(W - 0.05, 3.9, 6.4, W, 4.9, 7.4, '#eef0ee'); const fan = new THREE.Mesh(new THREE.CircleGeometry(0.4, 20), lam('#d7dbd8')); fan.rotation.y = -Math.PI / 2; fan.position.set(W - 0.06, 4.4, 6.9); g.add(fan);

    /* 서쪽 벽: 가운데 무대. 왼쪽(남쪽)에 환기 루버, 흰 방음문, 창고 입구. 오른쪽(북쪽)에 분홍 판, 그릴, 흰 두 짝 문 */
    const SZ0 = 10, SZ1 = 25, SY = 0.9, SD = 6;
    box(-SD, 0, SZ0, 0, SY, SZ1, '#d9bb8c'); box(-0.02, 0, SZ0, 0.02, SY, SZ1, '#c9a877');
    const st = new THREE.Mesh(new THREE.PlaneGeometry(SD, SZ1 - SZ0), lam('#c99f6b')); st.rotation.x = -Math.PI / 2; st.position.set(-SD / 2, SY + 0.005, (SZ0 + SZ1) / 2); g.add(st);
    const woodT = tex(256, 256, (c, w, h) => { c.fillStyle = '#b89468'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,40,10,0.22)'; c.lineWidth = 2; for (let x = 0; x < w; x += 42) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, 5, 1);
    plane(SZ1 - SZ0, 5.2 - SY, -SD, (5.2 + SY) / 2, (SZ0 + SZ1) / 2, Math.PI / 2, lam('#ffffff', { map: woodT }));
    plane(SD, 5.2 - SY, -SD / 2, (5.2 + SY) / 2, SZ0, 0, lam('#b08d62')); plane(SD, 5.2 - SY, -SD / 2, (5.2 + SY) / 2, SZ1, Math.PI, lam('#b08d62'));
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(SD, SZ1 - SZ0), lam('#2a2622')); sc.rotation.x = Math.PI / 2; sc.position.set(-SD / 2, 5.2, (SZ0 + SZ1) / 2); g.add(sc);
    for (let z = SZ0 + 1.2; z < SZ1 - 1; z += 1.3) box(-1.6, 4.85, z, -1.4, 5.1, z + 0.22, '#17171a');
    /* 태극기 */
    const flagT = tex(480, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = 80, a = Math.atan2(2, 3); c.save(); c.translate(cx, cy); c.rotate(a); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(0, 0, r, Math.PI, 0); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.fill(); c.fillStyle = '#cd2e3a'; c.beginPath(); c.arc(-r / 2, 0, r / 2, 0, 7); c.fill(); c.fillStyle = '#0047a0'; c.beginPath(); c.arc(r / 2, 0, r / 2, 0, 7); c.fill(); c.restore(); const bars = (ang, pat) => { c.save(); c.translate(cx, cy); c.rotate(ang); c.fillStyle = '#111'; pat.forEach((b, i) => { const x = r + 40 + i * 20; if (b) c.fillRect(x, -40, 13, 80); else { c.fillRect(x, -40, 13, 36); c.fillRect(x, 4, 13, 36); } }); c.restore(); }; bars(a + Math.PI, [1, 1, 1]); bars(a, [0, 0, 0]); bars(-a, [1, 0, 1]); bars(Math.PI - a, [0, 1, 0]); });
    plane(1.8, 1.2, -SD + 0.03, 3.9, (SZ0 + SZ1) / 2, Math.PI / 2, bas('#ffffff', { map: flagT }));
    /* 무대 위 자주색 막: 교표와 금색 학교 이름 */
    const curT = tex(1500, 110, (c, w, h, t) => { c.fillStyle = '#3a1522'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9a23a'; c.fillRect(0, h - 9, w, 9); c.fillStyle = '#e3bf55'; c.font = '700 44px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('화 성 바 른 초 등 학 교', 1010, 60); c.fillStyle = '#1c3a5a'; c.beginPath(); c.arc(750, 52, 36, 0, 7); c.fill(); c.strokeStyle = '#e8ddb0'; c.lineWidth = 3; c.stroke(); if (LOGO) { const im = new Image(); im.onload = () => { c.drawImage(im, 712, 14, 76, 76); t.needsUpdate = true; }; im.src = LOGO; } });
    plane(16, 1.15, 0.06, 5.75, (SZ0 + SZ1) / 2, Math.PI / 2, bas('#ffffff', { map: curT }));
    /* 무대 앞 양쪽 계단과 스피커 */
    [[SZ0 + 0.2, SZ0 + 1.8], [SZ1 - 1.8, SZ1 - 0.2]].forEach(q => { box(0, 0, q[0], 0.35, 0.6, q[1], '#d9bb8c'); box(0.35, 0, q[0], 0.7, 0.3, q[1], '#d9bb8c'); blocks.push([0, q[0], 0.7, q[1]]); });
    blocks.push([-SD, SZ0, 0.05, SZ1]);
    [SZ0 - 0.75, SZ1 + 0.75].forEach(z => { box(0.05, 2.6, z - 0.3, 0.5, 3.5, z + 0.3, '#1b1c1f'); box(0.5, 2.68, z - 0.24, 0.52, 3.42, z + 0.24, '#33363b'); });
    /* 무대 왼쪽(남쪽) */
    const louT = tex(256, 256, (c, w, h) => { c.fillStyle = '#e4e7e4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b9bdb9'; c.lineWidth = 3; for (let y = 10; y < h; y += 12) { c.beginPath(); c.moveTo(8, y); c.lineTo(w / 2 - 6, y); c.moveTo(w / 2 + 6, y); c.lineTo(w - 8, y); c.stroke(); } c.strokeStyle = '#f6f7f6'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); });
    walls.W(26.2, 28.8, 3.3, 5.1, bas('#ffffff', { map: louT })).position.x += 0.03; [26.7, 27.5, 28.3].forEach(z => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.3, 18), lam('#d8cfbd')); d.rotation.y = Math.PI / 2; d.position.set(0.04, 5.6, z); g.add(d); });
    const padDoorT = tex(128, 300, (c, w, h) => { c.fillStyle = '#d9d2c2'; c.fillRect(0, 0, w, h); c.fillStyle = '#f1ecdf'; c.fillRect(14, 14, w - 28, h - 24); c.fillStyle = '#cfc7b4'; for (let y = 40; y < h - 20; y += 44) for (let x = 34; x < w - 20; x += 30) { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); } c.fillStyle = '#7d8f98'; c.fillRect(w / 2 - 9, 110, 18, 60); });
    walls.W(26.9, 27.9, 0, 2.2, bas('#ffffff', { map: padDoorT })).position.x += 0.03;
    walls.W(29.6, 31.2, 0, 2.3, bas('#3b332b')).position.x += 0.03; box(0, 2.3, 29.5, 0.06, 2.4, 31.3, '#c7b89a');
    pads('W', 25.6, 33.8, [[26.7, 28.1], [29.4, 31.4]], false);
    /* 무대 오른쪽(북쪽) */
    const dblT = tex(256, 300, (c, w, h) => { c.fillStyle = '#cfc8b6'; c.fillRect(0, 0, w, h); c.fillStyle = '#efeadb'; c.fillRect(8, 8, w / 2 - 11, h - 8); c.fillRect(w / 2 + 3, 8, w / 2 - 11, h - 8); c.fillStyle = '#9aa0a3'; c.fillRect(w / 2 - 20, 150, 8, 26); c.fillRect(w / 2 + 12, 150, 8, 26); });
    walls.W(2.6, 4.6, 0, 2.3, bas('#ffffff', { map: dblT })).position.x += 0.03;
    walls.W(5.4, 6.8, 0.1, 1.5, bas('#ffffff', { map: louT })).position.x += 0.03;
    pads('W', 0.4, 9.2, [[2.4, 7.0]], false);

    /* 천장: 회색 골판과 철골 트러스, 둥근 조명 */
    const ceT = tex(128, 128, (c, w, h) => { c.fillStyle = '#b4b8b0'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(70,74,68,0.35)'; c.lineWidth = 2; for (let y = 0; y < h; y += 8) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, 8, 14);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ceT })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    CZ.concat([0.2, D - 0.2, 15.7, 24.2]).forEach(z => { box(0, H - 0.75, z - 0.11, W, H - 0.55, z + 0.11, '#c3c8c0'); box(0, H - 0.12, z - 0.09, W, H, z + 0.09, '#c3c8c0'); for (let x = 1.2; x < W; x += 2.4) box(x - 0.04, H - 0.55, z - 0.04, x + 0.04, H - 0.12, z + 0.04, '#c3c8c0'); });
    [3.5, 10.5, 17.5].forEach(x => box(x - 0.08, H - 0.4, 0, x + 0.08, H - 0.25, D, '#c3c8c0'));
    const lampM = bas('#fffdf2');
    [4, 10.5, 17].forEach(x => [3, 8.6, 14.2, 19.8, 25.4, 31].forEach(z => { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.16, 16), lampM); d.position.set(x, H - 1.0, z); g.add(d); box(x - 0.01, H - 0.9, z - 0.01, x + 0.01, H - 0.55, z + 0.01, '#8d918b'); }));

    /* 조명 */
    g.add(new THREE.AmbientLight(0xffffff, 0.78)); const sun = new THREE.DirectionalLight(0xffffff, 0.34); sun.position.set(6, 12, -4); g.add(sun);

    return {
      name: '체육관', group: g, size: { w: W, d: D, h: H }, spawn: { x: W - 2.2, z: 20, yaw: Math.PI / 2 }, blocks,
      pad: 0.3, spots: [[W - 2.2, 20, Math.PI / 2], [W / 2, D / 2, Math.PI / 2], [W / 2, D - 5, 0], [W / 2, 5, Math.PI], [4, D / 2, -Math.PI / 2]],
      doors: [{ x: W, z: 18.5, n: '파란 문' }, { x: W, z: 21.5, n: '초록 문' }],
      site: { f: 1, x: 17, z: 0 }, dispose: () => clearInterval(timer)
    };
  }

  /* ───────── 일반 교실 (모든 반, 돌봄교실, 방과후실에 함께 쓴다) ─────────
     북쪽(z=0)이 복도, 남쪽(z=D)이 창, 서쪽(x=0)이 칠판 있는 앞, 동쪽(x=W)이 사물함 있는 뒤 */
  function classroom(THREE) {
    const K = kit(THREE), { g, lam, bas, box, plane, tex, mbox, mflush, flagTex } = K;
    const W = 9, D = 7.5, H = 2.9, blocks = [];
    const CREAM = '#f4f1e6', WOOD = '#c59a63', WOOD2 = '#b0834d';
    /* 바닥 마루, 천장 타일, 벽 */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#c99a62'; c.fillRect(0, 0, w, h); let sd = 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let y = 0; y < h; y += 32) { const off = Math.floor(R() * 128); for (let x = -off; x < w; x += 128) { const t = R(); c.fillStyle = t < 0.4 ? 'rgba(90,50,10,0.10)' : t < 0.75 ? 'rgba(255,235,200,0.14)' : 'rgba(0,0,0,0)'; c.fillRect(x, y, 127, 31); } c.fillStyle = 'rgba(80,45,10,0.25)'; c.fillRect(0, y + 31, w, 1); } }, 4.5, 3.75);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f1efe6'; c.fillRect(0, 0, w, h); let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(120,112,90,0.45)'; for (let i = 0; i < 120; i++) c.fillRect(R() * w, R() * h, 2, 1.5); c.strokeStyle = 'rgba(150,145,130,0.5)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, 15, 12.5);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const wm = lam(CREAM);
    plane(W, H, W / 2, H / 2, 0, 0, wm); plane(W, H, W / 2, H / 2, D, Math.PI, wm); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wm); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wm);
    [[0, 0, W, 0.02], [0, D - 0.02, W, D], [0, 0, 0.02, D], [W - 0.02, 0, W, D]].forEach(q => mbox(q[0], 0, q[1], q[2], 0.1, q[3], '#a9763f'));

    /* 복도 쪽 벽: 앞문(넓은 두 짝), 창과 선반, 뒷문이 한 나무틀로 붙어 있다 (1m = 200px) */
    const U0 = 0.9, UF = 3.0, UM = 2.4, UB = 1.8, UT = 2.7, S = 200;
    const dt = tex((UF + UM + UB) * S, UT * S, (c, w, h) => {
      c.fillStyle = WOOD2; c.fillRect(0, 0, w, h);
      const door = (x0, ww, handleRight) => {
        const lw = ww / 2;
        c.fillStyle = '#dfe9ea'; c.fillRect(x0 + 14, 14, lw - 20, 76); c.fillRect(x0 + lw + 6, 14, lw - 20, 76);
        [x0 + 10, x0 + lw + 4].forEach(lx => { c.fillStyle = WOOD; c.fillRect(lx, 104, lw - 14, h - 104); c.strokeStyle = 'rgba(90,55,20,0.45)'; c.lineWidth = 3; for (let i = 0; i < 5; i++) c.strokeRect(lx + 10, 116 + i * 84, lw - 34, 74); c.fillStyle = '#e6efee'; c.fillRect(lx + 26, 224, lw - 66, 26); });
        c.fillStyle = '#f2b21e'; c.fillRect(handleRight ? x0 + ww - 34 : x0 + 22, 300, 10, 70);
      };
      door(0, UF * S, false); door((UF + UM) * S, UB * S, true);
      const mx = UF * S, mw = UM * S; c.fillStyle = '#e3eef0'; c.fillRect(mx + 16, 14, mw / 2 - 22, 300); c.fillRect(mx + mw / 2 + 6, 14, mw / 2 - 22, 300);
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(mx + 16, 210, mw - 32, 104); c.fillStyle = WOOD2; c.fillRect(mx + mw / 2 - 6, 14, 12, 300); c.fillRect(mx + 16, 96, mw - 32, 8);
      c.fillStyle = '#9a6f3f'; c.fillRect(mx + 12, 326, mw - 24, h - 326);
    });
    plane(UF + UM + UB, UT, U0 + (UF + UM + UB) / 2, UT / 2, 0.03, 0, bas('#ffffff', { map: dt }));
    /* 창 아래 안쪽 선반 */
    const mx0 = U0 + UF, mx1 = mx0 + UM; mbox(mx0 + 0.05, 0, 0.03, mx1 - 0.05, 0.04, 0.4, WOOD); [0.42, 0.8, 1.16].forEach(y => mbox(mx0 + 0.05, y, 0.03, mx1 - 0.05, y + 0.03, 0.4, WOOD)); [mx0 + 0.05, (mx0 + mx1) / 2 - 0.015, mx1 - 0.08].forEach(x => mbox(x, 0, 0.03, x + 0.03, 1.19, 0.4, WOOD));
    [['#e0584a', 0.2, 0.46], ['#3f8fd0', 0.75, 0.46], ['#f2c12e', 1.4, 0.84], ['#58b256', 0.35, 0.84], ['#f4f4f0', 1.7, 0.46]].forEach(q => mbox(mx0 + q[1], q[2], 0.1, mx0 + q[1] + 0.36, q[2] + 0.12, 0.34, q[0]));
    blocks.push([mx0, 0, mx1, 0.42]);

    /* 앞쪽 벽: 화이트보드(양옆 초록 칠판), 위 태극기 액자, 복도 쪽 민트 게시판 */
    const bt = tex(880, 260, (c, w, h) => {
      c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2f6b52'; c.fillRect(8, 8, w - 16, h - 22); c.fillStyle = '#fbfbf8'; c.fillRect(84, 8, w - 168, h - 22); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(w / 2 - 1, 8, 2, h - 22);
      [['#f2c12e', '배려'], ['#5aa0ee', '사랑'], ['#3fbf6a', '격려']].forEach((q, i) => { const x = w / 2 - 44 + i * 44; c.fillStyle = q[0]; c.beginPath(); c.arc(x, 34, 20, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q[1], x, 35); });
      c.fillStyle = '#1f2a37'; [[104, 76, 44], [104, 108, 62], [112, 146, 40], [112, 180, 40], [112, 214, 40]].forEach(q => c.fillRect(q[0], q[1], q[2], 16)); c.fillStyle = '#e9ecec'; c.fillRect(8, h - 14, w - 16, 8);
    });
    plane(4.4, 1.3, 0.03, 1.5, 3.95, Math.PI / 2, bas('#ffffff', { map: bt }));
    plane(0.62, 0.42, 0.035, 2.42, 3.95, Math.PI / 2, bas('#ffffff', { map: flagTex() })); mbox(0, 2.19, 3.6, 0.03, 2.65, 4.3, '#9a6a45');
    const nt = tex(360, 320, (c, w, h) => {
      c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8dcc0'; c.fillRect(8, 8, w - 16, h - 16);
      ['#f7e7c6', '#f3c9d0', '#cfe3f2', '#f7e7c6', '#d9ecc8', '#f3c9d0', '#cfe3f2'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.moveTo(24 + i * 46, 18); c.lineTo(62 + i * 46, 18); c.lineTo(43 + i * 46, 50); c.fill(); });
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { if (r === 1 && i === 1) { c.fillStyle = '#e9b98a'; c.beginPath(); c.arc(140, 190, 30, 0, 7); c.fill(); c.beginPath(); c.arc(118, 164, 11, 0, 7); c.arc(162, 164, 11, 0, 7); c.fill(); continue; } c.fillStyle = '#f6e3bd'; c.beginPath(); c.ellipse(56 + i * 84, 96 + r * 92, 30, 26, 0, 0, 7); c.fill(); c.fillStyle = '#e8c98a'; c.fillRect(34 + i * 84, 66 + r * 92, 44, 9); }
      ['#fff7c9', '#ffffff', '#ffe2a8', '#ffffff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(22 + i * 82, 238, 66, 62); });
    });
    plane(1.5, 1.33, 0.03, 1.5, 0.95, Math.PI / 2, bas('#ffffff', { map: nt }));
    plane(0.9, 1.0, 0.03, 1.55, 6.75, Math.PI / 2, lam('#a8dcc0'));
    /* 이동식 TV와 교사 책상(창 쪽 앞) */
    const tvT = tex(512, 288, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#22344f'); gr.addColorStop(1, '#3d6a92'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.95)'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 54px sans-serif'; c.fillText('화성바른초등학교에', w / 2, h / 2 - 40); c.fillStyle = '#ffe28a'; c.font = '700 50px sans-serif'; c.fillText('오신 걸 환영합니다', w / 2, h / 2 + 40); });
    const tv = new THREE.Group(); tv.position.set(0.75, 0, 6.35); tv.rotation.y = Math.PI / 2 + 0.45; g.add(tv);
    const tb = (x0, y0, z0, x1, y1, z1, c, mat) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat || lam(c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); tv.add(m); };
    tb(-0.85, 1.35, -0.03, 0.85, 2.32, 0.03, '#15171a'); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.9), bas('#ffffff', { map: tvT })); scr.position.set(0, 1.835, 0.032); tv.add(scr);
    tb(-0.04, 0.08, -0.06, 0.04, 1.4, -0.02, '#8d9296'); tb(-0.5, 0.02, -0.3, 0.5, 0.08, 0.3, '#3a3d42'); blocks.push([0.2, 5.75, 1.3, 6.95]);
    mbox(1.55, 0.7, 4.85, 2.3, 0.74, 6.45, '#eee3c6'); [[1.58, 4.88], [2.23, 4.88], [1.58, 6.38], [2.23, 6.38]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.04, 0.7, q[1] + 0.04, '#f1f1ee')); mbox(2.26, 0.2, 4.9, 2.29, 0.7, 6.4, '#e9dfc3');
    [[5.2, 5.75], [5.8, 6.35]].forEach(q => { mbox(1.72, 0.92, q[0], 1.75, 1.24, q[1], '#1b1c1f'); mbox(1.7, 0.74, (q[0] + q[1]) / 2 - 0.02, 1.74, 0.95, (q[0] + q[1]) / 2 + 0.02, '#8d9296'); });
    mbox(0.95, 0.42, 5.4, 1.4, 0.5, 5.9, '#22242a'); mbox(0.93, 0.5, 5.42, 0.99, 1.1, 5.88, '#22242a'); mbox(1.14, 0, 5.62, 1.2, 0.42, 5.68, '#3a3d42'); blocks.push([0.9, 4.85, 2.3, 6.45]);
    mbox(0.05, 0, 7.02, 1.5, 0.8, 7.45, '#e6d6b4'); mbox(0.3, 0.8, 7.08, 0.8, 1.0, 7.4, '#f4f4f0'); blocks.push([0.05, 7.0, 1.5, 7.5]);

    /* 학생 책상과 의자: 연두 상판에 검은 테두리, 회색 다리. 다섯 줄 다섯 열, 모두 앞(서쪽)을 본다 */
    const GT = '#a9d27a', GS = '#a8cf86', LG = '#d7dadb', DK = '#2b2d31';
    [1.35, 2.6, 3.85, 5.1, 6.35].forEach(z => [3.1, 4.2, 5.3, 6.4, 7.5].forEach(x => {
      mbox(x - 0.22, 0.655, z - 0.31, x + 0.22, 0.675, z + 0.31, DK); mbox(x - 0.205, 0.675, z - 0.295, x + 0.205, 0.685, z + 0.295, GT);
      mbox(x - 0.19, 0.56, z - 0.27, x + 0.19, 0.655, z + 0.27, '#4a4d52');
      [z - 0.29, z + 0.26].forEach(zz => { mbox(x - 0.02, 0.03, zz, x + 0.02, 0.6, zz + 0.03, LG); mbox(x - 0.22, 0, zz, x + 0.22, 0.035, zz + 0.03, LG); });
      const cx = x + 0.24; mbox(cx - 0.18, 0.37, z - 0.19, cx + 0.18, 0.4, z + 0.19, GS); mbox(cx + 0.16, 0.5, z - 0.18, cx + 0.19, 0.78, z + 0.18, GS);
      [z - 0.18, z + 0.155].forEach(zz => { mbox(cx - 0.16, 0, zz, cx - 0.135, 0.37, zz + 0.025, LG); mbox(cx + 0.14, 0, zz, cx + 0.165, 0.55, zz + 0.025, LG); });
      blocks.push([x - 0.22, z - 0.31, cx + 0.19, z + 0.31]);
    }));

    /* 뒤쪽 벽: 민트 게시판, 아래 사물함 3단(흰색, 연두, 하늘), 수납장, 분리수거함, 충전함 */
    const gb = tex(820, 220, (c, w, h) => { c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#a8dcc0'; c.fillRect(6, 6, w - 12, h - 12); const cs = ['#d9dde0', '#f2b33a', '#bcd9ee', '#e7e2cc', '#f3c9d0', '#cfd8ea', '#d9dde0']; for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { if ((r === 0 && i === 6) || (r === 2 && i === 4)) continue; const x = 44 + i * 100, y = 22 + r * 64; c.fillStyle = cs[i]; c.fillRect(x, y, 80, 52); c.fillStyle = '#fffdf6'; c.fillRect(x + 12, y + 7, 56, 38); c.fillStyle = '#e0584a'; c.fillRect(x + 22, y + 11, 36, 6); ['#f2c12e', '#5aa0ee', '#3fbf6a', '#f08a3c'].forEach((q, k) => { c.fillStyle = q; c.fillRect(x + 17 + k * 12, y + 22, 9, 9); }); } });
    plane(4.1, 1.1, W - 0.03, 1.72, 3.95, -Math.PI / 2, bas('#ffffff', { map: gb }));
    const LZ0 = 2.3, LZ1 = 5.6, LW = (LZ1 - LZ0) / 10; mbox(W - 0.42, 0, LZ0, W - 0.02, 1.05, LZ1, '#e8dcc0'); mbox(W - 0.44, 1.05, LZ0 - 0.02, W - 0.02, 1.09, LZ1 + 0.02, '#d9bb8c');
    ['#8fb5e8', '#8fd04f', '#fbfbf8'].forEach((col, r) => { for (let i = 0; i < 10; i++) { const z = LZ0 + i * LW; mbox(W - 0.435, 0.06 + r * 0.33, z + 0.012, W - 0.42, 0.37 + r * 0.33, z + LW - 0.012, col); mbox(W - 0.445, 0.27 + r * 0.33, z + 0.05, W - 0.435, 0.33 + r * 0.33, z + 0.11, '#b9bec0'); } });
    blocks.push([W - 0.45, LZ0, W, LZ1]);
    mbox(W - 0.45, 0, 5.75, W - 0.02, 1.12, 6.45, '#e6d6b4'); mbox(W - 0.455, 0.05, 6.09, W - 0.45, 1.08, 6.11, '#c9b58c'); blocks.push([W - 0.45, 5.75, W, 6.45]);
    mbox(W - 0.5, 0, 6.6, W - 0.05, 0.82, 7.15, '#1f9a8f'); [0.06, 0.26, 0.46, 0.64].forEach(y => mbox(W - 0.51, y, 6.63, W - 0.5, y + 0.15, 7.12, '#35b8ab')); blocks.push([W - 0.5, 6.6, W, 7.15]);
    mbox(W - 0.62, 0.06, 0.45, W - 0.06, 0.95, 1.2, '#f1f1ee'); mbox(W - 0.63, 0.15, 0.62, W - 0.62, 0.85, 1.17, '#1d1f24'); blocks.push([W - 0.62, 0.45, W, 1.2]);

    /* 창 쪽 벽: 뒤쪽 큰 창(4칸 2단, 안전 봉)과 앞쪽 작은 창(롤 블라인드), 사이에 벽시계 */
    const wt = (cols, blind) => tex(cols * 128, 256, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#bfe0f1'); gr.addColorStop(0.62, '#e4f1f4'); gr.addColorStop(1, '#c9d8c2'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      let sd = 21 + cols; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let x = 0; x < w; x += 26) { const bh = 40 + R() * 70; c.fillStyle = 'rgba(190,200,208,0.75)'; c.fillRect(x, 170 - bh, 20, bh); }
      c.fillStyle = '#a7adb1'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 96, w, 10); for (let i = 0; i <= cols; i++) c.fillRect(Math.min(w - 8, i * 128 - (i ? 4 : 0)), 0, 8, h);
      if (0) { c.fillStyle = '#f1ecdc'; c.fillRect(0, 0, w * 0.62, 140); c.fillStyle = '#d9d2bd'; c.fillRect(0, 136, w * 0.62, 5); }
    });
    const win = (x0, x1, t) => { plane(x1 - x0, 1.4, (x0 + x1) / 2, 1.65, D - 0.03, Math.PI, bas('#ffffff', { map: t })); mbox(x0 - 0.05, 0.9, D - 0.12, x1 + 0.05, 0.95, D, '#cfcdc6'); [1.14, 1.36].forEach(y => mbox(x0, y, D - 0.1, x1, y + 0.03, D - 0.07, '#d9dde0')); };
    win(5.0, 8.2, wt(4, false)); win(1.3, 3.9, wt(3, true));
    const ck = tex(128, 128, (c, w, h) => { c.fillStyle = '#3a2f2a'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(64 + Math.sin(a) * 46 - 2, 64 - Math.cos(a) * 46 - 2, 4, 4); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 26, 64 - Math.cos(hm) * 26); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 40, 64 - Math.cos(mm) * 40); c.stroke(); });
    const cm = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), bas('#ffffff', { map: ck })); cm.rotation.y = Math.PI; cm.position.set(4.45, 2.15, D - 0.03); g.add(cm);

    /* 천장: 조명 판과 천장형 에어컨 */
    const lm = bas('#fffef4'); [[2.2, 1.6], [4.5, 1.6], [6.8, 1.6], [2.2, 5.9], [4.5, 5.9], [6.8, 5.9]].forEach(q => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), lm); m.rotation.x = Math.PI / 2; m.position.set(q[0], H - 0.01, q[1]); g.add(m); });
    mbox(4.0, H - 0.08, 3.3, 5.0, H, 4.3, '#f4f4f0'); mbox(4.2, H - 0.09, 3.5, 4.8, H - 0.08, 4.1, '#c9ccc8');
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.82)); const sun = new THREE.DirectionalLight(0xffffff, 0.3); sun.position.set(3, 6, 9); g.add(sun);
    return {
      name: '일반 교실', group: g, size: { w: W, d: D, h: H }, spawn: { x: 2.4, z: 0.9, yaw: Math.PI * 0.8 }, blocks, pad: 0.13,
      spots: [[2.4, 0.9, Math.PI * 0.8], [8.3, 1.9, Math.PI / 2], [2.6, 3.9, -Math.PI / 2], [4.6, 7.0, 0], [4.6, 0.75, Math.PI]],
      doors: [{ x: U0 + UF / 2, z: 0, n: '앞문' }, { x: U0 + UF + UM + UB / 2, z: 0, n: '뒷문' }], dispose: () => { }
    };
  }

  /* ───────── 시청각실 ─────────
     북=앞(스크린이 내려오는 벽), 동=복도 쪽(한 짝 문과 두 짝 문), 서=바깥 창, 남=뒤(나무 계단식 단) */
  function auditorium(THREE) {
    const K = kit(THREE), { g, lam, bas, box, plane, tex, mbox, mflush } = K;
    const W = 12, D = 17.5, H = 3.5, blocks = [];
    const TAN = '#b89a6c', TAN2 = '#ab8d60', OAK = '#dcbd8e', RAIL = '#c8834a', BLK = '#17181b';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

    /* 바닥: 회색 무늬 타일(한 장 0.9m) */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#9ba2a9'; c.fillRect(0, 0, w, h); const R = rnd(5); for (let i = 0; i < 420; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(60,70,82,0.04)'; c.fillRect(R() * w, R() * h, 8 + R() * 34, 5 + R() * 18); } c.strokeStyle = 'rgba(70,78,88,0.22)'; c.lineWidth = 1.5; c.strokeRect(1, 1, w - 2, h - 2); }, W / 0.9, D / 0.9);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    /* 바닥 테이프 표시: 가운데 파란 선과 빨간 선, 작은 파란 점 */
    mbox(5.97, 0, 2.6, 6.03, 0.004, 6.0, '#2340c4'); mbox(5.2, 0, 6.0, 6.8, 0.004, 6.05, '#d8452f');
    [1.6, 3.2, 4.8, 7.2, 8.8, 10.4].forEach(x => [2.4, 4.4].forEach(z => mbox(x, 0, z, x + 0.09, 0.004, z + 0.05, '#2340c4')));

    /* 천장: 구멍 뚫린 흡음 타일, 네모 조명, 둥근 환기구, 스크린 함 */
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#e9e4d2'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(120,110,85,0.5)'; for (let y = 14; y < h - 8; y += 10) for (let x = 14; x < w - 8; x += 10) c.fillRect(x, y, 2, 2); c.strokeStyle = 'rgba(140,132,110,0.7)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); }, W / 1.2, D / 1.2);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const lm = bas('#fffef6'), flat = (w, d, x, z, m) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = Math.PI / 2; p.position.set(x, H - 0.012, z); g.add(p); };
    [1.5, 4.5, 7.5, 10.5, 13.5, 16.3].forEach(z => [1.8, 6, 10.2].forEach(x => flat(1.2, 0.6, x, z, lm)));
    [3, 6, 9, 12, 15].forEach(z => [3.9, 8.1].forEach(x => flat(0.6, 0.6, x, z, lm)));
    const ring = tex(64, 64, (c) => { c.fillStyle = '#d8d4c6'; c.beginPath(); c.arc(32, 32, 31, 0, 7); c.fill(); c.fillStyle = '#f4f2ea'; c.beginPath(); c.arc(32, 32, 24, 0, 7); c.fill(); c.fillStyle = '#cfcabb'; c.beginPath(); c.arc(32, 32, 12, 0, 7); c.fill(); });
    const rm = bas('#ffffff', { map: ring }); [[3.9, 1.6], [8.1, 1.6], [6, 4.5], [1.8, 6], [10.2, 6], [6, 9], [3.9, 10.6], [8.1, 13.6]].forEach(q => { const p = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), rm); p.rotation.x = Math.PI / 2; p.position.set(q[0], H - 0.014, q[1]); g.add(p); });
    mbox(3.6, H - 0.05, 0.45, 8.4, H, 0.6, '#f1eee2'); mbox(3.7, H - 0.055, 0.5, 8.3, H - 0.05, 0.55, '#8f8b7c');

    /* 벽: 황토색 직물 흡음판 */
    const wallM = len => lam('#ffffff', { map: tex(128, 128, (c, w, h) => { c.fillStyle = TAN; c.fillRect(0, 0, w, h); const R = rnd(11); for (let y = 0; y < h; y += 2) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,205,0.045)' : 'rgba(80,55,20,0.045)'; c.fillRect(0, y, w, 1); } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(90,62,25,0.06)'; c.fillRect(R() * w, R() * h, 6 + R() * 14, 1); } c.strokeStyle = 'rgba(110,80,40,0.28)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, len / 1.2, H / 1.2) });
    plane(W, H, W / 2, H / 2, 0, 0, wallM(W)); plane(W, H, W / 2, H / 2, D, Math.PI, wallM(W)); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wallM(D)); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wallM(D));
    const BASE = '#c59a63'; mbox(0, 0, 0, W, 0.1, 0.02, BASE); mbox(0, 0, 0, 0.02, 0.1, D, BASE); mbox(W - 0.02, 0, 0, W, 0.1, D, BASE);
    /* 기둥: 창 옆과 뒤쪽 벽 */
    mbox(0, 0, 6.4, 0.15, H, 7.0, TAN2); mbox(3.8, 0, D - 0.3, 4.4, H, D, TAN2); mbox(7.6, 0, D - 0.3, 8.2, H, D, TAN2);

    /* 뒤쪽 계단식 단: 아래 두 단은 양옆 벽을 따라 앞으로 나온 모양, 위는 벽에서 벽까지 곧은 단 */
    const TIERS = [
      { y: 0.32, p: [[0, 6.6], [2.6, 6.6], [4.0, 8.4], [8.0, 8.4], [9.4, 6.6], [W, 6.6], [W, D], [0, D]] },
      { y: 0.64, p: [[0, 7.8], [2.4, 7.8], [2.4, 9.6], [9.6, 9.6], [9.6, 7.8], [W, 7.8], [W, D], [0, D]] },
      { y: 0.82, p: [[0, 11.4], [W, 11.4], [W, D], [0, D]] }, { y: 1.0, p: [[0, 12.3], [W, 12.3], [W, D], [0, D]] }, { y: 1.18, p: [[0, 13.2], [W, 13.2], [W, D], [0, D]] }];
    const TOPY = 1.18;
    const wood = (base, seed, rep) => tex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const R = rnd(seed); for (let y = 0; y < h; y += 16) { const off = Math.floor(R() * 80); for (let x = -off; x < w; x += 80) { const t = R(); c.fillStyle = t < 0.4 ? 'rgba(120,80,30,0.10)' : t < 0.75 ? 'rgba(255,240,210,0.16)' : 'rgba(0,0,0,0)'; c.fillRect(x, y, 79, 15); } c.fillStyle = 'rgba(110,75,30,0.22)'; c.fillRect(0, y + 15, w, 1); } }, rep, rep);
    const capM = lam('#ffffff', { map: wood(OAK, 3, 0.5) }), sideM = lam('#ffffff', { map: wood('#cfab78', 8, 0.5) });
    TIERS.forEach(t => {
      const sh = new THREE.Shape(); t.p.forEach((q, i) => i ? sh.lineTo(q[0], -q[1]) : sh.moveTo(q[0], -q[1])); sh.closePath();
      const ge = new THREE.ExtrudeGeometry(sh, { depth: t.y, bevelEnabled: false }); ge.rotateX(-Math.PI / 2); g.add(new THREE.Mesh(ge, [capM, sideM]));
      /* 단 끝의 짙은 테두리 */
      for (let i = 0; i < t.p.length; i++) { const a = t.p[i], b = t.p[(i + 1) % t.p.length]; if ((a[0] === b[0] && (a[0] === 0 || a[0] === W)) || (a[1] === D && b[1] === D)) continue; const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.045, 0.02), K.M('#b08a55')); m.position.set((a[0] + b[0]) / 2, t.y - 0.022, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); g.add(m); }
    });
    /* 양옆 벽 쪽 디딤 계단(노란 미끄럼 방지 띠) */
    const STEPS = [[0, 6.3, 1.0, 6.6, 0.16], [W - 1.0, 6.3, W, 6.6, 0.16], [0, 7.5, 1.0, 7.8, 0.48], [W - 1.0, 7.5, W, 7.8, 0.48]];
    STEPS.forEach(s => { mbox(s[0], 0, s[1], s[2], s[4], s[3], '#d3b182'); mbox(s[0], s[4], s[1], s[2], s[4] + 0.004, s[1] + 0.05, '#e6c21c'); mbox(s[0], s[4] + 0.16, s[3], s[2], s[4] + 0.164, s[3] + 0.05, '#e6c21c'); });
    const inPoly = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const floorY = (x, z) => { let y = 0; TIERS.forEach(t => { if (t.y > y && inPoly(t.p, x, z)) y = t.y; }); STEPS.forEach(s => { if (s[4] > y && x >= s[0] && x <= s[2] && z >= s[1] && z <= s[3]) y = s[4]; }); return y; };

    /* 손잡이 난간: 양옆 벽을 따라 단과 함께 올라간다 */
    const RP = [[6.0, 0.85], [6.4, 0.85], [7.9, 1.5], [11.2, 1.5], [13.3, 2.05], [13.7, 2.05]], railM = K.M(RAIL);
    [0.2, W - 0.2].forEach(x => { for (let i = 0; i < RP.length - 1; i++) { const a = RP[i], b = RP[i + 1], dz = b[0] - a[0], dy = b[1] - a[1]; const m = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, Math.hypot(dz, dy) + 0.03), railM); m.position.set(x, (a[1] + b[1]) / 2, (a[0] + b[0]) / 2); m.rotation.x = -Math.atan2(dy, dz); g.add(m); }
      [[6.2, 0.85], [7.9, 1.5], [9.0, 1.5], [10.1, 1.5], [11.2, 1.5], [13.5, 2.05]].forEach(q => mbox(Math.min(x, x < 1 ? 0 : W), q[1] - 0.05, q[0] - 0.015, Math.max(x, x < 1 ? 0 : W), q[1] - 0.02, q[0] + 0.015, '#a86a38')); });

    /* 앞쪽 벽(북): 스피커, 방송 장비 함, 책상, 분전함, 스위치 */
    [1.6, W - 1.6].forEach(x => { mbox(x - 0.24, 2.45, 0.12, x + 0.24, 3.15, 0.5, BLK); mbox(x - 0.05, 2.4, 0, x + 0.05, 2.5, 0.3, '#2b2d31'); });
    mbox(0.95, 0, 0.1, 1.65, 1.5, 0.75, '#b5b2a0'); mbox(1.0, 0.08, 0.75, 1.6, 1.42, 0.765, '#23262b'); [0.3, 0.55, 0.8, 1.05].forEach(y => mbox(1.03, y, 0.765, 1.57, y + 0.14, 0.772, '#3b4048')); mbox(1.0, 1.5, 0.2, 1.3, 1.72, 0.55, BLK); mbox(1.35, 1.5, 0.2, 1.6, 1.68, 0.5, BLK);
    mbox(0.12, 0.66, 0.18, 0.8, 0.7, 0.66, '#a9d27a'); mbox(0.15, 0.56, 0.2, 0.77, 0.66, 0.64, '#4a4d52'); [[0.16, 0.2], [0.74, 0.2], [0.16, 0.62], [0.74, 0.62]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.56, q[1] + 0.03, '#d7dadb')); blocks.push([0.1, 0, 1.7, 0.8]);
    mbox(2.3, 1.3, 0, 2.95, 2.2, 0.03, '#c3c6c4'); mbox(2.36, 1.36, 0.03, 2.89, 2.14, 0.035, '#d2d5d3'); mbox(2.52, 1.75, 0.035, 2.72, 1.95, 0.04, '#e9e9e4'); mbox(2.57, 1.8, 0.04, 2.67, 1.86, 0.043, '#d7332b');
    mbox(3.15, 1.72, 0, 3.4, 1.9, 0.02, '#1d1f24'); mbox(1.78, 0.25, 0, 2.22, 0.85, 0.02, '#e9e2cc');
    mbox(W - 1.25, 2.05, 0, W - 1.13, 2.17, 0.04, '#d7332b'); [4.6, 5.0, 6.4, 6.6, 7.8, 8.0, 10.6].forEach(x => mbox(x, 0.28, 0, x + 0.08, 0.4, 0.015, '#f3f1ea'));

    /* 복도 쪽 벽(동): 한 짝 방음문과 두 짝 방음문, 비상구 표시, 스위치 */
    const doorT = n => tex(n === 1 ? 220 : 420, 440, (c, w, h) => {
      c.fillStyle = '#e3d9b5'; c.fillRect(0, 0, w, h); const lw = (w - 24) / n;
      for (let i = 0; i < n; i++) { const x = 12 + i * lw; c.fillStyle = '#7b6b5e'; c.fillRect(x, 12, lw - (i < n - 1 ? 2 : 0), h - 12);
        const px = x + 30, pw = lw - 60, py = 46, ph = h - 110; c.fillStyle = '#efe7c6'; c.fillRect(px, py, pw, ph); c.strokeStyle = '#3a342c'; c.lineWidth = 3; c.strokeRect(px + 8, py + 8, pw - 16, ph - 16);
        c.fillStyle = '#cdc39c'; [0.33, 0.67].forEach(u => [30, 62, 200, 232, 264].forEach(v => { c.beginPath(); c.arc(px + pw * u, py + v, 4, 0, 7); c.fill(); }));
        const wx = px + pw / 2 - 17; c.fillStyle = '#3a342c'; c.fillRect(wx, py + 92, 34, 82); c.fillStyle = '#a9c0bb'; c.fillRect(wx + 5, py + 97, 24, 72);
        const hx = (n === 1 || i === 0) ? x + lw - 20 : x + 12; c.fillStyle = '#cfd3d6'; c.fillRect(hx, 120, 7, 220); c.fillStyle = '#b5713c'; c.fillRect(hx, 150, 7, 160);
        c.fillStyle = '#9a9da0'; c.fillRect(x + 10, 16, 60, 9); }
    });
    const door = (zc, n) => { const w = n === 1 ? 1.1 : 2.1; plane(w, 2.2, W - 0.03, 1.1, zc, -Math.PI / 2, bas('#ffffff', { map: doorT(n) })); mbox(W - 0.05, 2.42, zc - 0.13, W, 2.62, zc + 0.13, '#f4f4ef'); mbox(W - 0.055, 2.45, zc - 0.07, W - 0.05, 2.59, zc + 0.07, '#2f9e55'); };
    door(1.4, 1); door(4.3, 2);
    [[2.45, 1.42], [2.62, 1.42], [2.45, 1.2], [2.62, 1.2]].forEach(q => mbox(W - 0.02, q[1], q[0], W, q[1] + 0.1, q[0] + 0.13, '#f3f1ea')); mbox(W - 0.03, 1.75, 2.2, W, 1.85, 2.55, '#f0ece0');
    [0, W].forEach(x => mbox(x ? W - 0.4 : 0.05, 2.7, 8.5, x ? W - 0.05 : 0.4, 3.0, 9.0, BLK));

    /* 창 쪽 벽(서): 바닥까지 내려오는 큰 유리창과 흰 난간, 단 위의 높은 창 */
    const view = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe4ef'); gr.addColorStop(0.6, '#e6eef0'); c.fillStyle = gr; c.fillRect(0, 0, w, h); };
    const bigT = tex(768, 400, (c, w, h) => { view(c, w, h); c.fillStyle = '#b4623f'; c.fillRect(0, 60, w * 0.4, 250); c.fillStyle = '#c9d6dc'; for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) c.fillRect(22 + i * 70, 90 + r * 100, 44, 52); c.fillStyle = '#aab4bd'; c.fillRect(w * 0.44, 20, 90, 290); c.fillRect(w * 0.6, 50, 70, 260); c.fillStyle = '#5d646b'; c.fillRect(w * 0.76, 40, w * 0.24, 300); c.fillStyle = '#9cc79a'; c.fillRect(0, 310, w, 40); c.fillStyle = '#d9dcd8'; c.fillRect(0, 350, w, 50);
      c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 8, w, 8); for (let i = 0; i <= 6; i++) c.fillRect(Math.min(w - 10, i * (w / 6) - (i ? 5 : 0)), 0, i % 2 ? 6 : 12, h); c.fillRect(0, 196, w, 9); for (let x = 8; x < w; x += 16) c.fillRect(x, 205, 3, 190); });
    plane(4.6, 2.4, 0.03, 1.25, 4.0, Math.PI / 2, bas('#ffffff', { map: bigT })); mbox(0.03, 1.16, 1.7, 0.09, 1.21, 6.3, '#f4f4f0'); mbox(0, 2.45, 1.65, 0.05, 2.5, 6.35, TAN2);
    const hiT = tex(512, 160, (c, w, h) => { view(c, w, h); c.fillStyle = '#b4623f'; c.fillRect(0, 70, w * 0.5, 90); c.fillStyle = '#8e99a3'; c.fillRect(w * 0.55, 30, w * 0.4, 130); c.fillStyle = '#a7adb1'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 62, w, 8); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 8, i * 128 - (i ? 4 : 0)), 0, 8, h); c.fillStyle = '#d9dde0'; c.fillRect(0, 104, w, 5); c.fillRect(0, 128, w, 5); });
    plane(3.0, 0.95, 0.03, 2.75, 11.1, Math.PI / 2, bas('#ffffff', { map: hiT }));

    /* 맨 위 단에 세워 둔 낮은 네트 */
    [2.6, 9.4].forEach(x => { mbox(x - 0.02, TOPY, 14.28, x + 0.02, TOPY + 0.8, 14.32, '#f1f1ee'); mbox(x - 0.03, TOPY, 14.1, x + 0.03, TOPY + 0.03, 14.5, '#f1f1ee'); });
    const netT = tex(256, 32, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = 'rgba(20,20,24,0.9)'; c.lineWidth = 1; for (let x = 0; x < w; x += 4) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y < h; y += 4) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, 3); });
    plane(6.8, 0.55, 6, TOPY + 0.5, 14.3, 0, new THREE.MeshBasicMaterial({ map: netT, transparent: true, side: THREE.DoubleSide })); blocks.push([2.5, 14.2, 9.5, 14.4]);
    /* 뒤쪽 벽 콘센트 */
    [5.4, 6.8, 9.2].forEach(x => mbox(x, TOPY + 0.75, D - 0.015, x + 0.08, TOPY + 0.87, D, '#f3f1ea'));

    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.84)); const sun = new THREE.DirectionalLight(0xffffff, 0.28); sun.position.set(-4, 7, -3); g.add(sun);
    return {
      name: '시청각실', group: g, size: { w: W, d: D, h: H }, spawn: { x: 10.4, z: 3.0, yaw: Math.PI * 0.72 }, blocks, pad: 0.2, floorY,
      spots: [[10.4, 3.0, Math.PI * 0.72], [6, 1.3, Math.PI], [6, 12.6, 0], [1.6, 3.6, -Math.PI / 2], [9.5, 9.0, Math.PI * 0.45], [6, 16, 0]],
      doors: [{ x: W, z: 1.4, n: '한 짝 문' }, { x: W, z: 4.3, n: '두 짝 문' }], dispose: () => { }
    };
  }

  const BUILDERS = { gym, classroom, auditorium };
  window.SchoolRooms = { list: () => Object.keys(BUILDERS), names: { gym: '체육관', classroom: '일반 교실', auditorium: '시청각실' }, build: (id, THREE) => (BUILDERS[id] || BUILDERS.gym)(THREE) };
})();
