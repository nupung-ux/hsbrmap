/* 화성바른초 3D 학교 탐방: 실 내부 모형 (본 사이트와 따로 만들어 두었다가 나중에 붙인다)
   쓰는 법: const room = SchoolRooms.build('gym', THREE);  scene.add(room.group);
   좌표: 실의 북서쪽 모서리가 (0,0,0), x는 동쪽, z는 남쪽, 단위는 m. 본 사이트의 방 사각형과 같은 방향이다.
   room.size {w,d,h}, room.spawn {x,z,yaw}, room.blocks [[x0,z0,x1,z1]...] (못 지나가는 곳), room.doors (본 사이트 문 자리) */
(function () {
  'use strict';
  const getLogo = () => (typeof LOGO_URI !== 'undefined') ? LOGO_URI : 'logo.png';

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
    const curT = tex(1500, 110, (c, w, h, t) => { c.fillStyle = '#3a1522'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9a23a'; c.fillRect(0, h - 9, w, 9); c.fillStyle = '#e3bf55'; c.font = '700 44px sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('화 성 바 른 초 등 학 교', 1010, 60); c.fillStyle = '#1c3a5a'; c.beginPath(); c.arc(750, 52, 36, 0, 7); c.fill(); c.strokeStyle = '#e8ddb0'; c.lineWidth = 3; c.stroke(); { const im = new Image(); im.onload = () => { c.drawImage(im, 712, 14, 76, 76); t.needsUpdate = true; }; im.src = getLogo(); } });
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

  /* ───────── 일반 교실 (모든 반이 함께 쓴다. 돌봄교실은 따로) ─────────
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
    const tvDraw = (c, w, h, label) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#22344f'); gr.addColorStop(1, '#3d6a92'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; const dy = label ? 46 : 0; if (label) { c.fillStyle = '#ffffff'; c.font = '700 76px sans-serif'; c.fillText(label, w / 2, 74); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(w / 2 - 150, 128, 300, 4); } c.fillStyle = 'rgba(255,255,255,0.95)'; c.font = '700 ' + (label ? 40 : 54) + 'px sans-serif'; c.fillText('화성바른초등학교에', w / 2, h / 2 - (label ? 30 : 40) + dy); c.fillStyle = '#ffe28a'; c.font = '700 ' + (label ? 38 : 50) + 'px sans-serif'; c.fillText('오신 걸 환영합니다', w / 2, h / 2 + (label ? 26 : 40) + dy); };
    const tvT = tex(512, 288, (c, w, h) => tvDraw(c, w, h, ''));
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
    return { setLabel(t) { const cv = tvT.image; tvDraw(cv.getContext('2d'), cv.width, cv.height, t || ''); tvT.needsUpdate = true; },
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
    mbox(0.05, 0, 0.45, 0.7, 1.5, 1.15, '#b5b2a0'); mbox(0.7, 0.08, 0.5, 0.715, 1.42, 1.1, '#23262b'); [0.3, 0.55, 0.8, 1.05].forEach(y => mbox(0.715, y, 0.53, 0.722, y + 0.14, 1.07, '#3b4048')); mbox(0.2, 1.5, 0.5, 0.55, 1.72, 0.8, BLK); mbox(0.2, 1.5, 0.85, 0.5, 1.68, 1.1, BLK); blocks.push([0, 0.4, 0.75, 1.2]);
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

  /* ───────── 바른숲도서관 ─────────
     서=복도 쪽 유리벽(드나드는 문은 하나), 동=바깥 창, 북=사서 자리와 영어 글자 벽, 남=모둠 책상 구역
     천장은 낮은 곳(2층 높이)과 3층까지 뚫린 곳(영어 벽 앞, 계단식 자리, 모둠 책상 구역)이 있다 */
  function library(THREE) {
    const K = kit(THREE), { g, lam, bas, box, plane, tex, mbox, mflush } = K;
    const W = 18, D = 39.5, LO = 3.3, HI = 7, blocks = [];
    const GREEN = '#b3d9a2', NAVY = '#3f4658', CREAM = '#efecdd', WHITE = '#f4f3ee', WOODL = '#e3c9a0', STEEL = '#c9cdd0', LIME = '#a9cf4f';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blk = (x0, z0, x1, z1) => blocks.push([Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)]);
    /* 바닥이나 천장처럼 누운 판. 무늬는 실제 위치에 맞춰 이어지게 한다 */
    const flat = (x0, z0, x1, z1, y, mat, up, s) => {
      const ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0), p = ge.attributes.position, uv = ge.attributes.uv, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
      for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + cx) / s, (up ? cz - p.getY(i) : cz + p.getY(i)) / s);
      const m = new THREE.Mesh(ge, mat); m.rotation.x = up ? -Math.PI / 2 : Math.PI / 2; m.position.set(cx, y, cz); g.add(m); return m;
    };
    /* 벽: wz는 남북으로 뻗은 벽(f=1이면 동쪽을 봄), wx는 동서로 뻗은 벽(f=1이면 남쪽을 봄) */
    const wz = (x, z0, z1, y0, y1, f, mat) => plane(z1 - z0, y1 - y0, x, (y0 + y1) / 2, (z0 + z1) / 2, f > 0 ? Math.PI / 2 : -Math.PI / 2, mat);
    const wx = (z, x0, x1, y0, y1, f, mat) => plane(x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, z, f > 0 ? 0 : Math.PI, mat);
    const mG = lam(GREEN), mN = lam(NAVY), mC = lam(CREAM), mW = lam(WHITE);

    /* 바닥(회색 타일)과 천장(흰 타일) */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#a6abb0'; c.fillRect(0, 0, w, h); const R = rnd(5); for (let i = 0; i < 380; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(60,70,82,0.04)'; c.fillRect(R() * w, R() * h, 8 + R() * 34, 5 + R() * 18); } c.strokeStyle = 'rgba(70,78,88,0.2)'; c.lineWidth = 1.5; c.strokeRect(1, 1, w - 2, h - 2); }, 1, 1);
    const fM = lam('#ffffff', { map: ft }); flat(0, 0, 7.5, 6, 0, fM, true, 0.9); flat(0, 6, W, D, 0, fM, true, 0.9);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f0eee6'; c.fillRect(0, 0, w, h); const R = rnd(9); c.fillStyle = 'rgba(110,105,90,0.5)'; for (let i = 0; i < 110; i++) c.fillRect(R() * w, R() * h, 2.5, 1.5); c.strokeStyle = 'rgba(150,145,130,0.45)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, 1, 1);
    const cM = lam('#ffffff', { map: ct });
    const VOID = [[7.5, 6, W, 13], [0, 20.5, 5.7, 28.2], [5.5, 34, W, D]];
    [[0, 0, 7.5, 6], [0, 6, 7.5, 13], [0, 13, W, 20.5], [5.7, 20.5, W, 28.2], [0, 28.2, W, 34], [0, 34, 5.5, D]].forEach(r => flat(r[0], r[1], r[2], r[3], LO, cM, false, 0.6));
    VOID.forEach(r => flat(r[0], r[1], r[2], r[3], HI, mW, false, 1));
    const inV = (x, z) => VOID.some(r => x > r[0] - 0.4 && x < r[2] + 0.4 && z > r[1] - 0.4 && z < r[3] + 0.4);
    const lg = new THREE.PlaneGeometry(1.2, 0.3), lm = bas('#fffef6');
    for (let z = 1.2; z < D; z += 2.1) for (let x = 1.5; x < W; x += 2.75) { if (inV(x, z) || (z < 6 && x > 7.2)) continue; const m = new THREE.Mesh(lg, lm); m.rotation.x = Math.PI / 2; m.position.set(x, LO - 0.012, z); g.add(m); }
    VOID.forEach(r => { for (let z = r[1] + 1.5; z < r[3] - 0.5; z += 2.6) for (let x = r[0] + 1.6; x < r[2] - 0.5; x += 3.2) { const m = new THREE.Mesh(lg, lm); m.rotation.x = Math.PI / 2; m.position.set(x, HI - 0.012, z); g.add(m); } });
    [[4, 3], [4, 10.5], [12, 16.5], [12, 24], [3, 31], [12, 31]].forEach(q => { mbox(q[0] - 0.42, LO - 0.05, q[1] - 0.42, q[0] + 0.42, LO, q[1] + 0.42, '#f6f6f2'); mbox(q[0] - 0.25, LO - 0.055, q[1] - 0.25, q[0] + 0.25, LO - 0.05, q[1] + 0.25, '#c9ccc8'); });

    /* ── 벽 ── */
    /* 북쪽: 사서 자리 뒤 크림색 벽, 그 옆 영어 글자가 있는 남회색 높은 벽 */
    wx(0, 0, 7.5, 0, LO, 1, mC); wz(7.5, 0, 6, 0, LO, -1, mC);
    const eng = tex(1392, 1120, (c, w, h) => {
      c.fillStyle = NAVY; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.03)'; c.fillRect(0, 0, w, h * 0.47);
      const S = 160, Y = m => h - m * S; c.textBaseline = 'alphabetic'; c.textAlign = 'right';
      const F = px => '900 ' + px + 'px "Arial Black", "Helvetica Neue", Arial, sans-serif';
      c.fillStyle = '#c9dc6a'; c.font = F(132); c.fillText('“CREATIVITY', 6.3 * S, Y(5.55)); c.font = F(118); c.fillText('INTELLIGENCE', 6.4 * S, Y(3.8));
      c.fillStyle = '#f1f0ea'; c.font = F(78); c.fillText('IS', 6.3 * S, Y(4.85)); c.font = F(88); c.fillText('HAVING', 6.05 * S, Y(2.7));
      c.fillStyle = '#e8d37c'; c.font = F(150); c.textAlign = 'left'; c.fillText('FUN”', 6.12 * S, Y(2.55));
      /* 전구 그림 */
      c.strokeStyle = '#e8d37c'; c.lineWidth = 16; const bx = 7.3 * S, by = Y(5.95); c.beginPath(); c.arc(bx, by, 62, Math.PI * 0.75, Math.PI * 0.25); c.stroke(); c.beginPath(); c.moveTo(bx - 40, by + 48); c.lineTo(bx - 40, by + 100); c.moveTo(bx + 40, by + 48); c.lineTo(bx + 40, by + 100); c.stroke();
      c.beginPath(); c.moveTo(bx, by + 100); c.lineTo(bx, Y(3.9)); c.lineTo(bx + 30, Y(3.9)); c.lineTo(bx + 30, Y(3.2)); c.stroke();
      for (let i = 0; i < 7; i++) { const a = Math.PI * (1.0 + i / 6); if (i === 3) continue; c.beginPath(); c.moveTo(bx + Math.cos(a) * 95, by + Math.sin(a) * 95); c.lineTo(bx + Math.cos(a) * 150, by + Math.sin(a) * 150); c.stroke(); }
    });
    wx(6, 7.5, 16.2, 0, HI, 1, lam('#ffffff', { map: eng })); mbox(7.5, 3.32, 6, 16.2, 3.44, 6.07, '#39404f'); mbox(7.5, 0, 6, 16.2, 0.1, 6.02, '#b98a58');
    wx(6, 16.2, W, 0, HI, 1, mC); wz(7.5, 6, 13, LO, HI, 1, mW); wx(13, 7.5, W, LO, HI, -1, mW); mbox(7.5, LO - 0.02, 12.8, W, LO + 0.35, 13.2, WHITE);
    mbox(7.2, 0, 5.7, 7.8, LO, 6.1, WHITE);
    /* 동쪽(바깥 창): 영어 벽 쪽은 바닥까지 내려오는 큰 창, 서고 쪽은 블라인드가 내려온 긴 창과 흰 난간 */
    wz(W, 6, 13, 0, HI, -1, mC); wz(W, 13, 34, 0, LO, -1, mC); wz(W, 34, D, 0, HI, -1, mC);
    const sky = (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe4ef'); gr.addColorStop(0.55, '#e3ecea'); c.fillStyle = gr; c.fillRect(0, 0, w, h); };
    const bigW = tex(768, 400, (c, w, h) => { sky(c, w, h); const R = rnd(4); c.fillStyle = '#5f8a5c'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(R() * w, 150 + R() * 60, 40 + R() * 40, 0, 7); c.fill(); } c.fillStyle = '#8fb88a'; c.fillRect(0, 230, w, 60); c.fillStyle = '#e8c65a'; c.fillRect(300, 250, 60, 30); c.fillStyle = '#d95b4a'; c.fillRect(420, 240, 50, 40); c.fillStyle = '#cfd4d2'; c.fillRect(0, 290, w, 110);
      c.fillStyle = '#f1ecdc'; c.fillRect(0, 0, w, 58); c.fillStyle = '#eef0ee'; c.fillRect(0, 56, w, 8); c.fillRect(0, h - 8, w, 8); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 10, i * (w / 4) - (i ? 5 : 0)), 56, 10, h); c.fillRect(0, 222, w, 8); for (let x = 8; x < w; x += 15) c.fillRect(x, 230, 3, 165); });
    wz(W - 0.03, 7.2, 12.4, 0.1, 2.75, -1, bas('#ffffff', { map: bigW })); mbox(W - 0.1, 1.1, 7.2, W - 0.04, 1.15, 12.4, '#f1f1ee');
    const hiW = tex(512, 160, (c, w, h) => { sky(c, w, h); c.fillStyle = '#a7adb1'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 8, i * 128 - (i ? 4 : 0)), 0, 8, h); });
    const hiM = bas('#ffffff', { map: hiW }); wz(W - 0.03, 7.6, 12.0, 4.7, 6.2, -1, hiM); wz(W - 0.03, 34.8, 38.8, 4.7, 6.2, -1, hiM);
    const blindW = tex(512, 256, (c, w, h) => { sky(c, w, h); c.fillStyle = '#9db79a'; c.fillRect(0, 170, w, 86); c.fillStyle = '#efe9d6'; c.fillRect(0, 0, w, 150); c.fillStyle = '#ddd6c0'; c.fillRect(0, 146, w, 5); c.fillStyle = 'rgba(160,150,120,0.5)'; for (let i = 1; i < 4; i++) c.fillRect(i * 128 - 1, 0, 2, 150); c.fillStyle = '#eef0ee'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); c.fillRect(0, 0, 6, h); c.fillRect(w - 6, 0, 6, h); c.fillRect(0, 176, w, 6); for (let x = 6; x < w; x += 14) c.fillRect(x, 182, 3, 70); });
    const blM = bas('#ffffff', { map: blindW });
    [[13.4, 18.7], [19.3, 24.7], [25.3, 30.7], [31.3, 33.8], [34.4, 39.2]].forEach(q => wz(W - 0.03, q[0], q[1], 0.75, 2.85, -1, blM));
    [13, 19, 25, 31].forEach(z => mbox(W - 0.35, 0, z - 0.3, W, LO, z + 0.3, WHITE)); mbox(W - 0.35, 0, 33.8, W, HI, 34.4, WHITE);
    const clockT = tex(128, 128, (c) => { c.fillStyle = '#1b1c1f'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 55, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), 64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 24, 64 - Math.cos(hm) * 24); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 38, 64 - Math.cos(mm) * 38); c.stroke(); });
    const clock = (x, y, z, ry) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), bas('#ffffff', { map: clockT })); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
    clock(W - 0.36, 2.35, 31, -Math.PI / 2); clock(7.5, 2.35, 6.11, 0);
    /* 남쪽: 남회색 벽 */
    wx(D, 0, 5.5, 0, LO, -1, mN); wx(D, 5.5, W, 0, HI, -1, mN); mbox(0, 0, D - 0.02, W, 0.1, D, '#b98a58');
    wz(5.5, 34, D, LO, 3.9, 1, mW); wx(34, 5.5, W, LO, HI, 1, mW); mbox(5.3, LO - 0.02, 33.8, W, LO + 0.3, 34.2, WHITE);
    const fro = tex(256, 256, (c, w, h) => { c.fillStyle = '#d5dcd8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 96, w, 70); c.fillStyle = STEEL; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); for (let i = 0; i <= 3; i++) c.fillRect(Math.min(w - 8, i * (w / 3) - (i ? 4 : 0)), 0, 8, h); });
    wz(5.5, 34, D, 3.9, 6.3, 1, bas('#ffffff', { map: fro })); wz(5.5, 34, D, 6.3, HI, 1, mW);

    /* 서쪽(복도 쪽): 연두색 벽과 유리벽, 드나드는 유리문, 안쪽의 안 쓰는 유리문 */
    wz(0, 0, 20.5, 0, LO, 1, mG); wz(0, 20.5, 28.2, 0, HI, 1, mG); wz(0, 28.2, 36.6, 0, LO, 1, mG); wz(0, 36.6, D, 0, LO, 1, mN);
    mbox(0, 0, 0, 0.02, 0.1, 5, '#b98a58'); mbox(0, 0, 28.2, 0.02, 0.1, 31, '#b98a58');
    const stick = (c, x, y, kind) => { if (kind === 0) { c.fillStyle = '#c9603f'; c.fillRect(x - 9, y - 16, 18, 16); c.fillStyle = '#4c9a52'; [[-12, -30], [0, -40], [12, -30], [-6, -24], [7, -22]].forEach(q => { c.beginPath(); c.ellipse(x + q[0], y + q[1], 8, 13, q[0] / 20, 0, 7); c.fill(); }); } else if (kind === 1) { ['#d9534a', '#e6a23c', '#3f7fc9', '#4c9a52'].forEach((k, i) => { c.fillStyle = k; c.fillRect(x - 16 + i * 8, y - 30 - (i % 2) * 6, 7, 30 + (i % 2) * 6); }); } else { c.strokeStyle = '#2b2d31'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x, y - 20); c.stroke(); c.fillStyle = '#2b2d31'; c.beginPath(); c.moveTo(x - 9, y - 8); c.lineTo(x + 9, y - 8); c.lineTo(x + 4, y - 22); c.lineTo(x - 4, y - 22); c.fill(); c.fillStyle = '#d7e36a'; c.beginPath(); c.arc(x, y - 6, 3, 0, 7); c.fill(); } };
    const glassT = seed => tex(256, 480, (c, w, h) => { const R = rnd(seed);
      c.fillStyle = '#cfc8b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9966a'; c.fillRect(0, 70, w, 26); c.fillStyle = '#e4e0d2'; c.fillRect(0, 96, w, 40);
      c.fillStyle = '#c9d1cb'; c.fillRect(0, 136, w, h - 136 - 14); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(0, 136, w, 60);
      for (let i = 0; i < 3; i++) stick(c, 40 + R() * (w - 80), h - 16, Math.floor(R() * 2)); if (R() < 0.6) stick(c, 60 + R() * (w - 120), 300, 2);
      c.fillStyle = '#e6893c'; for (let i = 0; i < 2; i++) { const x = R() * w, y = 200 + R() * 200; c.beginPath(); c.ellipse(x - 4, y, 5, 3, 0.6, 0, 7); c.ellipse(x + 4, y, 5, 3, -0.6, 0, 7); c.fill(); }
      c.fillStyle = STEEL; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 14, w, 14); c.fillRect(0, 0, 7, h); c.fillRect(w - 7, 0, 7, h); c.fillRect(0, 62, w, 9); });
    const gpanel = (z0, z1, seed) => wz(0.02, z0, z1, 0.05, 3.05, 1, bas('#ffffff', { map: glassT(seed) }));
    const doorT = tex(512, 600, (c, w, h) => { c.fillStyle = '#cfc8b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9d1cb'; c.fillRect(0, 150, w, h - 150); c.fillStyle = 'rgba(255,255,255,0.2)'; c.fillRect(0, 150, w, 70);
      for (let i = 0; i < 2; i++) { const x = i * 256; c.fillStyle = STEEL; c.fillRect(x, 0, 256, 14); c.fillRect(x, h - 30, 256, 30); c.fillRect(x, 0, 16, h); c.fillRect(x + 240, 0, 16, h); c.fillStyle = '#f3c85a'; c.fillRect(x + (i ? 30 : 170), 180, 56, 40); c.strokeStyle = '#3a3d42'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 30, 300); c.lineTo(x + 226, 300); c.stroke(); stick(c, x + 90, 400, 2); stick(c, x + 150, 400, 2); stick(c, x + 128, h - 34, i); stick(c, x + 60, h - 34, 1); c.fillStyle = '#c98f52'; c.fillRect(i ? 268 : 232, 270, 12, 190); } });
    const sloganT = tex(1024, 220, (c, w, h) => { c.fillStyle = '#3a342c'; c.fillRect(0, 0, w, h); c.fillStyle = '#f0e6c8'; c.fillRect(8, 8, w - 16, h - 16); c.font = '700 52px sans-serif'; c.textBaseline = 'middle'; const put = (parts, x, y) => parts.forEach(p => { c.fillStyle = p[1]; c.fillText(p[0], x, y); x += c.measureText(p[0]).width; }); const k = '#2b2d31';
      put([['“책의 ', k], ['숲', '#3f8f3f'], ['속에서', k]], 70, 70); put([['바른 ', k], ['생각', '#2f6fd0'], ['과 ', k], ['마음', '#e07a1f'], ['을 키워주는 공간”', k]], 110, 150);
      ['#d9534a', '#e6a23c', '#3f7fc9', '#4c9a52', '#d9534a'].forEach((q, i) => { c.fillStyle = q; c.fillRect(870 + i * 20, 150 - i % 2 * 12, 16, 40 + i % 2 * 12); }); });
    const gdoor = zc => { wz(0.025, zc - 1, zc + 1, 0, 2.4, 1, bas('#ffffff', { map: doorT })); wz(0.03, zc - 1.25, zc + 1.25, 2.42, 3.02, 1, bas('#ffffff', { map: sloganT })); mbox(0.03, 3.04, zc - 0.13, 0.07, 3.22, zc + 0.13, '#f4f4ef'); mbox(0.07, 3.07, zc - 0.07, 0.075, 3.19, zc + 0.07, '#2f9e55'); };
    gpanel(5, 6.7, 11); gpanel(6.7, 8.35, 12); gdoor(9.6); gpanel(10.85, 12.4, 13); gpanel(12.4, 14, 14);
    mbox(0, 0, 14, 0.25, LO, 14.6, GREEN);
    [14.6, 16.2, 17.8, 19.4].forEach((z, i) => gpanel(z, z + 1.6, 21 + i));
    gpanel(31, 32.35, 31); gdoor(33.6); gpanel(34.85, 36.6, 33); gpanel(29.6, 31, 34);
    /* 사서 자리 쪽 연두색 벽: 문, 디지털 시계, 냉장고, 휴지통 */
    mbox(0, 0, 1.2, 0.03, 2.1, 2.15, '#e6dcc0'); mbox(0.03, 1.0, 1.3, 0.06, 1.06, 1.38, '#9a9da0'); mbox(0, 2.3, 1.55, 0.05, 2.46, 1.8, '#2f9e55');
    mbox(0.05, 0, 3.2, 0.72, 1.55, 3.85, '#3a3d42'); mbox(0.72, 0.78, 3.2, 0.73, 0.8, 3.85, '#22242a'); mbox(0.05, 0, 3.95, 0.5, 1.0, 4.4, '#eee3c6'); blk(0, 3.1, 0.8, 4.45);
    mbox(0.05, 0, 4.6, 0.4, 0.5, 4.95, '#e3dfd2'); mbox(0, 1.75, 4.55, 0.04, 2.05, 4.85, '#4a433c'); mbox(0.04, 1.8, 4.58, 0.045, 2.0, 4.82, '#f1efe6'); mbox(0, 2.25, 4.62, 0.05, 2.37, 4.74, '#d7332b');

    /* ── 사서 자리(문으로 들어와 왼쪽) ── */
    const signT = tex(512, 200, (c, w, h) => { c.fillStyle = '#5a3d2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ecd9b4'; c.fillRect(10, 10, w - 20, h - 28); c.fillStyle = '#4a3020'; c.font = '700 84px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('대출 · 반납', w / 2, 82); c.font = '500 24px sans-serif'; c.fillText('Lending · Returning', w / 2, 146); });
    plane(1.5, 0.58, 3.6, 2.62, 5.2, 0, new THREE.MeshBasicMaterial({ map: signT, side: THREE.DoubleSide })); [3.15, 4.05].forEach(x => mbox(x - 0.005, 2.9, 5.195, x + 0.005, LO, 5.205, '#8f9296'));
    const infoT = tex(512, 96, (c, w, h) => { c.fillStyle = '#4b4e55'; c.fillRect(0, 0, w, h); c.fillStyle = '#2c2f35'; c.font = '900 44px "Arial Black", Arial, sans-serif'; c.textBaseline = 'middle'; c.fillText('INFORMATION', 24, 40); });
    [[3.6, 5.2], [5.25, 6.85]].forEach((q, i) => { mbox(q[0], 0, 3.2, q[1], 1.12, 3.9, '#d8b684'); mbox(q[0] + 0.04, 0.12, 3.9, q[1] - 0.04, 0.72, 3.905, '#4b4e55'); mbox(q[0] + 0.04, 0, 3.9, q[1] - 0.04, 0.12, 3.905, '#9a9da0'); if (!i) plane(1.5, 0.28, 4.4, 0.6, 3.91, 0, bas('#ffffff', { map: infoT })); });
    mbox(3.7, 1.14, 3.3, 4.35, 1.55, 3.36, '#15171a'); mbox(4.45, 1.14, 3.3, 5.1, 1.58, 3.36, '#15171a'); mbox(3.65, 1.12, 3.7, 4.2, 1.38, 3.72, '#f4f4ef'); mbox(4.28, 1.12, 3.7, 4.72, 1.38, 3.72, '#f3d98a'); mbox(4.8, 1.12, 3.72, 5.15, 1.36, 3.74, '#d8b684'); mbox(4.84, 1.18, 3.74, 5.11, 1.3, 3.745, '#e0362c');
    mbox(5.4, 1.12, 3.68, 5.75, 1.36, 3.7, '#f4f4ef'); mbox(5.85, 1.12, 3.6, 6.3, 1.4, 3.64, '#bcd3ee'); mbox(6.4, 1.14, 3.3, 6.8, 1.45, 3.36, '#15171a'); blk(3.6, 3.1, 6.9, 3.95);
    mbox(2.2, 0.68, 3.3, 3.6, 0.74, 3.95, '#d8b684'); mbox(2.2, 0, 3.3, 2.26, 0.68, 3.95, '#d8b684'); mbox(2.9, 0, 3.35, 3.3, 0.6, 3.8, '#cfa873'); blk(2.2, 3.25, 3.6, 4.0);
    mbox(1.35, 0.62, 3.3, 2.05, 0.66, 3.85, '#8f9296'); mbox(1.35, 0.12, 3.3, 2.05, 0.15, 3.85, '#6d6259'); [[1.37, 3.32], [2.0, 3.32], [1.37, 3.8], [2.0, 3.8]].forEach(q => mbox(q[0], 0.05, q[1], q[0] + 0.03, 0.66, q[1] + 0.03, '#b9bec0')); mbox(1.4, 0.66, 3.34, 2.0, 0.92, 3.8, '#d0303c'); mbox(1.43, 0.9, 3.37, 1.97, 0.925, 3.77, '#a52530'); blk(1.3, 3.25, 2.1, 3.9);
    /* 뒤쪽 수납장, 은색 문, 창 */
    mbox(1.9, 0, 0.05, 2.5, 2.0, 0.5, '#e9dcbc'); mbox(2.6, 0, 0.05, 3.5, 0.95, 0.5, '#e9dcbc'); mbox(4.4, 0, 0.05, 5.9, 2.1, 0.5, '#e9dcbc'); mbox(4.45, 1.5, 0.5, 5.1, 2.05, 0.505, '#f4f4ef'); mbox(5.14, 0.05, 0.5, 5.16, 2.05, 0.505, '#cbb98f'); blk(1.9, 0, 5.9, 0.55);
    mbox(6.3, 0, 0, 7.0, 2.2, 0.03, '#b9bec2'); mbox(6.36, 0.06, 0.03, 6.94, 2.14, 0.035, '#cfd3d6'); mbox(6.6, 1.35, 0.035, 6.7, 1.55, 0.04, '#d7332b');
    const alcW = tex(256, 160, (c, w, h) => { sky(c, w, h); c.fillStyle = '#6f7880'; c.fillRect(120, 30, 136, 130); c.fillStyle = '#a7adb1'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, 0, 8, h); c.fillRect(w - 8, 0, 8, h); c.fillRect(124, 0, 8, h); c.fillStyle = '#d9dde0'; c.fillRect(0, 96, w, 5); c.fillRect(0, 120, w, 5); });
    wz(7.47, 0.6, 3.2, 1.05, 2.45, -1, bas('#ffffff', { map: alcW })); mbox(6.95, 0.72, 0.4, 7.5, 0.78, 3.4, '#f1f1ee'); [0.4, 1.9, 3.36].forEach(z => mbox(6.97, 0, z, 7.48, 0.72, z + 0.04, '#f1f1ee')); blk(6.9, 0.3, 7.5, 3.5);

    /* ── 문 옆(유리벽 앞): 알림판, 우산꽂이, 반납함, 책 소독기, 검색대 ── */
    const noteT = tex(256, 400, (c, w, h) => { c.fillStyle = '#eef0f1'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(150,158,166,0.6)'; for (let y = 10; y < h; y += 9) for (let x = 8; x < w; x += 9) c.fillRect(x, y, 2, 2);
      ['#f3d98a', '#bcd9ee', '#f6c9a8', '#cfe6c0', '#f3d98a'].forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.ellipse(46 + i * 41, 26, 20, 16, 0, 0, 7); c.fill(); }); c.fillStyle = '#2b2d31'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; '도서관알림'.split('').forEach((ch, i) => c.fillText(ch, 46 + i * 41, 27));
      [[16, 60, 100, 76, '#fbf3d6'], [130, 56, 108, 110, '#e7eef6'], [16, 146, 120, 160, '#f6e7c8'], [146, 176, 96, 130, '#dfe9f5'], [16, 316, 120, 60, '#fde9c9']].forEach(q => { c.fillStyle = q[4]; c.fillRect(q[0], q[1], q[2], q[3]); c.fillStyle = 'rgba(60,70,90,0.35)'; for (let y = q[1] + 12; y < q[1] + q[3] - 8; y += 12) c.fillRect(q[0] + 8, y, q[2] - 16, 4); }); });
    plane(1.5, 2.1, 0.55, 1.5, 7.1, Math.PI / 2, bas('#ffffff', { map: noteT })); mbox(0.5, 0.45, 6.33, 0.54, 2.55, 7.87, '#e3e6e8'); [6.38, 7.78].forEach(z => { mbox(0.5, 0, z, 0.54, 0.45, z + 0.04, '#f1f1ee'); mbox(0.3, 0, z, 0.8, 0.04, z + 0.04, '#f1f1ee'); }); blk(0.2, 6.3, 0.85, 7.9);
    const lblT = (txt, bg, fg, w2, h2, px) => tex(w2 || 256, h2 || 96, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = '700 ' + (px || 44) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
    mbox(0.2, 0, 10.75, 0.95, 0.4, 11.55, '#aab0b8'); mbox(0.22, 0.4, 10.78, 0.6, 0.62, 11.52, '#b6bcc4'); ['#5b3f8a', '#e6a23c', '#2b2d31', '#c9603f'].forEach((k, i) => mbox(0.34 + (i % 2) * 0.2, 0.4, 10.9 + i * 0.15, 0.37 + (i % 2) * 0.2, 1.0 + (i % 3) * 0.08, 10.93 + i * 0.15, k)); blk(0.1, 10.7, 1.0, 11.6);
    mbox(0.2, 0, 11.65, 0.85, 0.95, 12.35, '#d9a968'); plane(0.56, 0.3, 0.86, 0.72, 12.0, Math.PI / 2, bas('#ffffff', { map: lblT('도서반납함', '#ffffff', '#1f2a37', 256, 128, 42) })); mbox(0.85, 0.63, 11.82, 0.865, 0.69, 12.18, '#b98346');
    plane(0.6, 1.75, 0.5, 0.92, 12.72, Math.PI / 2, bas('#ffffff', { map: tex(128, 360, (c, w, h) => { c.fillStyle = '#fbeef3'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9534a'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.fillText('도서', w / 2, 40); c.fillStyle = '#2f8f4f'; c.fillText('소독하세요!', w / 2, 72); c.fillStyle = '#e7cfe0'; c.fillRect(14, 130, w - 28, 24); c.fillRect(14, 250, w - 28, 24); c.fillStyle = '#cfd8e6'; for (let i = 0; i < 6; i++) c.fillRect(16 + (i % 3) * 34, 166 + Math.floor(i / 3) * 38, 28, 30); }) }));
    mbox(0.15, 0, 13.05, 0.85, 1.75, 13.75, '#cfe3d9'); mbox(0.85, 1.42, 13.07, 0.86, 1.46, 13.73, '#4a5bf0'); mbox(0.85, 0.9, 13.07, 0.86, 0.94, 13.73, '#4a5bf0'); mbox(0.85, 1.0, 13.2, 0.862, 1.36, 13.6, '#5b6a66'); blk(0.1, 11.6, 0.95, 13.8);
    mbox(0.3, 0.86, 14.75, 1.0, 0.9, 15.55, '#e9dcbc'); mbox(0.45, 0, 14.95, 0.85, 0.86, 15.35, '#f1f1ee'); mbox(0.4, 1.0, 14.85, 0.44, 1.38, 15.45, '#15171a'); mbox(0.4, 0.9, 15.12, 0.46, 1.02, 15.18, '#2b2d31'); plane(0.4, 0.3, 0.27, 1.75, 14.9, Math.PI / 2, bas('#ffffff', { map: lblT('도서 검색대', '#cfe6f3', '#1f2a37', 256, 192, 40) })); blk(0.25, 14.7, 1.05, 15.6);
    /* 가방 보관함: 위 칸은 흰색, 아래 칸은 연두색 */
    const lockT = tex(1024, 180, (c, w, h) => { for (let i = 0; i < 12; i++) { const x = i * (w / 12); c.fillStyle = '#e3c9a0'; c.fillRect(x, 0, w / 12, h); c.fillStyle = '#fbfbf8'; c.fillRect(x + 4, 6, w / 12 - 8, 82); c.fillStyle = '#a9cf5a'; c.fillRect(x + 4, 92, w / 12 - 8, 82); c.fillStyle = '#9a9da0'; c.fillRect(x + 8, 36, 12, 22); c.fillRect(x + 8, 122, 12, 22); c.fillStyle = '#e6a23c'; c.font = '700 13px sans-serif'; c.fillText(String(i + 1), x + w / 24, 20); } });
    mbox(0.08, 0, 15.75, 0.58, 1.02, 20.45, '#e3c9a0'); mbox(0.06, 1.02, 15.72, 0.6, 1.06, 20.48, '#ecd6b0'); plane(4.7, 1.0, 0.585, 0.51, 18.1, Math.PI / 2, bas('#ffffff', { map: lockT })); blk(0, 15.7, 0.62, 20.5);
    plane(0.3, 0.36, 0.59, 0.72, 16.0, Math.PI / 2, bas('#ffffff', { map: lblT('가방 보관함', '#cfe6f3', '#1f2a37', 256, 300, 38) }));

    /* ── 책꽂이 만들기 ── */
    const bookT = (seed, pal) => tex(512, 64, (c, w, h) => { const R = rnd(seed); c.clearRect(0, 0, w, h); let x = 0; while (x < w) { const bw = 5 + R() * 9; if (R() < 0.13) { x += 18 + R() * 50; continue; } const bh = h * (0.72 + R() * 0.28); c.fillStyle = pal[Math.floor(R() * pal.length)]; c.fillRect(x, h - bh, bw - 1, bh); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x + 1, h - 10, bw - 3, 5); x += bw; } });
    const PAL = ['#d9534a', '#e6a23c', '#3f7fc9', '#4c9a52', '#8a5bb0', '#f1e05a', '#f4f4ef', '#2f9aa8', '#e07a9a', '#5b6a8a', '#f08a3c'];
    const bkM = [bookT(3, PAL), bookT(17, PAL), bookT(29, PAL), bookT(41, ['#c63a34', '#d9534a', '#b82f2a']), bookT(53, ['#2f5fc0', '#3f7fc9', '#2a4fa0']), bookT(67, ['#3f8f4f', '#4c9a52', '#f4f4ef', '#8a8f96'])].map(t => new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.5 }));
    let bi = 0; const books = (len, x, y, z, ry, k) => plane(len, 0.27, x, y + 0.135, z, ry, bkM[k == null ? (bi++) % 3 : k]);
    /* 낮은 책꽂이(옆판 색이 칸마다 다름). ax가 'x'면 동서로, 'z'면 남북으로 길다 */
    const lowShelf = (a0, a1, c, ax, cols, h, dep, lab, fill) => {
      h = h || 1.2; dep = dep || 0.36; const n = cols.length, bw = (a1 - a0) / n, B = (p0, y0, q0, p1, y1, q1, k) => ax === 'x' ? mbox(p0, y0, q0, p1, y1, q1, k) : mbox(q0, y0, p0, q1, y1, p1, k);
      for (let i = 0; i < n; i++) { const s = a0 + i * bw; B(s, 0, c - dep / 2 - 0.02, s + 0.03, h + 0.06, c + dep / 2 + 0.02, cols[i]); B(s + bw - 0.03, 0, c - dep / 2 - 0.02, s + bw, h + 0.06, c + dep / 2 + 0.02, cols[i]);
        const lv = h > 1.3 ? [0.06, 0.42, 0.78, 1.14, h - 0.03] : [0.06, 0.44, 0.82, h - 0.03]; lv.forEach(y => B(s + 0.03, y, c - dep / 2, s + bw - 0.03, y + 0.03, c + dep / 2, WOODL)); B(s + 0.03, 0.06, c - 0.01, s + bw - 0.03, h, c + 0.01, '#ead6b2');
        lv.slice(1, -1).forEach((y, j) => { if (fill === 0 || (fill === 1 && j === 0 && i % 2)) return; [-1, 1].forEach(sd => { if (ax === 'x') books(bw - 0.1, s + bw / 2, y + 0.03, c + sd * (dep / 2 - 0.03), sd > 0 ? 0 : Math.PI); else books(bw - 0.1, c + sd * (dep / 2 - 0.03), y + 0.03, s + bw / 2, sd > 0 ? Math.PI / 2 : -Math.PI / 2); }); }); }
      if (ax === 'x') blk(a0, c - dep / 2 - 0.03, a1, c + dep / 2 + 0.03); else blk(c - dep / 2 - 0.03, a0, c + dep / 2 + 0.03, a1);
      if (lab) { const t = bas('#ffffff', { map: lblT(lab[0], '#fdf6d8', '#1f2a37', 256, 120, 50) }); if (ax === 'x') plane(dep * 0.8, 0.17, a0 - 0.005, h - 0.2, c, -Math.PI / 2, t); else plane(dep * 0.8, 0.17, c, h - 0.2, lab[1] > 0 ? a1 + 0.005 : a0 - 0.005, lab[1] > 0 ? 0 : Math.PI, t); }
    };
    const YEL = '#f1e083', MINT = '#c6e2bd', SKY = '#bfe0ea';
    /* 문 앞 그림책 책꽂이 세 줄(옆판이 문 쪽을 본다) */
    lowShelf(3.3, 5.7, 8.0, 'x', [YEL, YEL], 1.2, 0.36, ['그림책'], 1); lowShelf(3.6, 6.0, 9.7, 'x', [MINT, MINT], 1.2, 0.36, ['800 문학'], 1); lowShelf(3.3, 5.7, 11.4, 'x', [YEL, YEL], 1.2, 0.36, ['그림책'], 1);
    /* 서고 앞과 기둥 옆의 만화책 책꽂이 */
    lowShelf(15.4, 18.1, 9.4, 'z', [SKY, YEL, MINT], 1.25, 0.36, ['학습만화', -1]); lowShelf(22.6, 25.3, 7.4, 'z', [SKY, YEL, MINT], 1.25, 0.36, ['학습만화', 1]);
    /* 영어 벽 아래 잡지 진열 책꽂이 */
    mbox(7.9, 0, 6.05, 9.0, 1.85, 6.4, '#e9dcbc'); [0.15, 0.55, 0.95, 1.35].forEach((y, i) => { mbox(7.95, y, 6.4, 8.95, y + 0.02, 6.47, '#d9c8a0'); ['#f08a3c', '#3f7fc9', '#e6d23c', '#4c9a52', '#d9534a'].forEach((k, j) => mbox(7.98 + j * 0.195, y + 0.02, 6.4, 8.15 + j * 0.195, y + 0.34, 6.43, PAL[(i * 3 + j * 2) % PAL.length])); });
    mbox(9.05, 0, 6.05, 10.3, 1.0, 6.45, '#e9dcbc'); books(1.15, 9.67, 0.1, 6.46, 0, 0); ['#f6c9a8', '#bfe0ea', '#f3d98a', '#e7c0d8'].forEach((k, j) => mbox(9.1 + j * 0.3, 0.62, 6.42, 9.36 + j * 0.3, 0.98, 6.46, k)); blk(7.9, 6, 10.3, 6.5);
    /* 흰 철제 서가: 동서로 긴 양면 서가가 남쪽으로 여러 줄. 서쪽 옆판에 분류 표지 */
    const endT = lines => tex(160, 512, (c, w, h) => { c.fillStyle = '#f4f6f6'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe0e8'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = 'rgba(255,255,255,0.55)'; for (let y = 12; y < h - 10; y += 7) c.fillRect(8, y, w - 16, 2);
      c.fillStyle = '#f3c85a'; c.fillRect(34, 20, w - 68, 44); c.fillStyle = '#2b2d31'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('조용히 말하기', w / 2, 43);
      const bh = 26 + lines.length * 30; c.fillStyle = '#ffffff'; c.fillRect(14, 84, w - 28, bh); c.strokeStyle = '#2b7f86'; c.lineWidth = 3; c.strokeRect(14, 84, w - 28, bh); c.fillStyle = '#1f2a37'; c.font = '700 ' + (lines.some(s => s.length > 7) ? 17 : 21) + 'px sans-serif'; lines.forEach((s, i) => c.fillText(s, w / 2, 84 + 28 + i * 30));
      c.fillStyle = '#e7f0f6'; c.fillRect(26, 250, w - 52, 120); c.fillStyle = 'rgba(60,90,120,0.4)'; for (let y = 262; y < 360; y += 12) c.fillRect(34, y, w - 68, 5); });
    const ROWS = [['추천도서', 'job 직업', '영어(원서)', '시리즈/전집'], ['900 역사', '신간도서'], ['800 문학'], ['800 문학'], ['400 자연과학', '500 기술과학', '600 예술', '700 언어'], ['000 총류', '100 철학', '200 종교', '300 사회과학'], ['교사/어른용'], ['참고도서', '온책읽기']];
    const RX0 = 10.6, RX1 = 15.2, RH = 2.0;
    ROWS.forEach((lab, r) => { const zc = 14.9 + r * 1.9, d = 0.3;
      mbox(RX0, 0, zc - d - 0.02, RX0 + 0.04, RH, zc + d + 0.02, '#f4f6f6'); mbox(RX1 - 0.04, 0, zc - d - 0.02, RX1, RH, zc + d + 0.02, '#f4f6f6');
      plane(0.6, RH - 0.06, RX0 - 0.005, RH / 2, zc, -Math.PI / 2, bas('#ffffff', { map: endT(lab) }));
      for (let i = 1; i < 5; i++) { const x = RX0 + i * 0.92; mbox(x - 0.015, 0, zc - d, x + 0.015, RH, zc + d, '#f4f6f6'); }
      [0.12, 0.5, 0.88, 1.26, 1.64].forEach((y, j) => { mbox(RX0, y, zc - d, RX1, y + 0.025, zc + d, '#f4f6f6'); const k = r === 7 ? [3, 5, 0, 4, 4][j] : (r === 2 && j < 2 ? 3 : null); if ((r + j) % 5 === 4) return; books(RX1 - RX0 - 0.1, (RX0 + RX1) / 2, y + 0.025, zc + d - 0.02, 0, k); books(RX1 - RX0 - 0.1, (RX0 + RX1) / 2, y + 0.025, zc - d + 0.02, Math.PI, k); });
      mbox(RX0, RH - 0.03, zc - d, RX1, RH, zc + d, '#f4f6f6'); mbox(RX0, 0.11, zc - 0.005, RX1, RH, zc + 0.005, '#eef1f1'); blk(RX0, zc - d - 0.03, RX1, zc + d + 0.03);
      if (r < 7) mbox(RX0 + 0.3, RH + 0.02, zc, RX0 + 0.33, RH + 0.05, zc + 1.9, '#f4f6f6'); });
    plane(0.5, 0.3, 11.2, RH + 0.18, 14.9 + 7 * 1.9, 0, new THREE.MeshBasicMaterial({ map: lblT('참고도서', '#f6e27a', '#1f2a37', 256, 150, 56), side: THREE.DoubleSide }));
    /* 반원 책꽂이: 두 개가 붙어 둥근 모양 */
    const roundShelf = (cx, cz, r, a0, cols, full) => { const th = Math.PI;
      [0.06, 0.45, 0.84, 1.2].forEach((y, j) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.035, 28, 1, false, a0, th), K.M(WOODL)); m.position.set(cx, y, cz); g.add(m);
        if (j < 3 && (full || j > 0)) { const b = new THREE.Mesh(new THREE.CylinderGeometry(r - 0.04, r - 0.04, 0.27, 28, 1, true, a0 + 0.08, th - 0.16), bkM[(bi++) % 3]); b.position.set(cx, y + 0.16, cz); g.add(b); } });
      const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.45, 1.2, 16, 1, false, a0, th), K.M('#ead6b2')); core.position.set(cx, 0.6, cz); g.add(core);
      for (let i = 0; i <= 3; i++) { const a = a0 + th * i / 3, m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.28, r * 0.56), K.M(cols[i % cols.length])); m.position.set(cx + Math.sin(a) * r * 0.72, 0.64, cz + Math.cos(a) * r * 0.72); m.rotation.y = a; g.add(m); } };
    roundShelf(3.9, 16.3, 1.3, 0, [MINT, SKY, MINT, MINT], true); roundShelf(3.9, 16.3, 1.3, Math.PI, [YEL, MINT, SKY, YEL], true); blk(2.6, 15.0, 5.2, 17.6);
    roundShelf(3.7, 19.4, 1.15, Math.PI / 2, [YEL, YEL, SKY, YEL], false); blk(2.55, 18.25, 3.75, 20.55);
    plane(0.34, 0.5, 3.9, 1.5, 16.3, Math.PI * 0.75, new THREE.MeshBasicMaterial({ map: lblT('800 문학', '#dfeaf2', '#c0392b', 200, 300, 40), side: THREE.DoubleSide }));
    /* 대출증 보관함 탁자와 북트럭 */
    mbox(1.7, 0.72, 12.6, 4.1, 0.76, 13.4, '#ead6b2'); [[1.78, 12.66], [4.0, 12.66], [1.78, 13.3], [4.0, 13.3]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.05, 0.72, q[1] + 0.05, '#f4f4ef'));
    [1.95, 2.75].forEach((x, k) => { ['#bfe0ea', '#f1e083', '#e7c0d8', '#cfe6c0'].forEach((cc, i) => mbox(x + i * 0.17, 0.76, 12.8 + (i % 2) * 0.12, x + i * 0.17 + 0.14, 0.9 + (i % 2) * 0.06, 12.9 + (i % 2) * 0.12, cc)); mbox(x, 0.9, 13.08, x + 0.66, 1.3, 13.1, '#cfe6f3'); }); mbox(3.55, 0.76, 12.75, 4.0, 0.86, 13.1, '#9cc7e6'); blk(1.7, 12.55, 4.1, 13.45);
    const truck = (x, z) => { mbox(x, 0.1, z, x + 0.03, 1.15, z + 0.75, '#e3c9a0'); mbox(x + 0.42, 0.1, z, x + 0.45, 1.15, z + 0.75, '#e3c9a0'); [0.15, 0.6].forEach(y => mbox(x, y, z, x + 0.45, y + 0.03, z + 0.75, '#e3c9a0')); [[0, 0], [0.4, 0], [0, 0.7], [0.4, 0.7]].forEach(q => mbox(x + q[0], 0, z + q[1], x + q[0] + 0.05, 0.1, z + q[1] + 0.05, '#6d7278')); blk(x - 0.02, z - 0.02, x + 0.47, z + 0.77); };
    truck(4.5, 12.6); truck(16.4, 30.4);

    /* ── 영어 벽 앞(높은 천장): 육각 소파와 둥근 탁자, 팔걸이 의자 ── */
    const hexG = new THREE.CylinderGeometry(0.62, 0.62, 0.42, 6);
    [[10.4, 8.2, '#3f5f9a'], [11.45, 8.8, '#efe6c4'], [11.45, 10.0, '#d8343f'], [12.5, 10.6, '#efe6c4'], [12.5, 9.4, '#3f5f9a'], [13.55, 10.0, '#efe6c4'], [10.4, 9.4, '#efe6c4'], [13.55, 11.2, '#3f5f9a']].forEach(q => { const m = new THREE.Mesh(hexG, K.M(q[2])); m.position.set(q[0], 0.21, q[1]); m.rotation.y = Math.PI / 6; g.add(m); });
    blk(9.8, 7.6, 14.2, 11.8);
    const armchair = (x, z, ry, col) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s); const b = (x0, y0, z0, x1, y1, z1, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), K.M(k)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); s.add(m); };
      b(-0.26, 0.36, -0.24, 0.26, 0.46, 0.24, col); b(-0.28, 0.46, -0.28, 0.28, 0.82, -0.2, col); b(-0.3, 0.46, -0.24, -0.24, 0.66, 0.2, col); b(0.24, 0.46, -0.24, 0.3, 0.66, 0.2, col); [[-0.24, -0.22], [0.22, -0.22], [-0.24, 0.2], [0.22, 0.2]].forEach(q => b(q[0], 0, q[1], q[0] + 0.02, 0.36, q[1] + 0.02, '#1b1c1f')); };
    const cafe = (x, z, cols, wood) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), K.M(wood ? '#d9b684' : '#f1f1ee')); t.position.set(x, 0.72, z); g.add(t); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.7, 10), K.M(wood ? '#1b1c1f' : '#e3e3df')); p.position.set(x, 0.35, z); g.add(p); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 18), K.M(wood ? '#1b1c1f' : '#e3e3df')); f.position.set(x, 0.015, z); g.add(f);
      cols.forEach((k, i) => { const a = Math.PI / 4 + i * Math.PI / 2; armchair(x + Math.sin(a) * 0.82, z + Math.cos(a) * 0.82, a + Math.PI, k); }); blk(x - 1.05, z - 1.05, x + 1.05, z + 1.05); };
    cafe(11.6, 7.0 + 0.3, ['#5a8fb5', '#e6a82e', '#efe6d0', '#5a8fb5'], false); cafe(15.6, 8.0, ['#6b7f58', '#efe6d0', '#5a8fb5', '#e6a82e'], true); cafe(15.8, 11.2, ['#e6a82e', '#6b7f58', '#efe6d0', '#5a8fb5'], true);

    /* ── 굵은 연두 둥근 기둥과 바닥 카펫, 둥근 방석 의자 ── */
    const colG = new THREE.CylinderGeometry(0.46, 0.46, LO, 24), cpG = new THREE.CircleGeometry(1.45, 32), cpM = K.M('#4b4d52');
    [[8.5, 14.6], [8.5, 20.6], [8.5, 26.6], [8.5, 31.6]].forEach((q, i) => { const m = new THREE.Mesh(colG, K.M(LIME)); m.position.set(q[0], LO / 2, q[1]); g.add(m); const c = new THREE.Mesh(cpG, cpM); c.rotation.x = -Math.PI / 2; c.position.set(q[0], 0.006, q[1]); g.add(c); blk(q[0] - 0.46, q[1] - 0.46, q[0] + 0.46, q[1] + 0.46);
      if (i < 3) [['#b8b455', 0.95, 0.3], [i ? '#e0703a' : '#7a6a5c', -0.2, 1.0]].forEach(p => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.4, 16), K.M(p[0])); s.position.set(q[0] + p[1], 0.2, q[1] + p[2]); g.add(s); blk(q[0] + p[1] - 0.3, q[1] + p[2] - 0.3, q[0] + p[1] + 0.3, q[1] + p[2] + 0.3); }); });
    mbox(8.9, 3.0, 14.9, 9.1, 3.2, 15.1, '#f4f4ef');

    /* ── 창가의 높은 바 탁자와 높은 의자 ── */
    mbox(16.95, 1.02, 13.6, 17.55, 1.06, 30.0, '#d9b684'); for (let z = 13.7; z < 30; z += 2.3) { mbox(16.98, 0, z, 17.02, 1.02, z + 0.04, '#1b1c1f'); mbox(17.48, 0, z, 17.52, 1.02, z + 0.04, '#1b1c1f'); } blk(16.9, 13.55, 17.6, 30.05);
    for (let z = 14.2; z < 29.8; z += 1.05) { mbox(16.42, 0.7, z - 0.18, 16.8, 0.76, z + 0.18, '#2f6fc0'); mbox(16.4, 0.76, z - 0.18, 16.44, 1.05, z + 0.18, '#d9b684'); [[16.44, -0.16], [16.76, -0.16], [16.44, 0.14], [16.76, 0.14]].forEach(q => mbox(q[0], 0, z + q[1], q[0] + 0.02, 0.7, z + q[1] + 0.02, '#f1f1ee')); }
    blk(16.38, 14.0, 16.9, 29.9);

    /* ── 계단식 자리(무지개 방석)와 3층으로 가는 계단 ── */
    const SZ0 = 21, SZ1 = 28.2, TN = 12, TD = (SZ1 - SZ0) / TN, SX = 4.2, STX = 5.7, RB = ['#d8343f', '#f1c93a', '#f08a3c', '#4c9a52', '#b889c9', '#3f7fc9', '#6fbf5a', '#d8343f', '#f08a3c', '#f1c93a', '#e89ab5', '#5aa7d9'];
    for (let k = 1; k <= TN; k++) { const z = SZ0 + (k - 1) * TD; mbox(0.03, 0.3 * (k - 1), z, SX, 0.3 * k, SZ1 - 0.04, k % 2 ? '#a87748' : '#996a3f'); mbox(0, 0.3 * k - 0.3, z - 0.004, SX, 0.3 * k, z, k % 2 ? '#8f6238' : '#a06f42'); if (k < TN) mbox(0.05, 0.3 * k, z + 0.02, SX - 0.05, 0.3 * k + 0.05, z + 0.3, RB[k - 1]); }
    for (let k = 1; k <= 24; k++) { const z = SZ0 + (k - 1) * 0.3; mbox(SX, 0.15 * (k - 1), z, STX - 0.04, 0.15 * k, SZ1 - 0.04, '#a87748'); mbox(SX + 0.04, 0.15 * k, z, STX - 0.04, 0.15 * k + 0.004, z + 0.05, '#f1efe6'); }
    mbox(SX + 0.1, 0, 20.55, STX - 0.1, 0.005, 20.9, '#e6c21c');
    const quad = (pts, mat) => { const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute([].concat(pts[0], pts[1], pts[2], pts[0], pts[2], pts[3]), 3)); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, mat); g.add(m); return m; };
    const mGd = new THREE.MeshLambertMaterial({ color: GREEN, side: THREE.DoubleSide }), glassM = new THREE.MeshBasicMaterial({ color: '#cfe6ea', transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false });
    quad([[STX, 0, SZ0], [STX, 0, SZ1], [STX, 3.6, SZ1], [STX, 0, SZ0]], mGd);
    const slope = (x, y0, th, k) => { const len = Math.hypot(SZ1 - SZ0, 3.6), m = new THREE.Mesh(new THREE.BoxGeometry(th, th, len), K.M(k)); m.position.set(x, 1.8 + y0, (SZ0 + SZ1) / 2); m.rotation.x = -Math.atan2(3.6, SZ1 - SZ0); g.add(m); };
    slope(STX + 0.01, 0.06, 0.14, '#a87748'); slope(STX, 1.05, 0.05, STEEL); slope(SX, 1.05, 0.05, STEEL);
    quad([[STX, 0.15, SZ0], [STX, 3.75, SZ1], [STX, 4.6, SZ1], [STX, 1.0, SZ0]], glassM);
    for (let i = 0; i <= 6; i++) { const z = SZ0 + i * 1.2, y = (z - SZ0) / (SZ1 - SZ0) * 3.6; mbox(STX - 0.02, y, z - 0.02, STX + 0.02, y + 1.05, z + 0.02, STEEL); mbox(SX - 0.02, y, z - 0.02, SX + 0.02, y + 1.05, z + 0.02, STEEL); }
    /* 계단 옆 연두색 벽의 나무 안내판 */
    const brdT = t => tex(200, 256, (c, w, h) => { c.fillStyle = '#5a3d2a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ecd9b4'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#3a2a1c'; c.fillRect(8, 8, w - 16, 44); c.fillStyle = '#ecd9b4'; c.font = '700 19px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, w / 2, 31); c.fillStyle = 'rgba(70,45,25,0.45)'; for (let y = 70; y < h - 20; y += 16) c.fillRect(20, y, w - 40, 6); });
    wz(STX + 0.03, 25.55, 26.45, 1.05, 2.2, 1, bas('#ffffff', { map: brdT('청구기호 보는 법') })); wz(STX + 0.03, 26.6, 27.5, 1.05, 2.2, 1, bas('#ffffff', { map: brdT('도서관 이용 시 주의사항') })); mbox(STX, 0, SZ0, STX + 0.02, 0.1, SZ1, '#b98a58');
    /* 계단 위쪽 뚫린 곳 둘레: 3층 난간과 동물 그림 현수막 */
    wx(20.5, 0, STX, LO, HI, 1, mW); wz(STX + 0.2, 20.5, SZ1, LO, HI, -1, lam('#e3e6e1')); mbox(STX - 0.02, LO - 0.02, 20.5, STX + 0.25, 3.9, SZ1, WHITE);
    quad([[STX, 3.9, 20.5], [STX, 3.9, SZ1 - 0.02], [STX, 4.95, SZ1 - 0.02], [STX, 4.95, 20.5]], glassM); mbox(STX - 0.02, 4.95, 20.5, STX + 0.02, 5.0, SZ1, STEEL);
    wx(SZ1 + 0.4, 0, STX, 3.6, HI, -1, lam('#2c2f35')); mbox(0, 4.6, SZ1 - 0.03, STX, 4.65, SZ1 + 0.03, '#1b1c1f'); for (let x = 0.1; x < STX; x += 0.9) mbox(x, 3.6, SZ1 - 0.02, x + 0.03, 4.6, SZ1 + 0.02, '#1b1c1f');
    const banT = tex(768, 200, (c, w, h) => { c.fillStyle = '#cfe6f3'; c.fillRect(0, 0, w, h); ['#f6e3c0', '#f3c9a0', '#f6e3c0', '#f3b97a', '#f6e3c0'].forEach((k, i) => { const x = 120 + i * 132; c.fillStyle = k; c.beginPath(); c.arc(x, 78, 44, 0, 7); c.fill(); c.beginPath(); c.ellipse(x - 26, 30, 10, i % 2 ? 14 : 26, -0.2, 0, 7); c.ellipse(x + 26, 30, 10, i % 2 ? 14 : 26, 0.2, 0, 7); c.fill(); c.fillStyle = ['#e8a2b0', '#f1c93a', '#e8a2b0', '#f1c93a', '#9cc7e6'][i]; c.fillRect(x - 40, 96, 80, 44); c.fillStyle = '#2b2d31'; c.beginPath(); c.arc(x - 14, 74, 3.5, 0, 7); c.arc(x + 14, 74, 3.5, 0, 7); c.fill(); });
      c.fillStyle = '#2b2d31'; c.fillRect(60, 152, w - 120, 38); c.fillStyle = '#fff'; c.font = '700 24px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("화성바른초등학교 '바른숲도서관'", w / 2, 172); });
    wx(SZ1 - 0.04, 0.4, 4.4, 3.68, 4.6, -1, bas('#ffffff', { map: banT }));
    wz(0.02, 21, 28, 4.3, 6.4, 1, bas('#ffffff', { map: fro }));
    /* 계단 뒤(모둠 책상 구역에서 보이는 면): 연두색 벽과 문 */
    wx(SZ1, 0, STX, 0, LO, 1, mG); mbox(3.9, 0, SZ1, 4.8, 2.1, SZ1 + 0.03, '#e6dcc0'); mbox(4.62, 1.0, SZ1 + 0.03, 4.7, 1.06, SZ1 + 0.06, '#9a9da0');
    wz(STX, SZ1 - 0.01, SZ1, 0, LO, 1, mG);

    /* ── 가장 안쪽 모둠 책상 구역: 책상 2개씩 붙인 모둠, TV, 교탁, 화이트보드 ── */
    const CH = '#9fb9c4';
    const group = (x, z) => { mbox(x - 0.6, 0.7, z - 0.6, x + 0.6, 0.735, z + 0.6, '#ead6b2'); mbox(x - 0.004, 0.7, z - 0.6, x + 0.004, 0.737, z + 0.6, '#cdb78f'); [[-0.55, -0.55], [0.5, -0.55], [-0.55, 0.5], [0.5, 0.5], [-0.05, -0.55], [-0.05, 0.5]].forEach(q => mbox(x + q[0], 0, z + q[1], x + q[0] + 0.045, 0.7, z + q[1] + 0.045, '#c9cdd0'));
      [[-0.3, -1], [0.3, -1], [-0.3, 1], [0.3, 1]].forEach(q => { const cx = x + q[0], cz = z + q[1] * 0.78; mbox(cx - 0.2, 0.4, cz - 0.2, cx + 0.2, 0.44, cz + 0.2, CH); mbox(cx - 0.2, 0.5, cz + q[1] * 0.17, cx + 0.2, 0.8, cz + q[1] * 0.2, CH); [[-0.19, -0.19], [0.17, -0.19], [-0.19, 0.17], [0.17, 0.17]].forEach(l => mbox(cx + l[0], 0, cz + l[1], cx + l[0] + 0.02, 0.4, cz + l[1] + 0.02, '#c9cdd0')); });
      blk(x - 0.62, z - 1.0, x + 0.62, z + 1.0); };
    [4.2, 7.3, 10.4, 13.5].forEach(x => { group(x, 37.6); if (x > 5) group(x, 34.9); }); group(4.2, 34.9);
    mbox(0, 1.35, 37.0, 0.07, 2.3, 38.7, '#15171a'); mbox(0.07, 1.39, 37.04, 0.075, 2.26, 38.66, '#23262b');
    mbox(0.15, 0, 37.2, 0.75, 0.95, 38.4, '#e9dcbc'); mbox(0.35, 0.95, 37.5, 0.4, 1.3, 38.1, '#15171a'); blk(0.1, 37.15, 0.8, 38.45);
    mbox(0.6, 0, D - 0.03, 1.5, 2.1, D, '#e6dcc0'); mbox(0.7, 1.0, D - 0.06, 0.78, 1.06, D - 0.03, '#9a9da0');
    { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 20), K.M('#ead6b2')); t.position.set(0.9, 0.72, 36.2); g.add(t); mbox(0.86, 0, 36.16, 0.94, 0.7, 36.24, '#9a9da0'); blk(0.5, 35.8, 1.3, 36.6); }
    mbox(0.3, 0.9, 28.9, 0.34, 1.95, 30.3, '#6d6259'); mbox(0.34, 0.94, 28.94, 0.345, 1.91, 30.26, '#fbfbf8'); [28.95, 30.2].forEach(z => { mbox(0.3, 0, z, 0.34, 0.9, z + 0.04, '#f1f1ee'); mbox(0.1, 0, z, 0.6, 0.04, z + 0.04, '#f1f1ee'); }); blk(0.05, 28.85, 0.65, 30.35);
    plane(0.3, 0.22, 8.5 + 0.47, 1.9, 31.6, Math.PI / 2, bas('#ffffff', { map: lblT('책 정리', '#fdf0d0', '#c0392b', 200, 150, 44) }));

    /* 계단식 자리를 오르내릴 수 있도록 바닥 높이를 알려 준다 */
    const floorY = (x, z) => { if (z < SZ0 || z > SZ1 || x > STX) return 0; if (x <= SX) return 0.3 * Math.min(TN, Math.floor((z - SZ0) / TD) + 1); return (z - SZ0) / (SZ1 - SZ0) * 3.6; };
    /* 사서 자리 옆 바깥은 막아 둔다(영어 벽 뒤) */
    blk(7.5, 0, W, 6);
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.86)); const sun = new THREE.DirectionalLight(0xffffff, 0.26); sun.position.set(8, 10, -4); g.add(sun);
    return {
      name: '바른숲도서관', group: g, size: { w: W, d: D, h: HI }, spawn: { x: 1.3, z: 9.6, yaw: -Math.PI / 2 }, blocks, pad: 0.16, floorY,
      spots: [[1.3, 9.6, -Math.PI / 2], [4.6, 6.4, 0.25], [12.5, 12.4, 0.15], [13.5, 6.9, Math.PI], [1.6, 14.3, Math.PI], [2.2, 27.9, 0], [15.9, 30.6, 0.12], [9.6, 16.4, -Math.PI / 2], [12.5, 36.2, Math.PI / 2], [2.4, 32.5, -2.2]],
      doors: [{ x: 0, z: 9.6, n: '유리문' }], dispose: () => { }
    };
  }

  /* ───────── 놀이체육실 1, 2 ─────────
     구조는 같고 벽 보호 매트 색만 다르다(1은 회색, 2는 초록). 동=복도 쪽(큰 앞문, 창 3개, 뒷문), 서=바깥 창, 남=연두색 벽, 북=흰 벽 */
  function playroom(THREE, no) {
    const M = no === 3, DN = no === 4; /* 4는 무용실: 보호 매트가 없고 한쪽 끝 벽에 큰 거울 */
    /* 3은 다목적실: 더 넓고 나무 무늬 바닥, 매트 색이 세 가지 */
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = M || DN ? 9 : 8.5, D = DN ? 18 : M ? 16 : 12, H = 2.9, blocks = [];
    const FZ = DN ? 2.1 : M ? 14.1 : 9.9, WN = DN ? [5.65, 12.25] : M ? [4.55, 10.15] : [5.12], WW = M || DN ? 3.9 : 3.36, BZ = DN ? 15.8 : M ? 1.4 : 1.75, OW = DN ? [[1.0, 4.4], [5.4, 8.2], [10.0, 12.6], [13.2, 15.8]] : M ? [[0.6, 2.6], [4.6, 7.9], [9.0, 11.6], [13.0, 15.4]] : [[6.2, 8.7], [9.1, 11.7]], MX0 = 1.6, MX1 = 7.4, MY1 = 2.35, DARK = '#3d4250', PC2 = '#c9c189';
    const PC = no === 1 ? '#8f9297' : M ? '#86ab52' : '#6c9d34', CR = '#f1ecd2', WHITE = '#f3f2ec', LIME = '#a8cf62', WOOD = '#c59b6c', WOOD2 = '#b08652';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    /* 바닥(회청색 매트 바닥)과 천장 */
    let ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#8c949c'; c.fillRect(0, 0, w, h); const gr = c.createRadialGradient(128, 128, 10, 128, 128, 180); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,66,74,0.22)'; c.lineWidth = 1.5; c.strokeRect(0.75, 0.75, w - 1.5, h - 1.5); }, W / 2.1, D / 2);
    if (M || DN) ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#dcbb8c'; c.fillRect(0, 0, w, h); const R = rnd(13); for (let x = 0; x < w; x += 32) { const off = Math.floor(R() * 120); for (let y = -off; y < h; y += 128) { const t = R(); c.fillStyle = t < 0.4 ? 'rgba(120,80,30,0.09)' : t < 0.75 ? 'rgba(255,240,210,0.15)' : 'rgba(0,0,0,0)'; c.fillRect(x, y, 31, 127); c.fillStyle = 'rgba(110,75,30,0.2)'; c.fillRect(x, y + 127, 31, 1); } c.fillStyle = 'rgba(110,75,30,0.2)'; c.fillRect(x + 31, 0, 1, h); } }, W / 1.6, D / 2.4);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f0eee6'; c.fillRect(0, 0, w, h); const R = rnd(9); c.fillStyle = 'rgba(110,105,90,0.5)'; for (let i = 0; i < 110; i++) c.fillRect(R() * w, R() * h, 2.5, 1.5); c.strokeStyle = 'rgba(150,145,130,0.45)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const lm = bas('#fffef6'); [1.6, 4.25, 6.9].forEach(x => (DN ? [1.5, 4.5, 7.5, 10.5, 13.5, 16.5] : M ? [1.5, 4.5, 7.5, 10.5, 13.5] : [1.5, 4.5, 7.5, 10.5]).forEach(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 1.2), lm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.012, z); g.add(m); }));
    [[4.25, 3], [4.25, 9]].forEach(q => { mbox(q[0] - 0.42, H - 0.05, q[1] - 0.42, q[0] + 0.42, H, q[1] + 0.42, '#f6f6f2'); mbox(q[0] - 0.25, H - 0.055, q[1] - 0.25, q[0] + 0.25, H - 0.05, q[1] + 0.25, '#c9ccc8'); });
    /* 벽 */
    const mW = lam(WHITE);
    if (DN) { plane(MX0, H, MX0 / 2, H / 2, 0, 0, mW); plane(W - MX1, H, (MX1 + W) / 2, H / 2, 0, 0, mW); plane(MX1 - MX0, H - MY1, (MX0 + MX1) / 2, (H + MY1) / 2, 0, 0, mW); plane(MX1 - MX0, 0.1, (MX0 + MX1) / 2, 0.05, 0, 0, mW); } else plane(W, H, W / 2, H / 2, 0, 0, mW);
    plane(W, H, W / 2, H / 2, D, Math.PI, lam(M || DN ? DARK : LIME)); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, mW); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, mW);
    if (!M && !DN) plane(0.8, H - 1.8, W - 0.01, (H + 1.8) / 2, 8.0, -Math.PI / 2, lam('#bfe3c4'));
    /* 벽 보호 매트: 아래는 키 큰 판, 위는 낮은 판. 색을 엇갈리게 붙인다. k는 벽(N,S,W,E), rows는 줄 수 */
    const LOW = 1.25, TOP = 1.8, T = 0.06;
    const pads = (k, a0, a1, rows, par) => { if (DN) return; const n = Math.max(1, Math.round((a1 - a0) / 0.62)), pw = (a1 - a0) / n;
      for (let i = 0; i < n; i++) for (let r = rows === 3 ? 1 : 0; r < (rows === 1 ? 1 : 2); r++) { const s = a0 + i * pw, e = s + pw - 0.008, y0 = r ? LOW + 0.008 : 0.02, y1 = r ? TOP : LOW, col = M ? [PC, PC2, CR][(i + r * 2 + (par || 0)) % 3] : ((i + r + (par || 0)) % 2 ? PC : CR);
        if (k === 'N') mbox(s, y0, 0, e, y1, T, col); else if (k === 'S') mbox(s, y0, D - T, e, y1, D, col); else if (k === 'W') mbox(0, y0, s, T, y1, e, col); else mbox(W - T, y0, s, W, y1, e, col); } };
    /* 기둥: 아래는 크림색 매트, 위쪽 띠는 색 매트 */
    const pillar = (x0, z0, x1, z1) => { mbox(x0, 0, z0, x1, H, z1, WHITE); mbox(x0 - 0.05, 0.02, z0 - 0.05, x1 + 0.05, LOW, z1 + 0.05, CR); mbox(x0 - 0.05, LOW + 0.008, z0 - 0.05, x1 + 0.05, TOP, z1 + 0.05, PC); blocks.push([x0 - 0.05, z0 - 0.05, x1 + 0.05, z1 + 0.05]); };
    pads('N', 0, W, 2, 0); pads('S', 0, W, 2, 1);
    if (M) { pads('W', 0, D, 1, 0); [[0, 0.6], [2.6, 4.6], [11.6, 13.0], [15.4, D]].forEach((q, i) => pads('W', q[0], q[1], 3, i)); } else if (!DN) { pads('W', 0, 6.0, 2, 0); pads('W', 6.0, D, 1, 1); mbox(0, LOW + 0.008, 8.75, T, TOP, 9.05, PC); }
    if (M) { pads('E', 0, 0.45, 2, 1); pads('E', 2.35, 7.0, 1, 0); pads('E', 7.7, 12.6, 1, 1); pads('E', 15.6, D, 2, 0); } else { pads('E', 0, 0.25, 2, 1); pads('E', 3.25, 6.9, 1, 0); pads('E', 7.6, 8.4, 2, 1); pads('E', 11.4, D, 2, 0); }
    if (M) { pillar(W - 0.45, 7.0, W, 7.7); pillar(0, 8.0, 0.35, 8.9); mbox(0, TOP + 0.01, 7.99, 0.36, H, 8.91, DARK); mbox(0.3, 1.0, D - T - 0.02, 0.62, 1.5, D - T, '#e23a55'); mbox(4.47, 0, 0.3, 4.53, 0.004, D - 0.3, '#d8343f'); mbox(0.3, 0, 9.6, W - 0.3, 0.004, 9.66, '#d8343f'); } else if (!DN) { pillar(W - 0.45, 6.9, W, 7.6); pillar(0, 3.9, 0.3, 4.5); }
    /* 남쪽 연두색 벽의 환기구, 북쪽 흰 벽의 분전함과 작은 철문, 스위치 */
    mbox(1.0, 2.25, D - 0.02, 1.45, 2.5, D, '#f1f1ee');
    if (!DN) mbox(1.2, 0.25, 0, 1.65, 0.95, T + 0.01, '#efe9d6'); if (!DN) mbox(6.5, 0.45, 0, 6.85, 1.05, T + 0.01, '#b9bec2'); if (!DN) mbox(6.56, 0.5, T + 0.01, 6.79, 1.0, T + 0.015, '#8f959b');
    if (!DN) [6.45, 6.62, 6.79].forEach(x => mbox(x, 1.86, 0, x + 0.12, 2.0, 0.015, '#dfe7f1')); if (!DN) mbox(6.5, 2.06, 0, 6.72, 2.18, 0.015, '#d7332b');
    if (!DN) [2.6, 5.0].forEach(x => mbox(x, 0.3, T, x + 0.07, 0.42, T + 0.008, '#f3f1ea')); mbox(4.4, 0.3, D - T - 0.008, 4.47, 0.42, D - T, '#f3f1ea');
    /* 복도 쪽(동): 뒷문, 나무틀 창 3개, 큰 두 짝 앞문 */
    const grain = (c, x, y, w, h, base) => { c.fillStyle = base; c.fillRect(x, y, w, h); const R = rnd(Math.floor(x * 7 + y * 3) + 5); for (let i = 0; i < w / 3; i++) { c.fillStyle = R() < 0.5 ? 'rgba(120,80,35,0.10)' : 'rgba(255,235,200,0.12)'; c.fillRect(x + R() * w, y, 1.5, h); } };
    const bigT = tex(600, 580, (c, w, h) => { grain(c, 0, 0, w, h, WOOD); c.fillStyle = WOOD2; c.fillRect(0, 0, w, 10); c.fillRect(0, 92, w, 14);
      [[14, 286], [300, 286]].forEach(q => { c.fillStyle = '#dfe6e2'; c.fillRect(q[0], 14, q[1], 74); c.strokeStyle = WOOD2; c.lineWidth = 6; c.strokeRect(q[0], 14, q[1], 74); });
      for (let i = 0; i < 2; i++) { const x = 8 + i * 294, lw = 290; c.strokeStyle = WOOD2; c.lineWidth = 8; c.strokeRect(x, 110, lw, h - 114); [190, 300, 400, 490].forEach(y => { c.fillStyle = WOOD2; c.fillRect(x, y, lw, 9); }); c.fillStyle = '#bcd8cc'; c.fillRect(x + 24, 214, lw - 48, 28); c.strokeStyle = WOOD2; c.lineWidth = 4; c.strokeRect(x + 24, 214, lw - 48, 28); c.fillStyle = '#e9cf9e'; c.fillRect(i ? x + 4 : x + lw - 18, 316, 14, 12); } });
    plane(3.0, 2.9, W - 0.02, 1.45, FZ, -Math.PI / 2, bas('#ffffff', { map: bigT }));
    const backT = tex(380, 580, (c, w, h) => { grain(c, 0, 0, w, h, WOOD); c.fillStyle = WOOD2; c.fillRect(0, 92, w, 14); c.fillStyle = '#dfe6e2'; c.fillRect(12, 14, w - 24, 74); c.strokeStyle = WOOD2; c.lineWidth = 6; c.strokeRect(12, 14, w - 24, 74); c.beginPath(); c.moveTo(w / 2, 14); c.lineTo(w / 2, 88); c.stroke();
      c.lineWidth = 8; c.strokeRect(8, 110, 230, h - 114); c.strokeRect(246, 110, 126, h - 114); [200, 310, 410, 500].forEach(y => { c.fillStyle = WOOD2; c.fillRect(8, y, 364, 9); }); c.fillStyle = '#bcd8cc'; c.fillRect(40, 226, 166, 26); c.fillRect(262, 226, 94, 26); c.fillStyle = '#f1c21c'; c.fillRect(214, 330, 12, 70); c.fillStyle = '#2b2d31'; c.fillRect(226, 300, 16, 26); });
    if (DN) plane(3.0, 2.9, W - 0.02, 1.45, 15.8, -Math.PI / 2, bas('#7d5e4b', { map: bigT })); else if (M) plane(1.8, 2.9, W - 0.02, 1.45, 1.4, -Math.PI / 2, bas('#ffffff', { map: backT })); else plane(3.0, 2.9, W - 0.02, 1.45, BZ, -Math.PI / 2, bas('#ffffff', { map: bigT }));
    const winT = tex(760, 340, (c, w, h) => { c.fillStyle = '#d9dcd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#c3c9c6'; c.fillRect(0, 60, w, 40); c.fillStyle = 'rgba(245,247,246,0.92)'; c.fillRect(0, 232, w, 108);
      c.fillStyle = 'rgba(170,185,182,0.9)'; for (let x = 0; x < w; x += 44) { c.beginPath(); c.arc(x + 22, 232, 22, 0, Math.PI); c.fill(); } c.fillStyle = 'rgba(245,247,246,0.92)'; for (let x = 0; x < w; x += 44) { c.beginPath(); c.arc(x + 22, 230, 19, 0, Math.PI); c.fill(); }
      c.fillStyle = '#ffffff'; for (let x = 30; x < w; x += 90) { c.beginPath(); c.arc(x, 296, 12, 0, 7); c.arc(x + 14, 300, 9, 0, 7); c.arc(x - 13, 301, 8, 0, 7); c.fill(); }
      for (let i = 0; i < 3; i++) { const x = i * (w / 3); grain(c, x, 0, 14, h, WOOD); grain(c, x + w / 3 - 14, 0, 14, h, WOOD); grain(c, x + w / 6 - 7, 0, 14, h, WOOD); grain(c, x, 0, w / 3, 12, WOOD); grain(c, x, h - 12, w / 3, 12, WOOD); grain(c, x, 96, w / 3, 10, WOOD); } });
    const wM = bas('#ffffff', { map: winT }); WN.forEach(z => plane(WW, 1.6, W - 0.02, LOW + 0.03 + 0.8, z, -Math.PI / 2, wM));
    /* 바깥 창(서): 회색 틀 2단 창 두 묶음과 안전 봉 */
    const outT = tex(512, 300, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe0ea'); gr.addColorStop(1, '#dfe6e2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#a8603f'; c.fillRect(40, 30, 300, 270); c.fillStyle = '#cdd6da'; for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) c.fillRect(62 + i * 70, 50 + r * 84, 44, 52); c.fillStyle = '#d8c79a'; c.fillRect(360, 60, 152, 240);
      c.fillStyle = '#8d9499'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); c.fillRect(0, 112, w, 10); for (let i = 0; i <= 3; i++) c.fillRect(Math.min(w - 9, i * (w / 3) - (i ? 5 : 0)), 0, 10, h); c.fillStyle = '#c9cdd0'; c.fillRect(0, 222, w, 6); c.fillRect(0, 252, w, 6); });
    const oM = bas('#ffffff', { map: outT }); OW.forEach(q => { plane(q[1] - q[0], 1.4, 0.015, 2.02, (q[0] + q[1]) / 2, Math.PI / 2, oM); [1.52, 1.72].forEach(y => mbox(0.05, y, q[0], 0.09, y + 0.035, q[1], '#c9cdd0')); });
    mbox(0, LOW, M || DN ? 0 : 6.0, 0.1, LOW + 0.05, D, M ? PC : '#b9bec2');
    /* 방마다 놓인 물건 */
    if (no === 1) { mbox(0.25, 0, 10.9, 0.75, 0.5, 11.6, '#e9eef0'); mbox(0.3, 0.5, 11.2, 0.7, 0.95, 11.24, '#e3e6e8'); const bg = new THREE.SphereGeometry(0.085, 10, 8), bm = K.M('#f1e36a'); [[0.4, 0.56, 11.0], [0.58, 0.58, 11.15], [0.45, 0.6, 11.35], [0.62, 0.57, 11.45], [0.95, 0.09, 11.3], [1.12, 0.09, 11.45], [1.05, 0.09, 11.12]].forEach(q => { const m = new THREE.Mesh(bg, bm); m.position.set(q[0], q[1], q[2]); g.add(m); }); mbox(0.2, 0, 10.2, 0.55, 0.75, 10.75, '#2a3350'); blocks.push([0.15, 10.15, 1.2, 11.65]); }
    else if (!DN) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 14), K.M('#f0562e')); cone.position.set(7.05, 0.25, 0.35); g.add(cone); mbox(7.3, 0, 0.2, 7.8, 0.12, 0.55, '#f1cf2e'); blocks.push([6.9, 0.1, 7.85, 0.6]); }
    if (DN) {
      /* 무용실: 나무 걸레받이, 가운데 남회색 기둥과 벽시계, 천장 칸막이 레일, 빨간 테이프 선, 소화기, 책상과 의자 */
      const BB = '#a8764a'; mbox(0, 0, D - 0.02, W, 0.1, D, BB); mbox(0, 0, 0, 0.02, 0.1, D, BB); mbox(W - 0.02, 0, 3.7, W, 0.1, 14.2, BB); mbox(0, 0, 0, MX0, 0.1, 0.02, BB); mbox(MX1, 0, 0, W, 0.1, 0.02, BB);
      mbox(W - 0.45, 0, 8.6, W, H, 9.3, DARK); mbox(0, 0, 8.6, 0.4, H, 9.3, DARK); blocks.push([W - 0.5, 8.55, W, 9.35], [0, 8.55, 0.45, 9.35]);
      plane(0.7, H, W - 0.01, H / 2, 17.65, -Math.PI / 2, lam(DARK)); plane(1.2, H, 0.01, H / 2, 17.4, Math.PI / 2, lam(DARK));
      const ckT = tex(128, 128, (c) => { c.fillStyle = '#1b1c1f'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), 64 + Math.sin(a) * 45, 64 - Math.cos(a) * 45); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 24, 64 - Math.cos(hm) * 24); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 38, 64 - Math.cos(mm) * 38); c.stroke(); });
      const ckm = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), bas('#ffffff', { map: ckT })); ckm.rotation.y = -Math.PI / 2; ckm.position.set(W - 0.46, 2.3, 8.95); g.add(ckm);
      mbox(0.4, H - 0.03, 8.92, W - 0.45, H, 8.98, '#6d7278');
      mbox(4.47, 0, 0.4, 4.53, 0.004, 9.0, '#d8343f'); mbox(0.5, 0, 9.0, W - 0.5, 0.004, 9.05, '#d8343f'); mbox(3.6, 0, 6.0, 4.5, 0.004, 6.05, '#d8343f');
      mbox(W - 0.32, 0, 0.3, W - 0.14, 0.42, 0.48, '#d3262b'); mbox(W - 0.26, 0.42, 0.36, W - 0.2, 0.52, 0.42, '#1b1c1f');
      mbox(7.75, 1.2, 0, 7.9, 1.35, 0.015, '#f3f1ea'); mbox(7.95, 1.2, 0, 8.1, 1.35, 0.015, '#f3f1ea'); mbox(7.75, 1.5, 0, 8.05, 1.66, 0.015, '#dfe7f1');
      mbox(0.12, 0.68, 0.9, 0.6, 0.72, 1.6, '#a9d27a'); mbox(0.14, 0.58, 0.92, 0.58, 0.68, 1.58, '#4a4d52'); [[0.14, 0.92], [0.55, 0.92], [0.14, 1.55], [0.55, 1.55]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.58, q[1] + 0.03, '#d7dadb'));
      [[0.75, 1.25, '#2a3350'], [0.45, 2.4, '#a9d27a']].forEach(q => { mbox(q[0] - 0.19, 0.4, q[1] - 0.19, q[0] + 0.19, 0.44, q[1] + 0.19, q[2]); mbox(q[0] - 0.19, 0.5, q[1] + 0.16, q[0] + 0.19, 0.8, q[1] + 0.19, q[2]); [[-0.18, -0.18], [0.16, -0.18], [-0.18, 0.16], [0.16, 0.16]].forEach(l => mbox(q[0] + l[0], 0, q[1] + l[1], q[0] + l[0] + 0.02, 0.4, q[1] + l[1] + 0.02, '#d7dadb')); }); blocks.push([0.1, 0.85, 0.98, 1.65], [0.22, 2.17, 0.68, 2.63]);
      /* 거울 틀과 이음매 */
      const FR = '#b9a48c'; mbox(MX0 - 0.04, 0.08, 0, MX0, MY1 + 0.04, 0.03, FR); mbox(MX1, 0.08, 0, MX1 + 0.04, MY1 + 0.04, 0.03, FR); mbox(MX0, MY1, 0, MX1, MY1 + 0.04, 0.03, FR); mbox(MX0, 0.08, 0, MX1, 0.12, 0.03, FR);
    }
    mflush();
    if (DN) {
      /* 큰 거울: 벽 뒤에 방을 뒤집은 복사본을 두어 실제로 비쳐 보이게 한다 */
      const mir = g.clone(true); mir.scale.z = -1; g.add(mir);
      const tint = new THREE.Mesh(new THREE.PlaneGeometry(MX1 - MX0, MY1 - 0.12), new THREE.MeshBasicMaterial({ color: '#dfeaf0', transparent: true, opacity: 0.1, depthWrite: false })); tint.position.set((MX0 + MX1) / 2, (MY1 + 0.12) / 2, 0.004); g.add(tint);
      for (let i = 1; i < 5; i++) { const x = MX0 + (MX1 - MX0) * i / 5, sm = new THREE.Mesh(new THREE.PlaneGeometry(0.008, MY1 - 0.12), new THREE.MeshBasicMaterial({ color: '#8f9aa0' })); sm.position.set(x, (MY1 + 0.12) / 2, 0.006); g.add(sm); }
    }
    g.add(new THREE.AmbientLight(0xffffff, 0.86)); const sun = new THREE.DirectionalLight(0xffffff, 0.26); sun.position.set(-4, 7, 5); g.add(sun);
    return {
      name: M ? '다목적실' : DN ? '무용실' : '놀이체육실' + no, group: g, size: { w: W, d: D, h: H }, spawn: { x: W - 1.1, z: FZ, yaw: Math.PI / 2 }, blocks, pad: 0.15,
      spots: [[W - 1.1, FZ, Math.PI / 2], [W / 2, 1.0, Math.PI], [W / 2, D - 1.0, 0], [1.0, 5.2, -Math.PI / 2 - 0.25], [W - 1.2, 2.2, 2.2]],
      doors: [{ x: W, z: FZ, n: '앞문' }, { x: W, z: BZ, n: '뒷문' }], dispose: () => { }
    };
  }

  /* ───────── 음악실 ─────────
     북=앞(칠판), 서=복도 쪽(두 짝 방음문), 동=바깥 창, 남=뒤(한 짝 방음문 둘, 하나는 준비실) */
  function music(THREE) {
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = 10, D = 11, H = 2.9, blocks = [];
    const TAN = '#b9965f', TAN2 = '#ad8b56', BASE = '#a8703f', WHT = '#f4f4f0', BLUE = '#4a6a8f';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blk = (x0, z0, x1, z1) => blocks.push([x0, z0, x1, z1]);
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#a6abb0'; c.fillRect(0, 0, w, h); const R = rnd(5); for (let i = 0; i < 380; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(60,70,82,0.04)'; c.fillRect(R() * w, R() * h, 8 + R() * 34, 5 + R() * 18); } c.strokeStyle = 'rgba(70,78,88,0.2)'; c.lineWidth = 1.5; c.strokeRect(1, 1, w - 2, h - 2); }, W / 0.9, D / 0.9);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f0eee6'; c.fillRect(0, 0, w, h); const R = rnd(9); c.fillStyle = 'rgba(110,105,90,0.5)'; for (let i = 0; i < 110; i++) c.fillRect(R() * w, R() * h, 2.5, 1.5); c.strokeStyle = 'rgba(150,145,130,0.45)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const lm = bas('#fffef6'); [2, 5, 8].forEach(x => [1.6, 4.4, 7.2, 9.8].forEach(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), lm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.012, z); g.add(m); }));
    [[3.5, 3], [6.5, 8.4]].forEach(q => { mbox(q[0] - 0.42, H - 0.05, q[1] - 0.42, q[0] + 0.42, H, q[1] + 0.42, '#f6f6f2'); mbox(q[0] - 0.25, H - 0.055, q[1] - 0.25, q[0] + 0.25, H - 0.05, q[1] + 0.25, '#c9ccc8'); });
    /* 벽: 황토색 직물 흡음판 */
    const wallM = len => lam('#ffffff', { map: tex(128, 128, (c, w, h) => { c.fillStyle = TAN; c.fillRect(0, 0, w, h); const R = rnd(11); for (let y = 0; y < h; y += 2) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,205,0.045)' : 'rgba(80,55,20,0.045)'; c.fillRect(0, y, w, 1); } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(90,62,25,0.06)'; c.fillRect(R() * w, R() * h, 6 + R() * 14, 1); } c.strokeStyle = 'rgba(110,80,40,0.22)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, len / 1.2, H / 1.2) });
    plane(W, H, W / 2, H / 2, 0, 0, wallM(W)); plane(W, H, W / 2, H / 2, D, Math.PI, wallM(W)); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wallM(D)); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wallM(D));
    mbox(0, 0, 0, W, 0.1, 0.02, BASE); mbox(0, 0, D - 0.02, W, 0.1, D, BASE); mbox(0, 0, 0, 0.02, 0.1, D, BASE); mbox(W - 0.02, 0, 0, W, 0.1, D, BASE);
    /* 방음문: 회갈색 문에 벽돌색 패딩 */
    const doorT = n => tex(n === 1 ? 220 : 430, 460, (c, w, h) => { c.fillStyle = '#e6dcb6'; c.fillRect(0, 0, w, h); const lw = (w - 20) / n;
      for (let i = 0; i < n; i++) { const x = 10 + i * lw; c.fillStyle = '#7b6d61'; c.fillRect(x, 10, lw - (i < n - 1 ? 2 : 0), h - 10); const px = x + 34, pw = lw - 68, py = 44, ph = h - 96; c.fillStyle = '#efe6c2'; c.fillRect(px - 7, py - 7, pw + 14, ph + 14); c.fillStyle = '#a8523a'; c.fillRect(px, py, pw, ph); c.fillStyle = 'rgba(70,25,10,0.3)'; [0.25, 0.5, 0.75].forEach(u => c.fillRect(px, py + ph * u, pw, 3));
        const wx = px + pw / 2 - 15; c.fillStyle = '#efe6c2'; c.fillRect(wx - 4, py + ph * 0.27, 38, 92); c.fillStyle = '#5d6a66'; c.fillRect(wx, py + ph * 0.27 + 4, 30, 84);
        const hx = (n === 1 || i === 0) ? x + lw - 22 : x + 14; c.fillStyle = '#cfd3d6'; c.fillRect(hx, 130, 7, 230); c.fillStyle = '#c9632f'; c.fillRect(hx, 160, 7, 170); } });
    plane(2.1, 2.3, 0.025, 1.15, 2.6, Math.PI / 2, bas('#ffffff', { map: doorT(2) }));
    const d1 = bas('#ffffff', { map: doorT(1) }); plane(1.05, 2.25, 8.6, 1.125, D - 0.025, Math.PI, d1); plane(1.05, 2.25, 1.1, 1.125, D - 0.025, Math.PI, d1);
    const lbl = tex(128, 48, (c, w, h) => { c.fillStyle = '#f4f4ef'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2d31'; c.font = '700 26px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('준비실', w / 2, h / 2 + 1); });
    plane(0.26, 0.1, 7.75, 1.55, D - 0.03, Math.PI, bas('#ffffff', { map: lbl }));
    /* 복도 쪽 벽: 기둥과 벽시계, 휴지통, 소화기 함 */
    mbox(0, 0, 4.3, 0.3, H, 5.1, TAN2); blk(0, 4.25, 0.35, 5.15);
    const ck = tex(128, 128, (c) => { c.fillStyle = '#5a2f22'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#1b1c1f'; c.beginPath(); c.arc(64, 64, 53, 0, 7); c.fill(); c.fillStyle = '#f4f4ef'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), 64 + Math.sin(a) * 42, 64 - Math.cos(a) * 42); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#f4f4ef'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 24, 64 - Math.cos(hm) * 24); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 36, 64 - Math.cos(mm) * 36); c.stroke(); });
    const cm = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), bas('#ffffff', { map: ck })); cm.rotation.y = Math.PI / 2; cm.position.set(0.31, 2.0, 4.7); g.add(cm);
    mbox(0.08, 0, 3.85, 0.38, 0.5, 4.2, '#8f959b'); blk(0, 3.8, 0.42, 4.25);
    mbox(0, 0.2, 0.85, 0.03, 0.85, 1.2, '#b9bec2'); mbox(0, 1.25, 0.9, 0.02, 1.4, 1.1, '#d7332b'); mbox(0, 2.25, 0.75, 0.04, 2.37, 0.87, '#d7332b');
    /* 앞쪽 벽: 초록 칠판(가운데 흰 판), 스위치 */
    const brd = tex(1024, 256, (c, w, h) => { c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe3cf'; c.fillRect(8, 8, w - 16, h - 26); c.fillStyle = '#fbfbf8'; c.fillRect(w * 0.3, 8, w * 0.4, h - 26); c.fillStyle = '#9a9da0'; c.fillRect(w * 0.3 - 5, 8, 5, h - 26); c.fillRect(w * 0.7, 8, 5, h - 26); c.fillStyle = '#d0d3d5'; c.fillRect(8, h - 18, w - 16, 10); c.fillStyle = '#d0362c'; c.fillRect(w * 0.36, h - 20, 26, 8); c.fillStyle = '#2f5fc0'; c.fillRect(w * 0.42, h - 20, 20, 8); });
    plane(5.4, 1.3, 4.6, 1.5, 0.05, 0, bas('#ffffff', { map: brd })); mbox(1.9, 0.83, 0, 7.3, 0.86, 0.1, '#c9cdd0');
    [0.95, 1.12].forEach(x => mbox(x, 1.15, 0, x + 0.12, 1.3, 0.015, '#f3f1ea')); [0.9, 1.05, 1.2].forEach(x => mbox(x, 1.45, 0, x + 0.11, 1.57, 0.015, '#dfe7f1'));
    /* 창 쪽 벽: 창 세 묶음(위쪽은 크림색 블라인드), 안전 봉, 기둥 */
    const winT = tex(512, 320, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe0ea'); gr.addColorStop(1, '#dfe6e2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#8a4a36'; c.fillRect(0, 120, w, 200); c.fillStyle = 'rgba(230,220,205,0.5)'; for (let y = 128; y < h; y += 12) c.fillRect(0, y, w, 1.5); c.fillStyle = '#d6dde0'; for (let i = 0; i < 4; i++) c.fillRect(40 + i * 124, 150, 60, 90);
      c.fillStyle = '#eef0ee'; c.fillRect(0, h - 10, w, 10); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 10, i * (w / 4) - (i ? 5 : 0)), 0, 10, h); c.fillStyle = '#f0e9d4'; c.fillRect(0, 0, w, 140); c.fillStyle = '#ded6be'; c.fillRect(0, 136, w, 5); c.fillRect(w / 2 - 2, 0, 4, 138); c.fillStyle = '#c9cdd0'; c.fillRect(0, 236, w, 7); c.fillRect(0, 266, w, 7); });
    const wM = bas('#ffffff', { map: winT }); [[0.9, 3.5], [5.0, 7.3], [8.1, 10.3]].forEach(q => { plane(q[1] - q[0], 1.65, W - 0.03, 1.93, (q[0] + q[1]) / 2, -Math.PI / 2, wM); mbox(W - 0.12, 1.06, q[0] - 0.05, W, 1.1, q[1] + 0.05, BASE); });
    mbox(W - 0.4, 0, 3.75, W, H, 4.6, TAN2); blk(W - 0.45, 3.7, W, 4.65);
    /* 천장에 매단 TV(앞쪽 창가 구석), 교사 책상과 의자, 나무 보면대 */
    const tv = new THREE.Group(); tv.position.set(W - 1.5, 0, 0.75); tv.rotation.y = -0.6; g.add(tv);
    const tb = (x0, y0, z0, x1, y1, z1, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), K.M(col)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); tv.add(m); };
    tb(-0.8, 1.55, -0.03, 0.8, 2.5, 0.03, '#15171a'); tb(-0.76, 1.59, 0.03, 0.76, 2.46, 0.035, '#23262b'); tb(-0.03, 2.5, -0.03, 0.03, H, 0.03, '#2b2d31');
    mbox(7.0, 0.72, 1.75, 8.5, 0.76, 2.5, WHT); [[7.04, 1.79], [8.42, 1.79], [7.04, 2.42], [8.42, 2.42]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.05, 0.72, q[1] + 0.05, WHT)); mbox(8.44, 0.25, 1.8, 8.47, 0.72, 2.45, WHT);
    mbox(7.55, 0.76, 1.85, 8.1, 1.16, 1.89, '#15171a'); mbox(7.8, 0.76, 1.89, 7.86, 0.9, 1.93, '#2b2d31'); mbox(7.6, 0, 2.6, 7.95, 0.42, 3.0, '#1b1c1f'); blk(6.95, 1.7, 8.55, 3.05);
    mbox(6.25, 0.42, 1.9, 6.75, 0.5, 2.4, '#1b1c1f'); mbox(6.2, 0.5, 1.9, 6.28, 0.98, 2.4, '#e3e6e8'); [[6.27, 1.92], [6.7, 1.92], [6.27, 2.36], [6.7, 2.36]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.42, q[1] + 0.03, WHT)); blk(6.15, 1.85, 6.8, 2.45);
    [[2.75, 3.15], [3.2, 3.6]].forEach(q => { [0, 0.42].forEach(o => { mbox(W - 0.55, 0, q[0] + o, W - 0.5, 0.85, q[0] + o + 0.03, '#d9b684'); mbox(W - 0.2, 0, q[0] + o, W - 0.15, 0.85, q[0] + o + 0.03, '#d9b684'); }); [0.25, 0.55, 0.82].forEach(y => mbox(W - 0.55, y, q[0], W - 0.15, y + 0.03, q[1], '#d9b684')); }); blk(W - 0.6, 2.7, W, 3.65);
    /* 건반(전자 피아노)과 X자 받침대, 자주색 덮개 */
    const kb = new THREE.Group(); kb.position.set(3.4, 0, 3.2); kb.rotation.y = 0.55; g.add(kb);
    const kbx = (x0, y0, z0, x1, y1, z1, col, rz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), K.M(col)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); if (rz) m.rotation.z = rz; kb.add(m); return m; };
    kbx(-0.65, 0.78, -0.16, 0.65, 0.86, 0.16, '#1b1c1f'); kbx(-0.6, 0.86, -0.05, 0.6, 0.875, 0.15, '#f4f4ef'); kbx(-0.55, 0.862, -0.17, 0.45, 0.885, 0.13, '#c81f6a'); kbx(-0.25, 1.08, -0.15, 0.25, 1.095, -0.14, '#2b2d31'); kbx(-0.25, 0.88, -0.15, -0.238, 1.09, -0.14, '#2b2d31'); kbx(0.238, 0.88, -0.15, 0.25, 1.09, -0.14, '#2b2d31');
    [-0.14, 0.14].forEach(z => { kbx(-0.03, 0, z - 0.015, 0.03, 0.95, z + 0.015, '#1b1c1f', 0.62); kbx(-0.03, 0, z - 0.015, 0.03, 0.95, z + 0.015, '#1b1c1f', -0.62); });
    [[-0.3, 0.02], [0.3, 0.02]].forEach(q => kbx(q[0] - 0.02, 0, -0.25, q[0] + 0.02, 0.04, 0.25, '#1b1c1f')); blk(2.7, 2.6, 4.1, 3.8);
    /* 학생 책상(흰 접이식 2인용, 바퀴)과 파란 의자: 세 줄 다섯 열, 모두 앞을 본다 */
    [2.4, 5.0, 7.6].forEach(x => [4.9, 6.0, 7.1, 8.2, 9.3].forEach(z => {
      mbox(x - 0.7, 0.72, z - 0.25, x + 0.7, 0.75, z + 0.25, WHT); mbox(x - 0.62, 0.3, z - 0.24, x + 0.62, 0.7, z - 0.225, '#f1f1ee'); [0.4, 0.5, 0.6].forEach(y => mbox(x - 0.45, y, z - 0.243, x + 0.45, y + 0.012, z - 0.24, '#9a9da0'));
      [-0.62, 0.58].forEach(o => { mbox(x + o, 0.08, z - 0.02, x + o + 0.04, 0.72, z + 0.02, '#eeeeea'); mbox(x + o, 0.06, z - 0.25, x + o + 0.04, 0.1, z + 0.25, '#eeeeea'); [-0.25, 0.21].forEach(q => mbox(x + o - 0.005, 0, z + q, x + o + 0.045, 0.06, z + q + 0.04, '#1b1c1f')); });
      [-0.33, 0.33].forEach(o => { const cx = x + o, cz = z + 0.3; mbox(cx - 0.2, 0.42, cz - 0.18, cx + 0.2, 0.46, cz + 0.2, BLUE); mbox(cx - 0.21, 0.52, cz + 0.19, cx + 0.21, 0.86, cz + 0.22, BLUE); mbox(cx - 0.06, 0.76, cz + 0.22, cx + 0.06, 0.8, cz + 0.223, '#dfe6ee'); [[-0.19, -0.17], [0.17, -0.17], [-0.19, 0.18], [0.17, 0.18]].forEach(l => mbox(cx + l[0], 0, cz + l[1], cx + l[0] + 0.02, 0.42, cz + l[1] + 0.02, '#eeeeea')); });
      blk(x - 0.7, z - 0.25, x + 0.7, z + 0.54);
    }));
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.86)); const sun = new THREE.DirectionalLight(0xffffff, 0.26); sun.position.set(6, 7, -3); g.add(sun);
    return {
      name: '음악실', group: g, size: { w: W, d: D, h: H }, spawn: { x: 1.2, z: 2.6, yaw: -Math.PI / 2 - 0.35 }, blocks, pad: 0.12,
      spots: [[1.2, 2.6, -Math.PI / 2 - 0.35], [1.6, 3.6, -2.4], [8.8, 3.9, 2.6], [5.0, 3.9, Math.PI / 2 + 0.2], [5.0, 10.4, 0]],
      doors: [{ x: 0, z: 2.6, n: '두 짝 문' }], dispose: () => { }
    };
  }

  /* ───────── 별다방(노래방 시설이 있는 쉼터) ─────────
     북=앞(칠판, TV, 노래방 기기), 동=복도 쪽(노란 두 짝 문, 베이지 소파, 주황 문), 서=창(커튼, 연두 소파), 남=뒤(노란 소파, 주황 문) */
  function byeol(THREE) {
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = 10, D = 10.8, H = 2.9, blocks = [];
    const TAN = '#b9965f', TAN2 = '#ad8b56', BASE = '#a8703f', YEL = '#f2b705', ORG = '#f0651c';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blk = (x0, z0, x1, z1) => blocks.push([x0, z0, x1, z1]);
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#a6abb0'; c.fillRect(0, 0, w, h); const R = rnd(5); for (let i = 0; i < 380; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(60,70,82,0.04)'; c.fillRect(R() * w, R() * h, 8 + R() * 34, 5 + R() * 18); } c.strokeStyle = 'rgba(70,78,88,0.2)'; c.lineWidth = 1.5; c.strokeRect(1, 1, w - 2, h - 2); }, W / 0.9, D / 0.9);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f0eee6'; c.fillRect(0, 0, w, h); const R = rnd(9); c.fillStyle = 'rgba(110,105,90,0.5)'; for (let i = 0; i < 110; i++) c.fillRect(R() * w, R() * h, 2.5, 1.5); c.strokeStyle = 'rgba(150,145,130,0.45)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const lm = bas('#fffef6'); [2, 5, 8].forEach(x => [1.6, 4.4, 7.2, 9.6].forEach(z => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), lm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.012, z); g.add(m); }));
    [[6.5, 3], [3.5, 8]].forEach(q => { mbox(q[0] - 0.42, H - 0.05, q[1] - 0.42, q[0] + 0.42, H, q[1] + 0.42, '#f6f6f2'); mbox(q[0] - 0.25, H - 0.055, q[1] - 0.25, q[0] + 0.25, H - 0.05, q[1] + 0.25, '#c9ccc8'); });
    /* 천장의 미러볼 조명과 프로젝터 */
    { const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), K.M('#dfe6ee')); b.position.set(4.6, H - 0.1, 2.4); g.add(b); mbox(4.42, H - 0.1, 2.22, 4.78, H, 2.58, '#1b1c1f'); mbox(5.6, H - 0.14, 4.4, 6.0, H - 0.02, 4.75, '#f1f1ee'); }
    /* 벽: 황토색 직물 흡음판 */
    const wallM = len => lam('#ffffff', { map: tex(128, 128, (c, w, h) => { c.fillStyle = TAN; c.fillRect(0, 0, w, h); const R = rnd(11); for (let y = 0; y < h; y += 2) { c.fillStyle = R() < 0.5 ? 'rgba(255,240,205,0.045)' : 'rgba(80,55,20,0.045)'; c.fillRect(0, y, w, 1); } for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(90,62,25,0.06)'; c.fillRect(R() * w, R() * h, 6 + R() * 14, 1); } c.strokeStyle = 'rgba(110,80,40,0.22)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, len / 1.2, H / 1.2) });
    plane(W, H, W / 2, H / 2, 0, 0, wallM(W)); plane(W, H, W / 2, H / 2, D, Math.PI, wallM(W)); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wallM(D)); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wallM(D));
    mbox(0, 0, 0, W, 0.1, 0.02, BASE); mbox(0, 0, D - 0.02, W, 0.1, D, BASE); mbox(0, 0, 0, 0.02, 0.1, D, BASE); mbox(W - 0.02, 0, 0, W, 0.1, D, BASE);
    /* 문: 노란 두 짝 문(드나드는 문), 주황 한 짝 문 둘 */
    const flatDoor = (col, n) => tex(n === 1 ? 200 : 400, 440, (c, w, h) => { c.fillStyle = '#d9c9a0'; c.fillRect(0, 0, w, h); c.fillStyle = col; c.fillRect(8, 8, w - 16, h - 8); const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(8, 8, w - 16, 120);
      if (n === 2) { c.fillStyle = 'rgba(120,80,0,0.5)'; c.fillRect(w / 2 - 1, 8, 2, h); c.fillStyle = '#9a9da0'; c.fillRect(w / 2 - 34, 268, 26, 10); c.fillRect(w / 2 + 8, 268, 26, 10); c.fillStyle = '#1b1c1f'; c.fillRect(w / 2 - 34, 214, 24, 30); } else { c.fillStyle = '#9a9da0'; c.fillRect(20, 262, 30, 10); } });
    plane(2.2, 2.35, W - 0.025, 1.175, 1.7, -Math.PI / 2, bas('#ffffff', { map: flatDoor(YEL, 2) }));
    const oM = bas('#ffffff', { map: flatDoor(ORG, 1) }); plane(1.0, 2.3, W - 0.025, 1.15, 9.9, -Math.PI / 2, oM); plane(1.0, 2.3, 1.4, 1.15, D - 0.025, Math.PI, oM);
    mbox(2.02, 1.5, D - 0.03, 2.22, 1.58, D - 0.02, '#f4f4ef');
    /* 복도 쪽: 기둥과 벽시계, 흰 선반, 베이지 긴 소파 */
    mbox(W - 0.3, 0, 2.95, W, H, 3.65, TAN2); blk(W - 0.35, 2.9, W, 3.7);
    const ck = tex(128, 128, (c) => { c.fillStyle = '#5a2f22'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#1b1c1f'; c.beginPath(); c.arc(64, 64, 53, 0, 7); c.fill(); c.fillStyle = '#f4f4ef'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), 64 + Math.sin(a) * 42, 64 - Math.cos(a) * 42); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#f4f4ef'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 24, 64 - Math.cos(hm) * 24); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 36, 64 - Math.cos(mm) * 36); c.stroke(); });
    const cm = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), bas('#ffffff', { map: ck })); cm.rotation.y = -Math.PI / 2; cm.position.set(W - 0.31, 2.1, 3.3); g.add(cm);
    mbox(W - 0.32, 1.35, 3.1, W - 0.305, 1.65, 3.5, '#dfeaf2');
    [[3.75, 0], [4.35, 0]].forEach(q => { mbox(W - 0.45, 0, q[0], W - 0.42, 1.35, q[0] + 0.03, '#f4f4ef'); mbox(W - 0.08, 0, q[0], W - 0.05, 1.35, q[0] + 0.03, '#f4f4ef'); }); [0.42, 0.85, 1.33].forEach(y => mbox(W - 0.45, y, 3.75, W - 0.05, y + 0.025, 4.38, '#d9b684')); mbox(W - 0.45, 0.04, 3.77, W - 0.06, 0.42, 4.36, '#cfa873');
    [0.47, 0.9, 1.36].forEach(y => mbox(W - 0.42, y, 3.82, W - 0.1, y + 0.1, 4.3, '#f4f4f0')); blk(W - 0.5, 3.7, W, 4.42);
    /* 선반 바구니 속 노래방 꾸미기 소품: 가발, 선글라스, 고깔모자, 탬버린, 머리띠 */
    { const bx = W - 0.26, add = (geo, col, x, y, z, rx, rz, sy) => { const m = new THREE.Mesh(geo, K.M(col)); m.position.set(x, y, z); if (rx) m.rotation.x = rx; if (rz) m.rotation.z = rz; if (sy) m.scale.y = sy; g.add(m); return m; };
      const wig = new THREE.SphereGeometry(0.09, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62), cone = new THREE.ConeGeometry(0.055, 0.17, 12), disc = new THREE.CylinderGeometry(0.085, 0.085, 0.03, 16), lens = new THREE.CylinderGeometry(0.03, 0.03, 0.012, 12), band = new THREE.TorusGeometry(0.07, 0.012, 6, 14, Math.PI);
      const glasses = (x, y, z, col) => { [-0.035, 0.035].forEach(o => add(lens, '#17181b', x, y, z + o, 0, Math.PI / 2 - 0.5)); mbox(x - 0.004, y - 0.004, z - 0.075, x + 0.004, y + 0.006, z + 0.075, col); };
      /* 맨 위 바구니 */
      add(wig, '#f06fa8', bx + 0.03, 1.47, 3.93, 0, 0, 1.15); add(wig, '#3f7fd9', bx - 0.02, 1.47, 4.2, 0, 0, 1.1); add(cone, '#e6c21c', bx + 0.02, 1.55, 4.06, 0, 0.25); add(cone, '#d8343f', bx - 0.06, 1.53, 4.0, 0.3, -0.3); glasses(bx - 0.13, 1.49, 4.12, '#f1c93a');
      /* 가운데 바구니 */
      add(wig, '#f1e05a', bx + 0.02, 1.01, 3.95, 0, 0, 1.1); add(wig, '#8a5bb0', bx, 1.01, 4.18, 0, 0, 1.2); add(band, '#e79bc0', bx - 0.02, 1.02, 4.06, 0, 0); glasses(bx - 0.13, 1.03, 3.98, '#d8343f'); glasses(bx - 0.13, 1.03, 4.2, '#2f9aa8');
      /* 아래 바구니 */
      add(disc, '#f1c93a', bx + 0.02, 0.6, 3.95, 0.5, 0); add(disc, '#d8343f', bx - 0.02, 0.6, 4.17, -0.4, 0.2); add(cone, '#4c9a52', bx, 0.66, 4.06, 0, -0.2); add(wig, '#f08a3c', bx - 0.08, 0.58, 4.06, 0, 0, 0.9); }
    const sofa = (k, a0, a1, col) => { const n = Math.round((a1 - a0) / 1.05), sw = (a1 - a0) / n; for (let i = 0; i < n; i++) { const s = a0 + i * sw, e = s + sw - 0.015;
        if (k === 'E') { mbox(W - 0.68, 0.16, s, W - 0.06, 0.42, e, col); mbox(W - 0.22, 0.42, s, W - 0.06, 0.74, e, col); [[W - 0.66, s + 0.02], [W - 0.12, s + 0.02], [W - 0.66, e - 0.05], [W - 0.12, e - 0.05]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.16, q[1] + 0.03, '#b9bec2')); }
        else if (k === 'W') { mbox(0.06, 0.16, s, 0.68, 0.42, e, col); mbox(0.06, 0.42, s, 0.22, 0.74, e, col); [[0.09, s + 0.02], [0.63, s + 0.02], [0.09, e - 0.05], [0.63, e - 0.05]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.16, q[1] + 0.03, '#b9bec2')); }
        else { mbox(s, 0.16, D - 0.68, e, 0.42, D - 0.06, col); mbox(s, 0.42, D - 0.22, e, 0.74, D - 0.06, col); [[s + 0.02, D - 0.66], [s + 0.02, D - 0.12], [e - 0.05, D - 0.66], [e - 0.05, D - 0.12]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.16, q[1] + 0.03, '#b9bec2')); } }
      if (k === 'E') blk(W - 0.72, a0, W, a1); else if (k === 'W') blk(0, a0, 0.72, a1); else blk(a0, D - 0.72, a1, D); };
    sofa('E', 4.6, 8.9, '#d8c7a3'); sofa('W', 3.9, 8.1, '#a9cf3f'); sofa('S', 2.6, 6.8, '#f2b91a');
    mbox(W - 0.03, 1.35, 6.25, W, 1.55, 6.4, '#d7332b'); mbox(W - 0.03, 0.72, 6.5, W, 0.92, 6.75, '#b9bec2');
    /* 뒤쪽 벽의 풍선 장식 */
    [[3.6, 1.9, '#e6c21c'], [4.4, 1.75, '#e0a58c'], [6.9, 1.8, '#d9dde0'], [7.5, 1.85, '#e79bc0']].forEach(q => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), K.M(q[2])); b.scale.set(1, 1, 0.45); b.position.set(q[0], q[1], D - 0.09); g.add(b); });
    /* 창 쪽: 위쪽에 짧은 커튼, 기둥, 휴지통 */
    const cur = tex(256, 96, (c, w, h) => { c.fillStyle = '#e6d6b8'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { const gr = c.createLinearGradient(x, 0, x + 16, 0); gr.addColorStop(0, 'rgba(120,95,60,0.28)'); gr.addColorStop(0.5, 'rgba(255,245,225,0.25)'); gr.addColorStop(1, 'rgba(120,95,60,0.28)'); c.fillStyle = gr; c.fillRect(x, 0, 16, h); } c.fillStyle = 'rgba(120,95,60,0.35)'; c.fillRect(0, 0, w, 6); });
    const cuM = bas('#ffffff', { map: cur }); [[0.6, 2.6], [4.0, 6.5], [7.3, 9.9]].forEach(q => plane(q[1] - q[0], 0.75, 0.05, 2.3, (q[0] + q[1]) / 2, Math.PI / 2, cuM));
    mbox(0, 0, 2.9, 0.35, H, 3.55, TAN2); blk(0, 2.85, 0.4, 3.6); mbox(0.42, 0, 3.0, 0.72, 0.42, 3.3, '#8f959b'); blk(0.4, 2.95, 0.76, 3.35);
    /* 앞쪽: 칠판(가운데 흰 판, 양옆 초록), 스피커, 천장에 매단 큰 TV, 노래방 기기와 모니터, 마이크 받침대 */
    const brd = tex(1024, 256, (c, w, h) => { c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfe3cf'; c.fillRect(8, 8, w - 16, h - 26); c.fillStyle = '#fbfbf8'; c.fillRect(w * 0.14, 8, w * 0.62, h - 26); c.fillStyle = '#9a9da0'; c.fillRect(w * 0.14 - 5, 8, 5, h - 26); c.fillRect(w * 0.76, 8, 5, h - 26); c.fillStyle = '#d0d3d5'; c.fillRect(8, h - 18, w - 16, 10);
      c.fillStyle = '#e6c21c'; c.font = '700 60px sans-serif'; c.fillText('♫', w * 0.9, 90); [[0.78, 100], [0.86, 100], [0.78, 160], [0.86, 160]].forEach(q => { c.fillStyle = '#fbfbf8'; c.fillRect(w * q[0], q[1], 70, 50); c.fillStyle = 'rgba(200,60,60,0.5)'; for (let y = q[1] + 10; y < q[1] + 44; y += 10) c.fillRect(w * q[0] + 8, y, 54, 3); }); });
    plane(5.3, 1.35, 5.6, 1.55, 0.05, 0, bas('#ffffff', { map: brd }));
    [3.4, 7.6].forEach(x => { mbox(x - 0.28, 2.3, 0.02, x + 0.28, 2.66, 0.32, '#17181b'); mbox(x - 0.2, 2.36, 0.32, x + 0.2, 2.6, 0.325, '#2b2d31'); });
    [8.55, 8.75].forEach(x => mbox(x, 1.15, 0, x + 0.12, 1.3, 0.015, '#f3f1ea')); mbox(9.2, 2.2, 0, 9.32, 2.32, 0.04, '#d7332b');
    const tv = new THREE.Group(); tv.position.set(1.7, 0, 0.9); tv.rotation.y = 0.35; g.add(tv);
    const tb = (x0, y0, z0, x1, y1, z1, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), K.M(col)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); tv.add(m); };
    tb(-0.95, 1.45, -0.03, 0.95, 2.55, 0.03, '#15171a'); tb(-0.91, 1.49, 0.03, 0.91, 2.51, 0.035, '#23262b'); tb(-0.03, 2.55, -0.03, 0.03, H, 0.03, '#2b2d31');
    mbox(0.9, 0.25, 0, 1.4, 0.8, 0.03, '#efe9d6');
    mbox(2.35, 0.08, 0.2, 3.0, 0.75, 0.8, '#1b1c1f'); mbox(2.35, 0.75, 0.2, 3.0, 1.2, 0.8, '#2b2d31'); [[2.33, 0.18], [2.98, 0.18], [2.33, 0.78], [2.98, 0.78]].forEach(q => mbox(q[0], 0.05, q[1], q[0] + 0.04, 1.22, q[1] + 0.04, '#e0a92c')); [0.05, 0.73, 1.2].forEach(y => mbox(2.33, y, 0.18, 3.02, y + 0.03, 0.82, '#e0a92c')); [0.82, 0.97].forEach(y => mbox(2.42, y, 0.8, 2.93, y + 0.1, 0.805, '#8f959b'));
    [2.5, 2.62, 2.74, 2.86].forEach(x => { mbox(x, 1.23, 0.4, x + 0.04, 1.4, 0.44, '#2b2d31'); mbox(x - 0.01, 1.4, 0.39, x + 0.05, 1.46, 0.45, '#c9cdd0'); }); blk(2.3, 0.1, 3.05, 0.85);
    const tripod = (x, z, top) => { mbox(x - 0.015, 0.05, z - 0.015, x + 0.015, top, z + 0.015, '#1b1c1f'); [[0.3, 0], [-0.15, 0.26], [-0.15, -0.26]].forEach(q => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.45), K.M('#1b1c1f')); m.position.set(x + q[0] / 2, 0.14, z + q[1] / 2); m.rotation.y = Math.atan2(q[0], q[1]); m.rotation.x = 0.5; g.add(m); }); blk(x - 0.3, z - 0.3, x + 0.3, z + 0.3); };
    tripod(3.3, 1.9, 1.15); { const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.42, 0.04), K.M('#15171a')); m.position.set(3.3, 1.3, 1.9); m.rotation.y = 0.3; g.add(m); }
    tripod(0.8, 2.1, 1.45); tripod(1.4, 1.7, 1.45); [[0.8, 2.1], [1.4, 1.7]].forEach(q => mbox(q[0] - 0.02, 1.45, q[1] - 0.02, q[0] + 0.02, 1.52, q[1] + 0.06, '#2b2d31'));
    mbox(8.2, 0.68, 0.5, 8.85, 0.72, 0.95, '#f1f1ee'); [[8.22, 0.52], [8.8, 0.52], [8.22, 0.9], [8.8, 0.9]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.68, q[1] + 0.03, '#d7dadb')); mbox(8.35, 0.72, 0.6, 8.7, 0.78, 0.82, '#9ed0c6'); blk(8.15, 0.45, 8.9, 1.0);
    /* 가운데: 남색 네모 의자 넷(아래는 크림색) */
    [[4.6, 5.3], [5.35, 5.0], [5.0, 6.05], [5.8, 5.75]].forEach(q => { mbox(q[0] - 0.3, 0, q[1] - 0.3, q[0] + 0.3, 0.1, q[1] + 0.3, '#efe6c8'); mbox(q[0] - 0.31, 0.1, q[1] - 0.31, q[0] + 0.31, 0.45, q[1] + 0.31, '#34416b'); blk(q[0] - 0.31, q[1] - 0.31, q[0] + 0.31, q[1] + 0.31); });
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.86)); const sun = new THREE.DirectionalLight(0xffffff, 0.26); sun.position.set(-5, 7, 4); g.add(sun);
    return {
      name: '별다방', group: g, size: { w: W, d: D, h: H }, spawn: { x: 8.6, z: 1.7, yaw: Math.PI / 2 - 0.5 }, blocks, pad: 0.12,
      spots: [[8.6, 1.7, Math.PI / 2 - 0.5], [5.2, 8.6, 0], [2.0, 5.6, -Math.PI / 2], [6.6, 4.4, Math.PI / 2], [5.6, 3.0, Math.PI]],
      doors: [{ x: W, z: 1.7, n: '노란 두 짝 문' }], dispose: () => { }
    };
  }

  /* ───────── 과학실 1, 2 ─────────
     구조는 같고 서로 뒤집힌 방향이다. 2(초록)는 교사 책상이 북쪽(후관 쪽), 1(파랑)은 남쪽.
     기준(2): 북=앞(화이트보드, 교사 책상), 서=복도 쪽(보라 벽, 앞문과 뒷문), 동=바깥 창, 남=뒤(개수대, 준비실 문). 천장은 배관이 드러난 하늘색 */
  function science(THREE, no) {
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = 9.5, D = 13, H = 3.5, blocks = [], FLIP = no === 1;
    const ART = no === 4, HE = no === 3 || ART; /* 4는 미술실: 실과실과 같고 책상 상판만 초록 */
    /* 3은 실과실: 실험대 6개, 창 쪽 수납장 없음, 복도 쪽에 나무틀 창 */
    const C = HE ? { cor: '#f1e4dc', corP: '#c9b3e6', win: '#f2ab9c', winP: '#c9b3e6', backP: '#a9dcc0', top: ART ? '#a9d68f' : '#9fc3dc', cab: '#c9d3dc' } : no === 2 ? { cor: '#b99bdc', corP: '#bfe3c4', win: '#c6e7ba', winP: '#f2b3a6', backP: '#f2b469', top: '#cfe8b4', cab: '#b5cc4a' }
      : { cor: '#b99bdc', corP: '#f2b3a6', win: '#f4b9ad', winP: '#8fb8e6', backP: '#8fb8e6', top: '#8fd0ea', cab: '#c9d3dc' };
    const WHITE = '#f4f3ec', WOOD = '#c59b6c', WOOD2 = '#b08652', CEIL = '#9fb9cf', DUCT = '#e9eef0', GRAY = '#b9b9b6';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    const blk = (x0, z0, x1, z1) => blocks.push([x0, z0, x1, z1]);
    /* 바닥: 밝은 회색 테라조(알갱이 무늬) */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#d9d8d2'; c.fillRect(0, 0, w, h); const R = rnd(21); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#8f8d88', '#b5b2aa', '#f1f0ea', '#6f6d69', '#c7b9a3'][Math.floor(R() * 5)]; c.fillRect(R() * w, R() * h, 1 + R() * 2.5, 1 + R() * 2.5); } c.strokeStyle = 'rgba(120,118,110,0.35)'; c.lineWidth = 1.5; c.strokeRect(0.75, 0.75, w - 1.5, h - 1.5); }, W / 0.6, D / 0.6);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    /* 천장: 하늘색 슬래브와 보, 흰 덕트와 배관, 긴 조명, 천장형 에어컨 */
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam(CEIL)); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    [3.2, 6.5, 9.8].forEach(z => mbox(0, H - 0.4, z - 0.2, W, H, z + 0.2, CEIL)); mbox(4.55, H - 0.3, 0, 4.95, H, D, '#97b2c9');
    const cylZ = (x, y, r, z0, z1, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1 - z0, 14), K.M(col)); m.rotation.x = Math.PI / 2; m.position.set(x, y, (z0 + z1) / 2); g.add(m); };
    const cylX = (z, y, r, x0, x1, col) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, x1 - x0, 14), K.M(col)); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, z); g.add(m); };
    cylZ(2.9, 2.98, 0.17, 0.6, D - 0.6, DUCT); cylZ(6.7, 2.98, 0.17, 0.6, D - 0.6, DUCT); cylX(5.0, 3.02, 0.13, 2.9, 6.7, DUCT); cylX(9.0, 3.02, 0.13, 2.9, 8.6, DUCT);
    [0.9, 4.2, 8.4].forEach(x => cylZ(x, 3.18, 0.035, 0.2, D - 0.2, '#dfe6ea')); [2.0, 7.6, 11.4].forEach(z => cylX(z, 3.24, 0.03, 0.2, W - 0.2, '#dfe6ea'));
    const lm = bas('#ffffff'); [1.7, 4.75, 7.8].forEach(x => { for (let z = 1.2; z < D - 0.8; z += 2.3) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 1.25), lm); m.position.set(x, 2.92, z); g.add(m); mbox(x - 0.005, 2.95, z - 0.4, x + 0.005, H, z - 0.39, '#cfd6da'); mbox(x - 0.005, 2.95, z + 0.39, x + 0.005, H, z + 0.4, '#cfd6da'); } });
    [[4.75, 3.6], [4.75, 9.4]].forEach(q => { mbox(q[0] - 0.45, 2.82, q[1] - 0.45, q[0] + 0.45, 2.9, q[1] + 0.45, '#f4f4f0'); mbox(q[0] - 0.4, 2.9, q[1] - 0.4, q[0] + 0.4, 3.15, q[1] + 0.4, '#e3e6e8'); mbox(q[0] - 0.28, 2.815, q[1] - 0.28, q[0] + 0.28, 2.82, q[1] + 0.28, '#b9bec2'); });
    /* 벽 */
    const mW = lam(WHITE);
    plane(W, H, W / 2, H / 2, 0, 0, mW); plane(W, H, W / 2, H / 2, D, Math.PI, mW); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, lam(C.cor));
    plane(4.6, H, W, H / 2, 2.3, -Math.PI / 2, mW); plane(D - 4.6, H, W, H / 2, (4.6 + D) / 2, -Math.PI / 2, lam(C.win));
    mbox(0, 0, 0, W, 0.09, 0.015, GRAY); mbox(0, 0, D - 0.015, W, 0.09, D, GRAY); mbox(0, 0, 0, 0.015, 0.09, D, GRAY); mbox(W - 0.015, 0, 0, W, 0.09, D, GRAY);
    /* 기둥: 복도 쪽 3개, 창 쪽 2개 */
    (HE ? [[4.1, 4.8], [12.4, D, C.backP]] : [[0, 0.6], [6.5, 7.2], [12.4, D]]).forEach(q => { mbox(0, 0, q[0], 0.3, H, q[1], q[2] || C.corP); blk(0, q[0], 0.34, q[1]); });
    mbox(W - 0.4, 0, 4.7, W, H, 5.4, C.winP); blk(W - 0.44, 4.66, W, 5.44); mbox(W - 0.4, 0, 12.3, W, H, D, C.backP); blk(W - 0.44, 12.26, W, D);
    /* 벽시계(숫자가 뒤집혀 보이지 않게 뒤집는 방은 그림도 뒤집어 그린다) */
    const ckT = tex(128, 128, (c) => { if (FLIP) { c.translate(128, 0); c.scale(-1, 1); } c.fillStyle = '#1b1c1f'; c.beginPath(); c.arc(64, 64, 63, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 56, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; c.font = '700 15px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; c.fillText(String(i), 64 + Math.sin(a) * 45, 64 - Math.cos(a) * 45); } const d = new Date(), hm = (d.getHours() % 12 + d.getMinutes() / 60) * Math.PI / 6, mm = d.getMinutes() * Math.PI / 30; c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(hm) * 24, 64 - Math.cos(hm) * 24); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + Math.sin(mm) * 38, 64 - Math.cos(mm) * 38); c.stroke(); });
    const ckm = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), bas('#ffffff', { map: ckT })); if (HE) { ckm.rotation.y = -Math.PI / 2; ckm.position.set(W - 0.41, 2.35, 5.05); } else { ckm.rotation.y = Math.PI / 2; ckm.position.set(0.31, 2.35, 6.85); } g.add(ckm);
    /* 복도 쪽: 나무 두 짝 문(앞문, 뒷문)과 블라인드를 내린 창 */
    const grain = (c, x, y, w, h, base) => { c.fillStyle = base; c.fillRect(x, y, w, h); const R = rnd(Math.floor(x * 7 + y * 3) + 5); for (let i = 0; i < w / 3; i++) { c.fillStyle = R() < 0.5 ? 'rgba(120,80,35,0.10)' : 'rgba(255,235,200,0.12)'; c.fillRect(x + R() * w, y, 1.5, h); } };
    const doorT = tex(520, 580, (c, w, h) => { grain(c, 0, 0, w, h, WOOD); c.fillStyle = WOOD2; c.fillRect(0, 0, w, 10); c.fillRect(0, 96, w, 14); [[14, 244], [262, 244]].forEach(q => { c.fillStyle = '#c9d3d1'; c.fillRect(q[0], 16, q[1], 76); c.strokeStyle = WOOD2; c.lineWidth = 6; c.strokeRect(q[0], 16, q[1], 76); });
      for (let i = 0; i < 2; i++) { const x = 8 + i * 254, lw = 250; c.strokeStyle = WOOD2; c.lineWidth = 8; c.strokeRect(x, 114, lw, h - 118); [196, 300, 400, 490].forEach(y => { c.fillStyle = WOOD2; c.fillRect(x, y, lw, 9); }); c.fillStyle = '#bcd0cc'; c.fillRect(x + 22, 218, lw - 44, 26); c.fillStyle = '#f4f4ef'; if (!i) { c.fillRect(x + 40, 330, 50, 64); c.fillRect(x + 110, 330, 50, 64); } c.fillStyle = '#f1c21c'; c.fillRect(i ? x + lw - 22 : x + 10, 330, 10, 64); } });
    const dM = bas('#ffffff', { map: doorT }); plane(2.6, 2.9, 0.02, 1.45, 2.3, Math.PI / 2, dM); plane(2.6, 2.9, 0.02, 1.45, 11.0, Math.PI / 2, dM);
    const blindT = tex(256, 160, (c, w, h) => { c.fillStyle = '#8f959b'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe9d6'; c.fillRect(5, 8, w - 10, h - 16); c.fillStyle = '#ded6be'; c.fillRect(w / 2 - 2, 8, 4, h - 16); c.fillStyle = '#c9cdd0'; c.fillRect(0, 0, w, 8); c.fillStyle = '#d9d3c0'; c.fillRect(5, h - 12, w - 10, 4); });
    const bM = bas('#ffffff', { map: blindT }); if (HE) { const wwT = tex(760, 320, (c, w, h) => { c.fillStyle = '#3d4147'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.75)'; for (let x = 30; x < w; x += 150) c.fillRect(x, 60 + (x % 70), 90, 6); c.fillStyle = '#5a4a42'; c.fillRect(0, 150, w, 60); for (let i = 0; i < 3; i++) { const x = i * (w / 3); grain(c, x, 0, 14, h, WOOD); grain(c, x + w / 3 - 14, 0, 14, h, WOOD); grain(c, x + w / 6 - 7, 0, 14, h, WOOD); grain(c, x, 0, w / 3, 12, WOOD); grain(c, x, h - 12, w / 3, 12, WOOD); grain(c, x, 92, w / 3, 10, WOOD); } }); plane(3.3, 1.45, 0.02, 1.95, 7.95, Math.PI / 2, bas('#ffffff', { map: wwT })); }
    else [[4.0, 6.3], [7.4, 9.6]].forEach(q => plane(q[1] - q[0], 1.4, 0.02, 1.9, (q[0] + q[1]) / 2, Math.PI / 2, bM));
    [0.72, 0.86].forEach(z => mbox(0, 1.2, z, 0.012, 1.34, z + 0.1, '#f3f1ea')); mbox(0.3, 1.5, 0.2, 0.315, 1.62, 0.32, '#d7332b');
    /* 창 쪽: 포스터, 블라인드 창, 환풍기, 아래가 보이는 창과 안전 봉 */
    if (!HE) ['#2f9aa8', '#7fb7dd', '#2f9aa8'].forEach((k, i) => { mbox(W - 0.012, 1.25, 1.5 + i * 0.85, W, 2.3, 2.15 + i * 0.85, '#f4f4ef'); mbox(W - 0.016, 1.3, 1.55 + i * 0.85, W - 0.012, 1.62, 2.1 + i * 0.85, k); [1.72, 1.9, 2.08].forEach(y => mbox(W - 0.016, y - 0.42, 1.58 + i * 0.85, W - 0.012, y - 0.32, 2.07 + i * 0.85, '#dfe6ea')); });
    if (!HE) plane(2.4, 1.4, W - 0.02, 1.9, 7.2, -Math.PI / 2, bM);
    if (!HE) [8.75, 9.2].forEach(z => { mbox(W - 0.05, 2.0, z - 0.2, W, 2.4, z + 0.2, '#f4f4f0'); const f = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), K.M('#cfd6da')); f.rotation.y = -Math.PI / 2; f.position.set(W - 0.055, 2.2, z); g.add(f); });
    const winT = tex(512, 300, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe0ea'); gr.addColorStop(1, '#dfe6e2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#e3c98a'; c.fillRect(0, 190, w, 110); c.fillStyle = '#8fa39a'; c.fillRect(300, 120, 212, 80); c.fillStyle = '#eef0ee'; c.fillRect(0, h - 9, w, 9); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 9, i * (w / 4) - (i ? 5 : 0)), 0, 10, h); c.fillStyle = '#efe9d6'; c.fillRect(0, 0, w, 120); c.fillStyle = '#ded6be'; c.fillRect(0, 116, w, 5); c.fillRect(w / 2 - 2, 0, 4, 118); c.fillStyle = '#8f959b'; c.fillRect(0, 0, w, 7); c.fillStyle = '#c9a57a'; c.fillRect(0, 214, w, 7); c.fillRect(0, 246, w, 7); });
    if (HE) { const opT = tex(512, 300, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe0ea'); gr.addColorStop(1, '#dfe6e2'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#d9d3c4'; c.fillRect(60, 40, 200, 260); c.fillRect(320, 70, 192, 230); c.fillStyle = '#b9c7cf'; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) c.fillRect(74 + i * 72, 60 + r * 60, 36, 30); c.fillStyle = '#eef0ee'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 9, w, 9); c.fillRect(0, 112, w, 9); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 9, i * (w / 4) - (i ? 5 : 0)), 0, 10, h); c.fillStyle = '#c9cdd0'; c.fillRect(0, 214, w, 7); c.fillRect(0, 246, w, 7); }); const opM = bas('#ffffff', { map: opT }); [[1.2, 3.9], [5.9, 8.6], [9.4, 12.0]].forEach(q => plane(q[1] - q[0], 1.5, W - 0.02, 1.92, (q[0] + q[1]) / 2, -Math.PI / 2, opM)); mbox(W - 0.08, 1.12, 1.1, W, 1.16, 4.0, '#c9c6bd'); }
    else plane(2.5, 1.45, W - 0.02, 1.88, 10.7, -Math.PI / 2, bas('#ffffff', { map: winT })); mbox(W - 0.08, 1.12, 5.9, W, 1.16, 12.1, '#c9c6bd');
    /* 낮은 수납장(문 색이 방마다 다름)과 노란 바구니 */
    const cabinet = (z0, z1) => { mbox(W - 0.55, 0.06, z0, W - 0.02, 0.84, z1, '#f4f4f0'); mbox(W - 0.58, 0.84, z0 - 0.02, W, 0.88, z1 + 0.02, '#fbfbf8'); const n = Math.round((z1 - z0) / 0.45), dw = (z1 - z0) / n; for (let i = 0; i < n; i++) { const s = z0 + i * dw; if (i % 4 === 2) [0.1, 0.36, 0.62].forEach(y => { mbox(W - 0.56, y, s + 0.01, W - 0.55, y + 0.22, s + dw - 0.01, '#f4f4f0'); mbox(W - 0.565, y + 0.09, s + dw / 2 - 0.06, W - 0.56, y + 0.12, s + dw / 2 + 0.06, '#8f959b'); }); else { mbox(W - 0.56, 0.1, s + 0.01, W - 0.55, 0.82, s + dw - 0.01, i % 4 < 2 ? C.cab : '#f4f4f0'); mbox(W - 0.565, 0.5, s + dw - 0.07, W - 0.56, 0.62, s + dw - 0.04, '#8f959b'); } }
      blk(W - 0.6, z0 - 0.03, W, z1 + 0.03); };
    if (!HE) { cabinet(2.3, 4.6); cabinet(5.5, 8.0); }
    /* 창 쪽 수납장 위의 과학 도구(두 방이 서로 다르다) */
    if (!HE) { const TY = 0.88, TX = W - 0.3;
      const add = (geo, col, x, y, z, o) => { const m = new THREE.Mesh(geo, o && o.mat ? o.mat : K.M(col)); m.position.set(x, y, z); if (o) { m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0); if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]); } g.add(m); return m; };
      const cyl = (r0, r1, h, n) => new THREE.CylinderGeometry(r0, r1, h, n || 14), sph = r => new THREE.SphereGeometry(r, 14, 10), bxg = (a, b, c) => new THREE.BoxGeometry(a, b, c);
      const glass = new THREE.MeshBasicMaterial({ color: '#dff1f5', transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
      const globe = z => { const gt = tex(256, 128, (c, w, h) => { c.fillStyle = '#3f8fd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#5fae5a'; const R = rnd(31); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(R() * w, 20 + R() * 88, 14 + R() * 26, 9 + R() * 18, R() * 3, 0, 7); c.fill(); } c.fillStyle = '#f4f4ef'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); });
        add(sph(0.13), 0, TX, TY + 0.21, z, { mat: lam('#ffffff', { map: gt }), rz: 0.4 }); add(cyl(0.085, 0.1, 0.03), '#3a3d42', TX, TY + 0.015, z); add(cyl(0.012, 0.012, 0.07), '#3a3d42', TX, TY + 0.06, z); add(new THREE.TorusGeometry(0.146, 0.008, 6, 20, Math.PI), '#c9a24a', TX, TY + 0.21, z, { ry: Math.PI / 2, rz: -Math.PI / 2 }); };
      const micro = z => { add(bxg(0.16, 0.022, 0.12), '#2b2d31', TX, TY + 0.011, z); add(bxg(0.03, 0.22, 0.035), '#f1f1ee', TX + 0.05, TY + 0.12, z, { rz: 0.22 }); add(bxg(0.1, 0.012, 0.1), '#2b2d31', TX - 0.01, TY + 0.1, z); add(cyl(0.02, 0.02, 0.15), '#f1f1ee', TX - 0.02, TY + 0.22, z, { rz: 0.5 }); add(cyl(0.014, 0.014, 0.04), '#2b2d31', TX - 0.062, TY + 0.293, z, { rz: 0.5 }); add(cyl(0.012, 0.009, 0.05), '#c9cdd0', TX + 0.005, TY + 0.15, z, { rz: 0.5 }); };
      const beaker = (z, col, r, h, dx) => { add(cyl(r, r, h, 16), 0, TX + (dx || 0), TY + h / 2, z, { mat: glass }); add(cyl(r * 0.9, r * 0.9, h * 0.5, 16), col, TX + (dx || 0), TY + h * 0.26, z); };
      const flask = (z, col, dx) => { add(cyl(0.018, 0.07, 0.14, 16), 0, TX + (dx || 0), TY + 0.07, z, { mat: glass }); add(cyl(0.038, 0.066, 0.06, 16), col, TX + (dx || 0), TY + 0.032, z); add(cyl(0.018, 0.018, 0.05, 12), 0, TX + (dx || 0), TY + 0.165, z, { mat: glass }); };
      const rack = z => { add(bxg(0.07, 0.015, 0.3), '#c9a26c', TX, TY + 0.008, z); add(bxg(0.07, 0.012, 0.3), '#c9a26c', TX, TY + 0.09, z); [-0.14, 0.14].forEach(o => add(bxg(0.07, 0.1, 0.012), '#c9a26c', TX, TY + 0.05, z + o)); ['#d8343f', '#3f7fc9', '#4c9a52', '#f1c93a', '#8a5bb0'].forEach((k, i) => { add(cyl(0.012, 0.012, 0.14, 10), 0, TX, TY + 0.085, z - 0.1 + i * 0.05, { mat: glass }); add(cyl(0.01, 0.01, 0.06, 10), k, TX, TY + 0.05, z - 0.1 + i * 0.05); }); };
      const balance = z => { add(bxg(0.1, 0.02, 0.2), '#3a3d42', TX, TY + 0.01, z); add(cyl(0.012, 0.012, 0.24), '#c9cdd0', TX, TY + 0.14, z); add(bxg(0.015, 0.012, 0.4), '#c9cdd0', TX, TY + 0.255, z); [-0.19, 0.19].forEach(o => { add(bxg(0.004, 0.11, 0.004), '#8f959b', TX, TY + 0.2, z + o); add(cyl(0.065, 0.055, 0.012, 16), '#d9b24a', TX, TY + 0.142, z + o); }); };
      const pot = z => { add(cyl(0.07, 0.05, 0.1), '#c9603f', TX, TY + 0.05, z); [[0, 0.17, 0], [0.05, 0.14, 0.04], [-0.05, 0.15, -0.03], [0.01, 0.2, -0.05]].forEach(q => add(sph(0.05), '#4c9a52', TX + q[0], TY + q[1], z + q[2], { s: [1, 1.3, 1] })); };
      const rocks = z => { add(bxg(0.2, 0.03, 0.28), '#c9a26c', TX, TY + 0.015, z); ['#8f8d88', '#c9603f', '#e8e2c6', '#5b6a8a', '#d9b24a', '#6f6d69'].forEach((k, i) => add(new THREE.DodecahedronGeometry(0.028), k, TX - 0.045 + (i % 2) * 0.09, TY + 0.055, z - 0.09 + Math.floor(i / 2) * 0.09)); };
      const solar = z => { add(cyl(0.09, 0.1, 0.02), '#2b2d31', TX, TY + 0.01, z); add(cyl(0.008, 0.008, 0.2), '#8f959b', TX, TY + 0.11, z); add(sph(0.065), '#f1c93a', TX, TY + 0.24, z); [[0.13, '#8f8d88', 0.018], [-0.19, '#3f8fd0', 0.026], [0.27, '#d8553f', 0.022], [-0.36, '#d9b27a', 0.045]].forEach((q, i) => { add(bxg(0.005, 0.005, Math.abs(q[0])), '#8f959b', TX, TY + 0.2 - i * 0.012, z + q[0] / 2); add(sph(q[2]), q[1], TX, TY + 0.2 - i * 0.012, z + q[0]); }); };
      const scope = z => { const top = new THREE.Vector3(TX, TY + 0.27, z); [[0.11, 0], [-0.06, 0.1], [-0.06, -0.1]].forEach(q => { const ft = new THREE.Vector3(TX + q[0], TY, z + q[1]), d = ft.clone().sub(top), m = add(cyl(0.007, 0.007, d.length(), 8), '#2b2d31', (top.x + ft.x) / 2, (top.y + ft.y) / 2, (top.z + ft.z) / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); });
        const tg = new THREE.Group(); tg.position.set(TX, TY + 0.3, z); tg.rotation.x = 0.45; g.add(tg); const part = (geo, col, zz) => { const m = new THREE.Mesh(geo, K.M(col)); m.rotation.x = Math.PI / 2; m.position.z = zz; tg.add(m); };
        part(cyl(0.036, 0.036, 0.42, 16), '#f4f4f0', 0); part(cyl(0.04, 0.04, 0.05, 16), '#2b2d31', -0.2); part(cyl(0.016, 0.016, 0.07, 10), '#2b2d31', 0.24); };
      const magnets = z => { [[0, -0.08], [0.06, 0.02]].forEach(q => { add(bxg(0.035, 0.02, 0.09), '#d8343f', TX + q[0], TY + 0.01, z + q[1] - 0.045); add(bxg(0.035, 0.02, 0.09), '#2f5fc0', TX + q[0], TY + 0.01, z + q[1] + 0.045); }); add(bxg(0.03, 0.03, 0.14), '#d8343f', TX - 0.08, TY + 0.015, z + 0.16); [0.105, 0.215].forEach(o => add(bxg(0.1, 0.03, 0.03), '#d8343f', TX - 0.03, TY + 0.015, z + o)); [0.105, 0.215].forEach(o => add(bxg(0.03, 0.031, 0.031), '#c9cdd0', TX + 0.035, TY + 0.015, z + o)); };
      const molecule = z => { const c0 = [TX, TY + 0.13, z]; add(cyl(0.05, 0.06, 0.015), '#3a3d42', TX, TY + 0.008, z); add(cyl(0.006, 0.006, 0.1), '#8f959b', TX, TY + 0.06, z); add(sph(0.045), '#2b2d31', c0[0], c0[1], c0[2]); [[0, 0.1, 0, '#d8343f'], [0.07, -0.02, 0.07, '#f4f4ef'], [-0.08, -0.01, 0.04, '#f4f4ef'], [0.01, -0.02, -0.1, '#3f7fc9']].forEach(q => { add(sph(0.03), q[3], c0[0] + q[0], c0[1] + q[1], c0[2] + q[2]); const m = add(cyl(0.007, 0.007, Math.hypot(q[0], q[1], q[2]), 8), '#c9cdd0', c0[0] + q[0] / 2, c0[1] + q[1] / 2, c0[2] + q[2] / 2); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(q[0], q[1], q[2]).normalize()); }); };
      const lamp = z => { add(cyl(0.05, 0.055, 0.06, 16), 0, TX, TY + 0.03, z, { mat: glass }); add(cyl(0.045, 0.05, 0.03, 16), '#8fb8e6', TX, TY + 0.017, z); add(cyl(0.02, 0.025, 0.04, 12), '#3a3d42', TX, TY + 0.08, z); add(new THREE.TorusGeometry(0.07, 0.006, 6, 18), '#3a3d42', TX, TY + 0.17, z + 0.2, { rx: Math.PI / 2 }); [[0.06, 0], [-0.03, 0.052], [-0.03, -0.052]].forEach(q => add(cyl(0.005, 0.005, 0.17, 8), '#3a3d42', TX + q[0], TY + 0.085, z + 0.2 + q[1])); add(bxg(0.13, 0.004, 0.13), '#c9cdd0', TX, TY + 0.176, z + 0.2); };
      if (no === 2) { globe(2.65); micro(3.1); micro(3.5); rack(4.0); pot(4.38); beaker(5.72, '#3f7fc9', 0.05, 0.11); beaker(5.9, '#f1c93a', 0.04, 0.09, -0.08); beaker(6.02, '#4c9a52', 0.035, 0.08, 0.05); balance(6.6); flask(7.15, '#d8343f'); flask(7.33, '#8a5bb0', -0.07); rocks(7.72); }
      else { solar(2.95); scope(3.75); molecule(4.3); magnets(5.75); micro(6.35); lamp(6.75); flask(7.3, '#4c9a52'); flask(7.46, '#f08a3c', -0.07); rack(7.75); }
    }
    /* 실험복 걸이(흰 가운)와 검은 건조대, 소화기 */
    if (!HE) {
    mbox(W - 0.75, 1.62, 8.9, W - 0.72, 1.65, 10.9, '#f1f1ee'); [8.9, 10.87].forEach(z => { mbox(W - 0.75, 0, z, W - 0.72, 1.62, z + 0.03, '#f1f1ee'); mbox(W - 0.95, 0, z, W - 0.5, 0.04, z + 0.03, '#f1f1ee'); });
    for (let z = 8.98; z < 10.85; z += 0.13) { mbox(W - 0.96, 0.62 + (Math.floor(z * 10) % 3) * 0.04, z, W - 0.52, 1.58, z + 0.1, '#fbfbf8'); mbox(W - 0.9, 1.58, z + 0.03, W - 0.58, 1.62, z + 0.07, '#bfe3a0'); } blk(W - 1.0, 8.85, W, 10.95);
    [[11.2, 0], [11.6, 0]].forEach(q => { mbox(W - 0.5, 0, q[0], W - 0.47, 0.75, q[0] + 0.03, '#1b1c1f'); mbox(W - 0.1, 0, q[0], W - 0.07, 0.75, q[0] + 0.03, '#1b1c1f'); }); [0.25, 0.5, 0.74].forEach(y => mbox(W - 0.5, y, 11.2, W - 0.07, y + 0.02, 11.63, '#1b1c1f')); blk(W - 0.55, 11.15, W, 11.68);
    mbox(W - 0.28, 0, 8.3, W - 0.12, 0.42, 8.46, '#d3262b'); mbox(W - 0.23, 0.42, 8.35, W - 0.17, 0.52, 8.41, '#1b1c1f');
    }
    /* 뒤쪽: 준비실 나무 문, 수납장, 개수대(수도꼭지 넷), 식기세척기 */
    const sdT = tex(200, 460, (c, w, h) => { grain(c, 0, 0, w, h, '#a98463'); c.strokeStyle = '#8a6a4c'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 4); c.fillStyle = '#c9cdd0'; c.fillRect(FLIP ? 18 : w - 40, 250, 22, 8); c.fillStyle = '#f4f4ef'; c.fillRect(FLIP ? 30 : w - 62, 150, 30, 40); });
    plane(1.0, 2.2, 7.6, 1.1, D - 0.02, Math.PI, bas('#ffffff', { map: sdT })); mbox(6.6, 1.35, D - 0.05, 6.95, 1.9, D, '#b9bec2');
    if (!HE) { mbox(5.95, 0, D - 0.5, 6.6, 0.95, D - 0.02, '#e9dcbc'); mbox(6.27, 0.05, D - 0.51, 6.28, 0.92, D - 0.5, '#cbb98f'); blk(5.9, D - 0.55, 6.65, D); }
    mbox(2.6, 0.06, D - 0.62, 5.8, 0.82, D - 0.02, '#f4f4f0'); mbox(2.57, 0.82, D - 0.65, 5.83, 0.87, D, '#fbfbf8'); for (let i = 0; i < 7; i++) mbox(2.64 + i * 0.45, 0.1, D - 0.63, 3.05 + i * 0.45, 0.8, D - 0.62, HE ? '#c9cdd2' : '#fbfbf8');
    [3.0, 3.8, 4.6, 5.4].forEach(x => { mbox(x - 0.25, 0.872, D - 0.52, x + 0.25, 0.876, D - 0.16, '#b9bec2'); mbox(x - 0.02, 0.87, D - 0.14, x + 0.02, 1.08, D - 0.1, '#c9cdd0'); mbox(x - 0.02, 1.05, D - 0.3, x + 0.02, 1.08, D - 0.1, '#c9cdd0'); });
    if (no === 2) { mbox(1.9, 0, D - 0.62, 2.5, 0.84, D - 0.02, '#8f8f8c'); mbox(1.94, 0.7, D - 0.625, 2.46, 0.8, D - 0.62, '#3a3d42'); } blk(no === 2 ? 1.85 : 2.55, D - 0.68, 5.85, D);
    /* 앞쪽: 화이트보드(세 쪽), 교사 책상과 모니터 둘, 작은 개수대, 큰 화면(이동식) */
    const brd = tex(1024, 280, (c, w, h) => { c.fillStyle = '#b9bec0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbfbf8'; c.fillRect(8, 8, w - 16, h - 24); c.fillStyle = '#c9cdd0'; [w / 3, w * 2 / 3].forEach(x => c.fillRect(x - 4, 8, 8, h - 24)); c.fillStyle = '#d0d3d5'; c.fillRect(8, h - 16, w - 16, 8); });
    plane(4.6, 1.3, 4.6, 1.6, 0.03, 0, bas('#ffffff', { map: brd }));
    mbox(3.9, 0.74, 1.35, 6.5, 0.78, 2.05, C.top); mbox(3.9, 0, 1.35, 6.5, 0.74, 1.4, '#f4f4f0'); mbox(3.9, 0, 1.35, 3.95, 0.74, 2.05, '#f4f4f0'); mbox(6.45, 0, 1.35, 6.5, 0.74, 2.05, '#f4f4f0'); mbox(3.9, 0.06, 2.0, 6.5, 0.74, 2.05, '#f4f4f0');
    if (!HE) [4.75, 5.4].forEach(x => { mbox(x - 0.3, 0.98, 1.6, x + 0.3, 1.36, 1.63, '#15171a'); mbox(x - 0.03, 0.78, 1.58, x + 0.03, 0.98, 1.61, '#2b2d31'); mbox(x - 0.1, 0.78, 1.52, x + 0.1, 0.795, 1.68, '#2b2d31'); }); if (!HE) mbox(4.0, 0.78, 1.5, 4.4, 0.98, 1.9, '#f1f1ee');
    { const sx = HE ? 3.32 : 0; mbox(3.2 + sx, 0, 1.35, 3.88 + sx, 0.78, 2.05, '#f4f4f0'); mbox(3.28 + sx, 0.782, 1.45, 3.8 + sx, 0.786, 1.95, '#b9bec2'); mbox(3.5 + sx, 0.78, 1.42, 3.54 + sx, 1.0, 1.46, '#c9cdd0'); mbox(3.5 + sx, 0.97, 1.42, 3.54 + sx, 1.0, 1.62, '#c9cdd0'); blk(HE ? 3.85 : 3.15, 1.3, HE ? 7.25 : 6.55, 2.1); }
    if (HE) { /* 실과실: 교사 책상 왼쪽의 보조 책상과 모니터, 뒤쪽 개수대 앞 작업대, 구석의 여분 의자 */
      mbox(2.5, 0.72, 1.3, 3.85, 0.75, 1.95, '#f4f4f0'); [[2.52, 1.32], [3.8, 1.32], [2.52, 1.9], [3.8, 1.9]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.04, 0.72, q[1] + 0.04, '#f4f4f0')); mbox(2.85, 0.93, 1.5, 3.5, 1.33, 1.53, '#15171a'); mbox(3.14, 0.75, 1.48, 3.2, 0.93, 1.51, '#2b2d31'); mbox(3.05, 0.75, 1.42, 3.3, 0.765, 1.58, '#2b2d31'); mbox(2.95, 0.75, 1.7, 3.4, 0.765, 1.84, '#2b2d31'); blk(2.45, 1.25, 3.9, 2.0);
      mbox(4.0, 0.72, 11.2, 5.6, 0.76, 11.85, C.top); mbox(4.0, 0.3, 11.22, 5.6, 0.72, 11.25, '#f4f4f0'); [[4.02, 11.22], [5.54, 11.22], [4.02, 11.8], [5.54, 11.8]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.04, 0.72, q[1] + 0.04, '#f4f4f0')); blk(3.95, 11.15, 5.65, 11.9);
      [[1.0, 12.45], [1.5, 12.45]].forEach(q => { mbox(q[0] - 0.2, 0.42, q[1] - 0.2, q[0] + 0.2, 0.46, q[1] + 0.2, '#2f4a70'); mbox(q[0] - 0.2, 0.5, q[1] + 0.17, q[0] + 0.2, 0.82, q[1] + 0.2, '#2f4a70'); [[-0.19, -0.19], [0.17, -0.19], [-0.19, 0.17], [0.17, 0.17]].forEach(l => mbox(q[0] + l[0], 0, q[1] + l[1], q[0] + l[0] + 0.02, 0.42, q[1] + l[1] + 0.02, '#f1f1ee')); }); blk(0.75, 12.2, 1.75, 12.7);
      mbox(0, 0.25, 0.3, 0.03, 0.85, 0.6, '#b9bec2'); }
    mbox(7.1, 1.05, 0.72, 8.6, 1.95, 0.78, '#15171a'); mbox(7.14, 1.09, 0.78, 8.56, 1.91, 0.785, '#23262b'); [7.5, 8.2].forEach(x => mbox(x - 0.03, 0, 0.7, x + 0.03, 1.05, 0.76, '#1b1c1f')); mbox(7.3, 0, 0.5, 8.4, 0.06, 1.0, '#1b1c1f'); blk(7.05, 0.45, 8.65, 1.05);
    if (!HE) [[8.8, 0.25, '#8a8f96'], [8.8, 0.62, '#9ea3aa'], [8.8, 0.99, '#8a8f96']].forEach(q => mbox(q[0], q[1] - 0.25, 1.2, q[0] + 0.5, q[1] + 0.1, 1.7, q[2])); if (!HE) blk(8.75, 1.15, W, 1.75);
    /* 실험대 8개(두 줄 네 열): 색 유리 상판에 흰 몸체, 회색 의자 넷씩 */
    const CHR = HE ? '#3f5f86' : '#c7c7c4';
    [3.0, 6.3].forEach(x => (HE ? [4.5, 6.9, 9.3] : [4.3, 6.5, 8.7, 10.9]).forEach(z => {
      mbox(x - 0.45, 0.74, z - 0.8, x + 0.45, 0.8, z + 0.8, '#fbfbf8'); mbox(x - 0.4, 0.8, z - 0.75, x + 0.4, 0.806, z + 0.75, C.top); mbox(x - 0.42, 0.3, z - 0.77, x + 0.42, 0.74, z + 0.77, '#f4f4f0'); [[-0.43, -0.78], [0.38, -0.78], [-0.43, 0.73], [0.38, 0.73]].forEach(q => mbox(x + q[0], 0, z + q[1], x + q[0] + 0.05, 0.3, z + q[1] + 0.05, '#f1f1ee'));
      if (!HE) { mbox(x - 0.12, 0.38, z + 0.772, x + 0.12, 0.68, z + 0.776, '#f6efe9'); mbox(x - 0.1, 0.62, z + 0.776, x + 0.1, 0.66, z + 0.779, '#d7332b'); }
      [-1, 1].forEach(sd => [-0.38, 0.38].forEach(o => { const cx = x + sd * 0.72, cz = z + o; mbox(cx - 0.2, 0.42, cz - 0.2, cx + 0.2, 0.46, cz + 0.2, CHR); mbox(cx + sd * 0.17, 0.5, cz - 0.2, cx + sd * 0.2, 0.82, cz + 0.2, CHR); [[-0.19, -0.19], [0.17, -0.19], [-0.19, 0.17], [0.17, 0.17]].forEach(l => mbox(cx + l[0], 0, cz + l[1], cx + l[0] + 0.02, 0.42, cz + l[1] + 0.02, '#f1f1ee')); }));
      blk(x - 0.93, z - 0.82, x + 0.93, z + 0.82);
    }));
    mflush();
    /* 과학실1은 통째로 뒤집어 놓는다 */
    let root = g; const fz = z => FLIP ? D - z : z, fy = a => FLIP ? Math.PI - a : a;
    if (FLIP) { root = new THREE.Group(); g.scale.z = -1; g.position.z = D; root.add(g); }
    root.add(new THREE.AmbientLight(0xffffff, 0.88)); const sun = new THREE.DirectionalLight(0xffffff, 0.24); sun.position.set(6, 8, 4); root.add(sun);
    const B = FLIP ? blocks.map(b => [b[0], D - b[3], b[2], D - b[1]]) : blocks;
    const SP = [[1.2, 2.3, -Math.PI / 2 - 0.3], [4.75, 11.6, 0], [4.75, 3.0, Math.PI], [8.2, 6.9, Math.PI / 2], [1.3, 7.6, -Math.PI / 2]];
    return {
      name: ART ? '미술실' : HE ? '실과실' : '과학실' + no, group: root, size: { w: W, d: D, h: H }, spawn: { x: 1.2, z: fz(2.3), yaw: fy(-Math.PI / 2 - 0.3) }, blocks: B, pad: 0.12,
      spots: SP.map(s => [s[0], fz(s[1]), fy(s[2])]), doors: [{ x: 0, z: fz(2.3), n: '앞문' }, { x: 0, z: fz(11.0), n: '뒷문' }], dispose: () => { }
    };
  }


  /* ───────── 컴퓨터실 ─────────
     서=복도 쪽(민트 벽, 나무 두 짝 미닫이 앞문과 뒷문, 가운데 나무틀 창 세 묶음), 북=앞(화이트보드, 벽걸이 TV, 교사 책상),
     동=바깥(높은 가로 창과 롤 블라인드, 흰 철제 선반), 남=뒤(회색 분전함, 작은 검은 선반) */
  function computer(THREE) {
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = 10, D = 11, H = 2.7, blocks = [];
    const CREAM = '#f3f1e8', MINT = '#8fd9bf', WOOD = '#c59a63', WOOD2 = '#a9804f';
    const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
    /* 바닥: 흰 바탕에 회색 얼룩 타일 */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#e9ebec'; c.fillRect(0, 0, w, h); const R = rnd(31); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? 'rgba(110,115,122,0.55)' : 'rgba(150,155,160,0.45)'; c.fillRect(R() * w, R() * h, 2 + R() * 4, 1.5 + R() * 2.5); } c.strokeStyle = 'rgba(150,152,156,0.6)'; c.lineWidth = 1.5; c.strokeRect(0.75, 0.75, w - 1.5, h - 1.5); }, W / 0.6, D / 0.6);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f4f3ee'; c.fillRect(0, 0, w, h); const R = rnd(9); c.fillStyle = 'rgba(120,118,110,0.4)'; for (let i = 0; i < 110; i++) c.fillRect(R() * w, R() * h, 2, 1.5); c.strokeStyle = 'rgba(150,148,140,0.5)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const wm = lam(CREAM);
    plane(W, H, W / 2, H / 2, 0, 0, wm); plane(W, H, W / 2, H / 2, D, Math.PI, wm); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wm);
    plane(D, H, 0, H / 2, D / 2, Math.PI / 2, lam(MINT));
    [[0, 0, W, 0.02], [0, D - 0.02, W, D], [W - 0.02, 0, W, D]].forEach(q => mbox(q[0], 0, q[1], q[2], 0.1, q[3], '#a9763f'));
    /* 복도 쪽(서) 벽 기둥 */
    mbox(0, 0, 7.75, 0.3, H, 8.35, MINT);
    /* 두 짝 미닫이 문: 위 젖빛 고창, 문 가운데 가로 작은 유리 */
    const doorT = (ww) => tex(Math.round(ww * 160), 432, (c, w, h) => {
      c.fillStyle = WOOD2; c.fillRect(0, 0, w, h); c.fillStyle = '#dfe4e2'; c.fillRect(10, 10, w / 2 - 14, 70); c.fillRect(w / 2 + 4, 10, w / 2 - 14, 70); c.fillStyle = '#f2c94c'; c.fillRect(w / 2 - 6, 40, 12, 10);
      [8, w / 2 + 2].forEach(lx => { const lw = w / 2 - 10; c.fillStyle = WOOD; c.fillRect(lx, 92, lw, h - 96); c.strokeStyle = 'rgba(90,55,20,0.4)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) c.strokeRect(lx + 8, 104 + i * 80, lw - 16, 72); c.fillStyle = '#e4ecec'; c.fillRect(lx + 22, 196, lw - 44, 22); });
      c.fillStyle = '#e9c07a'; c.fillRect(w / 2 - 22, 240, 8, 46); c.fillRect(w / 2 + 14, 240, 8, 46);
    });
    plane(2.2, 2.7, 0.025, 1.35, 1.6, Math.PI / 2, bas('#ffffff', { map: doorT(2.2) }));
    plane(2.0, 2.7, 0.025, 1.35, 9.6, Math.PI / 2, bas('#ffffff', { map: doorT(2.0) }));
    /* 가운데 나무틀 창 세 묶음 */
    const winT = tex(600, 260, (c, w, h) => { c.fillStyle = WOOD2; c.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { const x = 8 + i * (w - 16) / 6, ww = (w - 16) / 6 - 10; c.fillStyle = '#dfe9e8'; c.fillRect(x + 4, 10, ww, 50); c.fillRect(x + 4, 72, ww, h - 84); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x + 8, 76, ww * 0.3, h - 92); } c.fillStyle = WOOD; for (let k = 1; k < 3; k++) c.fillRect(k * w / 3 - 4, 0, 8, h); });
    plane(3.6, 1.55, 0.025, 1.75, 5.85, Math.PI / 2, bas('#ffffff', { map: winT }));
    /* 앞(북) 벽: 화이트보드(키보드 자판 그림), 벽걸이 TV */
    const bt = tex(900, 300, (c, w, h) => {
      c.fillStyle = '#9da3a8'; c.fillRect(0, 0, w, h); c.fillStyle = '#fbfbf8'; c.fillRect(10, 10, w - 20, h - 28); c.fillStyle = '#c9cdd1'; c.fillRect(10, h - 16, w - 20, 8);
      const kx = 560, ky = 60, kw = 300, kh = 140; c.fillStyle = '#cfe8f4'; c.fillRect(kx - 10, ky - 10, kw + 20, kh + 40); c.fillStyle = '#eef3f5'; c.fillRect(kx, ky, kw, kh);
      const CL = ['#f08a6a', '#f6c54a', '#8fd07a', '#6ab6e8', '#b79be6', '#9aa3ab'], R = rnd(5);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 13; i++) { c.fillStyle = r === 0 ? '#c9ced3' : CL[(i + r) % CL.length]; if (R() < 0.15) c.fillStyle = '#e7eaec'; c.fillRect(kx + 6 + i * 22.5 + (r % 2) * 6, ky + 6 + r * 26, 19, 21); }
      ['#f3a07c', '#f3a07c', '#f3a07c'].forEach((col, i) => { c.fillStyle = col; c.fillRect(kx + 20 + i * 90, ky + kh + 8, 60, 14); });
    });
    plane(4.2, 1.4, 4.6, 1.45, 0.025, 0, bas('#ffffff', { map: bt }));
    /* 교사 책상(모니터 두 대)과 검정 의자 */
    const DT = '#e9dfc6', LEG = '#f2f2ef', BK = '#16181b';
    const desk = (x0, z0, x1, z1, front) => { mbox(x0, 0.7, z0, x1, 0.74, z1, DT); [[x0, z0], [x1 - 0.05, z0], [x0, z1 - 0.05], [x1 - 0.05, z1 - 0.05]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.05, 0.7, q[1] + 0.05, LEG)); if (front) mbox(x0 + 0.05, 0.22, z0 + 0.01, x1 - 0.05, 0.68, z0 + 0.03, '#d9c9a4'); };
    const mon = (x, z) => { mbox(x - 0.28, 0.96, z - 0.02, x + 0.28, 1.3, z + 0.02, BK); mbox(x - 0.03, 0.74, z + 0.0, x + 0.03, 0.97, z + 0.04, '#2a2c30'); mbox(x - 0.12, 0.74, z - 0.06, x + 0.12, 0.755, z + 0.1, '#2a2c30'); };
    /* 교사 책상과 의자(일반 교실처럼 창 쪽 앞): 의자는 칠판 쪽에 있고 학생 쪽(남)을 본다. 모니터는 교사 쪽을 본다 */
    desk(7.0, 1.55, 8.6, 2.3, false); [7.45, 8.15].forEach(x => { mbox(x - 0.28, 0.96, 2.08, x + 0.28, 1.3, 2.12, BK); mbox(x - 0.03, 0.74, 2.12, x + 0.03, 0.97, 2.16, '#2a2c30'); mbox(x - 0.12, 0.74, 2.06, x + 0.12, 0.755, 2.22, '#2a2c30'); mbox(x - 0.22, 0.74, 1.7, x + 0.22, 0.76, 1.85, '#2b2e33'); });
    mbox(7.55, 0.42, 0.95, 8.05, 0.5, 1.4, BK); mbox(7.55, 0.5, 0.9, 8.05, 1.2, 0.96, BK); mbox(7.77, 0, 1.15, 7.83, 0.42, 1.21, '#3a3d42'); mbox(7.55, 0.02, 0.9, 8.05, 0.05, 1.45, '#3a3d42');
    blocks.push([6.9, 0.85, 8.7, 2.4]);
    /* 학생 자리: 나무색 상판 2인용 책상 3열 4줄, 모두 앞(북)을 본다. 모니터 두 대, 키보드, 마우스, 흰 웹캠, 연두 의자, 책상 아래 본체 */
    const CH = '#c8cf6e', CL2 = '#9aa0a6';
    [3.4, 5.1, 6.8, 8.5].forEach(z => [2.3, 5.0, 7.7].forEach(xc => {
      const x0 = xc - 0.8, x1 = xc + 0.8; desk(x0, z - 0.3, x1, z + 0.3, true);
      [xc - 0.4, xc + 0.4].forEach(x => {
        mon(x, z - 0.12); mbox(x - 0.05, 1.3, z - 0.07, x + 0.05, 1.36, z - 0.01, '#f4f4f0'); mbox(x - 0.01, 1.0, z - 0.03, x + 0.01, 1.3, z - 0.01, '#f4f4f0');
        mbox(x - 0.22, 0.74, z + 0.06, x + 0.22, 0.76, z + 0.2, '#2b2e33'); mbox(x + 0.25, 0.74, z + 0.05, x + 0.37, 0.745, z + 0.2, '#1b1c1f'); mbox(x + 0.29, 0.745, z + 0.1, x + 0.33, 0.77, z + 0.16, '#1b1c1f');
        mbox(x - 0.1, 0, z - 0.25, x + 0.1, 0.42, z + 0.15, '#1d1f23');
        const cz = z + 0.62; mbox(x - 0.2, 0.42, cz - 0.18, x + 0.2, 0.46, cz + 0.18, CH); mbox(x - 0.2, 0.5, cz + 0.16, x + 0.2, 0.84, cz + 0.2, CH);
        [[x - 0.18, cz - 0.16], [x + 0.15, cz - 0.16], [x - 0.18, cz + 0.13], [x + 0.15, cz + 0.13]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.42, q[1] + 0.03, CL2));
      });
      blocks.push([x0, z - 0.3, x1, z + 0.85]);
    }));
    /* 바깥(동) 벽: 높은 가로 창 두 개(2단 회색 틀, 안전 봉)와 롤 블라인드, 흰 철제 선반 */
    const owT = tex(512, 220, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c9dce6'); gr.addColorStop(1, '#e3ecee'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#7d8388'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); c.fillRect(0, h * 0.48, w, 8); for (let i = 0; i <= 4; i++) c.fillRect(Math.min(w - 8, i * w / 4 - (i ? 4 : 0)), 0, 8, h); });
    [[2.2, 4.6], [6.2, 8.6]].forEach(q => { plane(q[1] - q[0], 0.85, W - 0.025, 1.85, (q[0] + q[1]) / 2, -Math.PI / 2, bas('#ffffff', { map: owT })); mbox(W - 0.1, 1.38, q[0] - 0.05, W, 1.42, q[1] + 0.05, '#cfcdc6'); [1.55, 1.75].forEach(y => mbox(W - 0.12, y, q[0], W - 0.09, y + 0.03, q[1], '#d9dde0')); mbox(W - 0.12, 2.3, q[0] - 0.05, W - 0.02, 2.42, q[1] + 0.05, '#e9e4d6'); mbox(W - 0.06, 2.28, q[0], W - 0.05, 2.32, q[1], '#ded8c7'); });
    mbox(W - 0.55, 0, 9.3, W - 0.05, 1.85, 10.85, '#f4f4f1');
    [0.05, 0.6, 1.2, 1.8].forEach(y => mbox(W - 0.55, y, 9.3, W - 0.05, y + 0.03, 10.85, '#e6e6e2'));
    [['#f2c12e', 9.4], ['#f2c12e', 9.8], ['#e9a82a', 10.2], ['#7fb0e0', 10.5]].forEach(q => mbox(W - 0.5, 0.08, q[1], W - 0.12, 0.3, q[1] + 0.32, q[0])); mbox(W - 0.5, 0.63, 9.5, W - 0.15, 0.95, 9.75, '#58b2d8'); mbox(W - 0.5, 0.63, 10.3, W - 0.2, 0.85, 10.7, '#f4f4f0');
    blocks.push([W - 0.6, 9.25, W, 10.9]);
    /* 뒤(남) 벽: 회색 분전함, 작은 검은 선반 */
    mbox(3.0, 1.15, D - 0.06, 3.75, 2.05, D, '#a9aeb2'); mbox(3.05, 1.2, D - 0.065, 3.7, 2.0, D - 0.06, '#b9bdc0'); mbox(3.3, 1.75, D - 0.07, 3.45, 1.85, D - 0.065, '#d33a2f');
    mbox(0.6, 0, D - 0.4, 1.5, 0.03, D - 0.05, '#1b1c1f'); [0.4, 0.8].forEach(y => mbox(0.6, y, D - 0.4, 1.5, y + 0.03, D - 0.05, '#c59a63')); [[0.6, D - 0.4], [1.47, D - 0.4], [0.6, D - 0.08], [1.47, D - 0.08]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.83, q[1] + 0.03, '#1b1c1f')); blocks.push([0.55, D - 0.45, 1.55, D]);
    /* 천장: 긴 LED 등, 사각 에어컨 두 대 */
    const lm = bas('#fffef6'); [[2.0, 2.4], [5.0, 2.4], [8.0, 2.4], [2.0, 6.4], [5.0, 6.4], [8.0, 6.4], [2.0, 9.6], [5.0, 9.6], [8.0, 9.6]].forEach(q => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.3), lm); m.rotation.x = Math.PI / 2; m.position.set(q[0], H - 0.01, q[1]); g.add(m); });
    [[3.5, 4.4], [6.5, 8.0]].forEach(q => { mbox(q[0] - 0.45, H - 0.07, q[1] - 0.45, q[0] + 0.45, H, q[1] + 0.45, '#f4f4f0'); mbox(q[0] - 0.25, H - 0.075, q[1] - 0.25, q[0] + 0.25, H - 0.07, q[1] + 0.25, '#c9ccc8'); });
    mflush();
    /* 실제 교실은 앞뒤가 반대: 칠판과 교사 책상이 남쪽 끝(복도에서 들어오면 안쪽 문 쪽)에 있다. 통째로 남북을 뒤집는다 */
    const root = new THREE.Group(); g.scale.z = -1; g.position.z = D; root.add(g);
    const fz = z => D - z, fy = a => Math.PI - a;
    {const tvT = tex(512, 288, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#22344f'); gr.addColorStop(1, '#3d6a92'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,255,255,0.95)'; c.font = '700 52px sans-serif'; c.fillText('여기는', w / 2, h / 2 - 46); c.fillStyle = '#ffe28a'; c.font = '800 66px sans-serif'; c.fillText('컴퓨터실입니다', w / 2, h / 2 + 34); });
      const tv = new THREE.Group(); tv.position.set(W - 0.8, 0, D - 0.75); tv.rotation.y = Math.PI + 0.45; root.add(tv);
      const tb = (x0, y0, z0, x1, y1, z1, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), lam(c)); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); tv.add(m); };
      tb(-0.85, 1.35, -0.03, 0.85, 2.32, 0.03, '#15171a'); const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.9), bas('#ffffff', { map: tvT })); scr.position.set(0, 1.835, 0.032); tv.add(scr);
      tb(-0.04, 0.08, -0.06, 0.04, 1.4, -0.02, '#8d9296'); tb(-0.5, 0.02, -0.3, 0.5, 0.08, 0.3, '#3a3d42'); blocks.push([W - 1.4, 0.15, W - 0.2, 1.35]);}
    root.add(new THREE.AmbientLight(0xffffff, 0.84)); const sun = new THREE.DirectionalLight(0xffffff, 0.28); sun.position.set(8, 7, 4); root.add(sun);
    return {
      name: '컴퓨터실', group: root, size: { w: W, d: D, h: H }, spawn: { x: 0.9, z: fz(9.6), yaw: fy(-Math.PI / 2) }, blocks: blocks.map(b => [b[0], D - b[3], b[2], D - b[1]]), pad: 0.13,
      spots: [[0.9, 1.6, -Math.PI / 2], [5.0, 10.2, 0], [9.2, 2.2, Math.PI * 0.75], [0.9, 9.6, -Math.PI / 2]].map(q => [q[0], fz(q[1]), fy(q[2])]),
      doors: [{ x: 0, z: fz(9.6), n: '뒷문' }, { x: 0, z: fz(1.6), n: '앞문' }], dispose: () => { }
    };
  }

  /* ───────── 돌봄교실 1, 2, 3 ─────────
     북쪽(z=0) 복도(나무 미닫이문), 남쪽(z=D) 창(롤 블라인드, 아래 흰 수납장), 서쪽(x=0) 앞(연두 수납장 위 칠판 3칸, 가운데 TV),
     동쪽(x=W) 뒤(흰색과 연두 2단 사물함, 태극기, 옆방 문). 바닥은 회색. 이동식 흰 가림막은 두지 않는다 */
  function care(THREE) {
    const K = kit(THREE), { g, lam, bas, box, plane, tex, mbox, mflush, flagTex } = K;
    const W = 9, D = 7.5, H = 2.9, blocks = [];
    const CREAM = '#f3f1e4', LIME = '#9fcd4a', LIME2 = '#b4d86a', WHITE = '#f6f6f2', WOOD = '#c4a27a', WOOD2 = '#a98660';
    /* 바닥(회색 비닐 타일), 천장 타일, 벽 */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#9a9c9c'; c.fillRect(0, 0, w, h); let sd = 5; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)'; c.fillRect(R() * w, R() * h, 2, 2); } c.strokeStyle = 'rgba(70,72,72,0.25)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, 4.5, 3.75);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f1efe6'; c.fillRect(0, 0, w, h); let sd = 9; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(120,112,90,0.45)'; for (let i = 0; i < 120; i++) c.fillRect(R() * w, R() * h, 2, 1.5); c.strokeStyle = 'rgba(150,145,130,0.5)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, 15, 12.5);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const wm = lam(CREAM);
    plane(W, H, W / 2, H / 2, 0, 0, wm); plane(W, H, W / 2, H / 2, D, Math.PI, wm); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wm); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, wm);
    [[0, 0, W, 0.02], [0, D - 0.02, W, D], [0, 0, 0.02, D], [W - 0.02, 0, W, D]].forEach(q => mbox(q[0], 0, q[1], q[2], 0.1, q[3], '#7a6a58'));

    /* 복도 쪽 벽: 나무 틀에 앞문(미닫이 두 짝), 위 유리창 줄, 가운데 반투명 유리 칸, 뒷문 (1m = 200px) */
    const U0 = 0.9, UF = 2.6, UM = 3.0, UB = 2.2, UT = 2.75, S = 200;
    const dt = tex((UF + UM + UB) * S, UT * S, (c, w, h) => {
      c.fillStyle = WOOD2; c.fillRect(0, 0, w, h);
      const glass = (x, y, ww, hh) => { const gr = c.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#f4eef0'); gr.addColorStop(1, '#e6e0e4'); c.fillStyle = gr; c.fillRect(x, y, ww, hh); };
      for (let x = 10; x < w - 10; x += 150) glass(x + 6, 12, 138, 86);
      const door = (x0, ww) => { const lw = ww / 2; [x0 + 8, x0 + lw + 2].forEach(lx => { c.fillStyle = WOOD; c.fillRect(lx, 112, lw - 10, h - 112); c.strokeStyle = 'rgba(90,60,30,0.35)'; c.lineWidth = 3; for (let i = 0; i < 4; i++) c.strokeRect(lx + 12, 128 + i * 98, lw - 34, 86); c.fillStyle = '#f2ecee'; c.fillRect(lx + 30, 230, lw - 70, 40); }); c.fillStyle = '#e8c22c'; c.fillRect(x0 + 18, 300, 10, 80); };
      door(0, UF * S); door((UF + UM) * S, UB * S);
      const mx = UF * S, mw = UM * S; for (let k = 0; k < 2; k++) glass(mx + 12 + k * mw / 2, 112, mw / 2 - 18, 290);
      c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(mx + 12, 330, mw - 24, 30); c.fillStyle = WOOD2; c.fillRect(mx + mw / 2 - 6, 112, 12, 290);
      c.fillStyle = '#9b7b55'; c.fillRect(mx + 8, 410, mw - 16, h - 410);
      /* 유리에 붙인 작은 종이 장식(글자 없음) */
      ['#f7c9d6', '#cfe3f2', '#fff0a8', '#d9ecc8'].forEach((col, i) => { c.fillStyle = col; c.fillRect(mx + 40 + i * 110, 220, 46, 38); });
    });
    plane(UF + UM + UB, UT, U0 + (UF + UM + UB) / 2, UT / 2, 0.03, 0, bas('#ffffff', { map: dt }));
    /* 복도 쪽: 낮은 나무 책장(책이 꽂혀 있다)과 파란 분리수거함 */
    const bx0 = U0 + UF + 0.1, bx1 = bx0 + 1.9; mbox(bx0, 0, 0.05, bx1, 0.04, 0.4, WOOD2); [0.36, 0.7, 1.04].forEach(y => mbox(bx0, y, 0.05, bx1, y + 0.03, 0.4, WOOD)); [bx0, (bx0 + bx1) / 2 - 0.015, bx1 - 0.03].forEach(x => mbox(x, 0, 0.05, x + 0.03, 1.07, 0.4, WOOD));
    { let sd = 33; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const cs = ['#e0584a', '#3f8fd0', '#f2c12e', '#58b256', '#f08a3c', '#8a6ad0', '#f4f4f0'];
      [0.04, 0.39, 0.73].forEach(y => { for (let x = bx0 + 0.06; x < bx1 - 0.08; x += 0.07) { if (R() < 0.15) continue; const hh = 0.2 + R() * 0.08; mbox(x, y, 0.1, x + 0.055, y + hh, 0.34, cs[Math.floor(R() * cs.length)]); } }); }
    blocks.push([bx0, 0, bx1, 0.45]);
    mbox(bx0 - 0.55, 0, 0.08, bx0 - 0.12, 0.62, 0.46, '#2f7fd0'); mbox(bx0 - 0.56, 0.62, 0.07, bx0 - 0.11, 0.7, 0.47, '#f4f4f0'); blocks.push([bx0 - 0.56, 0, bx0 - 0.1, 0.48]);

    /* 앞쪽 벽(x=0): 아래 연두 수납장, 그 위 미닫이 칠판 3칸(창 쪽 흰 칠판, 가운데 TV, 복도 쪽 흰 칠판), 위 흰 수납장과 연두 띠 */
    const FZ0 = 0.25, FZ1 = 6.45, FL = FZ1 - FZ0;
    mbox(0.02, 0, FZ0, 0.5, 0.92, FZ1, LIME); for (let i = 1; i < 10; i++) { const z = FZ0 + i * FL / 10; mbox(0.5, 0.05, z - 0.006, 0.505, 0.9, z + 0.006, '#7fae38'); } mbox(0.02, 0.92, FZ0, 0.55, 0.96, FZ1, '#c9ccce');
    blocks.push([0, FZ0, 0.6, FZ1]);
    mbox(0.02, 0.96, FZ0, 0.12, 2.12, FZ1, '#a7acb0');
    const wb = (z0, z1, dots) => { const t = tex(512, 340, (c, w, h) => { c.fillStyle = '#fbfbf8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, 0, w, 18); if (dots) { [['#fff3b0', 90, 90], ['#ffffff', 150, 110], ['#ffd9e2', 130, 210]].forEach((q, i) => { c.fillStyle = q[0]; c.fillRect(q[1] + i * 70, 70 + i * 26, 70, 92); c.strokeStyle = 'rgba(0,0,0,0.12)'; c.strokeRect(q[1] + i * 70, 70 + i * 26, 70, 92); }); c.fillStyle = '#cc3b3b'; c.beginPath(); c.arc(60, 90, 20, 0, 7); c.fill(); c.fillStyle = '#3b9a4a'; c.beginPath(); c.arc(60, 90, 12, 0, 7); c.fill(); } else { c.strokeStyle = '#e57a7a'; c.lineWidth = 3; c.beginPath(); c.ellipse(170, 180, 110, 60, 0, 0, 7); c.stroke(); c.fillStyle = 'rgba(40,50,70,0.35)'; for (let k = 0; k < 5; k++) c.fillRect(300, 60 + k * 36, 150 - k * 12, 6); c.fillStyle = '#f6d24a'; c.fillRect(380, 230, 60, 76); } c.strokeStyle = '#a7acb0'; c.lineWidth = 10; c.strokeRect(0, 0, w, h); }); plane(z1 - z0, 1.1, 0.13, 1.54, (z0 + z1) / 2, Math.PI / 2, bas('#ffffff', { map: t })); };
    wb(FZ1 - 2.05, FZ1 - 0.02, true); wb(FZ0 + 0.02, FZ0 + 2.05, false);
    const tvDraw = (c, w, h, label) => { c.fillStyle = '#0f1216'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2b44'; c.fillRect(10, 10, w - 20, h - 20); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.font = '700 64px sans-serif'; c.fillText(label || '돌봄교실', w / 2, h / 2 - 34); c.fillStyle = '#ffe28a'; c.font = '700 40px sans-serif'; c.fillText('즐겁고 안전한 돌봄', w / 2, h / 2 + 42); };
    const tvT = tex(512, 288, (c, w, h) => tvDraw(c, w, h, ''));
    const tz = (FZ0 + FZ1) / 2; mbox(0.12, 1.02, tz - 1.0, 0.16, 2.08, tz + 1.0, '#e9ebec'); mbox(0.16, 1.08, tz - 0.88, 0.2, 2.0, tz + 0.88, '#15171a');
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.86), bas('#ffffff', { map: tvT })); m.position.set(0.205, 1.54, tz); m.rotation.y = Math.PI / 2; g.add(m); }
    mbox(0.02, 2.12, FZ0, 0.42, 2.62, FZ1, WHITE); [1, 2].forEach(i => { const z = FZ0 + i * FL / 3; mbox(0.42, 2.14, z - 0.005, 0.425, 2.6, z + 0.005, '#cfd1cc'); }); mbox(0.02, 2.62, FZ0, 0.44, 2.86, FZ1, LIME);
    /* 앞쪽 바닥: 연두 학생 책상 하나와 의자, 연두 반달 책상과 의자, 흰 공기청정기 */
    const desk = (x, z, rot) => { const sx = rot ? 0.31 : 0.22, sz = rot ? 0.22 : 0.31; mbox(x - sx, 0.655, z - sz, x + sx, 0.675, z + sz, '#2b2d31'); mbox(x - sx + 0.015, 0.675, z - sz + 0.015, x + sx - 0.015, 0.685, z + sz - 0.015, LIME2); mbox(x - sx + 0.03, 0.56, z - sz + 0.03, x + sx - 0.03, 0.655, z + sz - 0.03, '#4a4d52'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => mbox(x + q[0] * (sx - 0.04) - 0.015, 0, z + q[1] * (sz - 0.04) - 0.015, x + q[0] * (sx - 0.04) + 0.015, 0.56, z + q[1] * (sz - 0.04) + 0.015, '#c9cdcf')); };
    const chair = (x, z, face) => { /* face: 의자에 앉은 사람이 보는 방향 [dx,dz] */ mbox(x - 0.19, 0.38, z - 0.19, x + 0.19, 0.41, z + 0.19, LIME2); const bx = x - face[0] * 0.18, bz = z - face[1] * 0.18; mbox(bx - (face[0] ? 0.02 : 0.19), 0.48, bz - (face[1] ? 0.02 : 0.19), bx + (face[0] ? 0.02 : 0.19), 0.8, bz + (face[1] ? 0.02 : 0.19), LIME2); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(q => mbox(x + q[0] * 0.15 - 0.012, 0, z + q[1] * 0.15 - 0.012, x + q[0] * 0.15 + 0.012, 0.38, z + q[1] * 0.15 + 0.012, '#9aa0a4')); };
    desk(0.95, 3.35, false); chair(1.35, 3.35, [-1, 0]); blocks.push([0.7, 3.0, 1.6, 3.7]);
    const half = (cx, cz, r, rot, col) => { const sh = new THREE.Shape(); sh.absarc(0, 0, r, 0, Math.PI, false); sh.lineTo(r, 0); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }); ge.rotateX(-Math.PI / 2); ge.rotateY(rot); const m = new THREE.Mesh(ge, lam(col)); m.position.set(cx, 0.72, cz); g.add(m); [[0.75, 0.15], [-0.75, 0.15], [0, 0.85]].forEach(q => { const lx = Math.cos(rot) * q[0] * r + Math.sin(rot) * (-q[1]) * r, lz = -Math.sin(rot) * q[0] * r + Math.cos(rot) * (-q[1]) * r; mbox(cx + lx - 0.02, 0, cz + lz - 0.02, cx + lx + 0.02, 0.72, cz + lz + 0.02, '#f2f2ee'); }); };
    half(1.0, 1.35, 0.75, -Math.PI / 2, LIME2); chair(1.55, 1.25, [-1, 0]); blocks.push([0.6, 0.55, 1.8, 2.1]);
    { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.5, 20), lam('#f4f4f0')); m.position.set(0.85, 0.38, 2.55); g.add(m); mbox(0.75, 0.62, 2.45, 0.95, 0.64, 2.65, '#c9a77a'); [[0.72, 2.42], [0.96, 2.42], [0.84, 2.7]].forEach(q => mbox(q[0], 0, q[1], q[0] + 0.03, 0.14, q[1] + 0.03, '#c9a77a')); blocks.push([0.62, 2.35, 1.08, 2.78]); }

    /* 교사 자리: 앞쪽 창가 구석, 회색 칸막이를 두른 ㄱ자 책상(모니터 두 대)과 키 큰 흰 수납장 */
    mbox(0.05, 0, 6.5, 0.62, 2.2, D - 0.05, WHITE); mbox(0.62, 1.0, 6.85, 0.625, 1.6, 6.88, '#9aa0a4'); blocks.push([0, 6.45, 0.7, D]);
    const TX0 = 0.95, TX1 = 2.55, TZ0 = 5.05, TZ1 = 6.35;
    mbox(TX0, 0.72, TZ0, TX1, 0.75, TZ0 + 0.7, '#e8e6df'); mbox(TX1 - 0.7, 0.72, TZ0, TX1, 0.75, TZ1, '#e8e6df');
    mbox(TX0 - 0.04, 0, TZ0 - 0.06, TX1 + 0.02, 1.18, TZ0, '#8e959c'); mbox(TX0 - 0.04, 0.85, TZ0 - 0.065, TX1 + 0.02, 1.0, TZ0 - 0.06, '#6e7780');
    mbox(TX1, 0, TZ0 - 0.06, TX1 + 0.06, 1.18, TZ1, '#8e959c'); mbox(TX1 + 0.06, 0.85, TZ0 - 0.06, TX1 + 0.065, 1.0, TZ1, '#6e7780');
    mbox(TX0 - 0.04, 0, TZ0, TX0, 0.75, TZ0 + 0.7, '#b9bdc1');
    [[TX1 - 0.4, TZ0 + 0.22], [TX1 - 0.4, TZ0 + 0.8]].forEach(q => { mbox(q[0] - 0.02, 0.95, q[1] - 0.26, q[0] + 0.02, 1.3, q[1] + 0.26, '#16181b'); mbox(q[0] + 0.02, 0.75, q[1] - 0.04, q[0] + 0.08, 0.95, q[1] + 0.04, '#3a3d42'); });
    mbox(TX0 + 0.5, 0.42, TZ0 + 0.95, TX0 + 0.95, 0.5, TZ0 + 1.4, '#22242a'); mbox(TX0 + 0.48, 0.5, TZ0 + 1.33, TX0 + 0.97, 1.05, TZ0 + 1.39, '#22242a'); mbox(TX0 + 0.7, 0, TZ0 + 1.15, TX0 + 0.75, 0.42, TZ0 + 1.2, '#3a3d42');
    blocks.push([TX0 - 0.05, TZ0 - 0.07, TX1 + 0.07, TZ1]);

    /* 창 쪽 벽(z=D): 롤 블라인드를 반쯤 내린 창 두 곳, 창 아래 길게 흰 낮은 수납장, 사이에 벽시계, 앞에 흰 반달 책상 */
    const wt = (cols, blind) => tex(cols * 128, 300, (c, w, h) => {
      const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#cfe6f2'); gr.addColorStop(0.7, '#e8f2f2'); gr.addColorStop(1, '#b7cfa4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#7fbf6a'; for (let x = 0; x < w; x += 9) c.fillRect(x, h - 70, 3, 50); c.fillStyle = '#6cae58'; c.fillRect(0, h - 74, w, 4);
      c.fillStyle = 'rgba(244,240,226,0.96)'; c.fillRect(0, 0, w, h * blind); c.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 1; i < cols; i++) c.fillRect(i * 128 - 1, 0, 2, h * blind); c.fillStyle = '#dcd5c0'; c.fillRect(0, h * blind - 6, w, 6);
      c.fillStyle = '#f4f4f2'; c.fillRect(0, 0, w, 8); c.fillRect(0, h - 8, w, 8); for (let i = 0; i <= cols; i++) c.fillRect(Math.min(w - 8, i * 128 - (i ? 4 : 0)), Math.round(h * blind) - 4, 8, h - Math.round(h * blind) + 4);
    });
    const win = (x0, x1, t) => plane(x1 - x0, 1.6, (x0 + x1) / 2, 1.75, D - 0.03, Math.PI, bas('#ffffff', { map: t }));
    win(1.1, 4.0, wt(4, 0.55)); win(5.3, 7.9, wt(2, 0.78));
    mbox(0.75, 0, D - 0.5, W - 0.35, 0.86, D - 0.02, WHITE); mbox(0.72, 0.86, D - 0.53, W - 0.32, 0.9, D - 0.02, '#e9e9e4');
    for (let x = 0.75; x < W - 0.4; x += 0.48) { mbox(x + 0.23, 0.05, D - 0.505, x + 0.24, 0.82, D - 0.5, '#d8d8d2'); mbox(x + 0.18, 0.55, D - 0.515, x + 0.2, 0.68, D - 0.505, '#55595e'); mbox(x + 0.27, 0.55, D - 0.515, x + 0.29, 0.68, D - 0.505, '#55595e'); }
    [['#ffb3c1', 1.4], ['#a8d8ff', 2.3], ['#ffe28a', 3.1], ['#c4f0b0', 5.6], ['#f4a6ff', 6.6]].forEach(q => mbox(q[1], 0.9, D - 0.4, q[1] + 0.35, 0.93, D - 0.12, q[0]));
    blocks.push([0.7, D - 0.55, W - 0.3, D]);
    const ck = tex(128, 128, (c) => { c.fillStyle = '#1f2226'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 55, 0, 7); c.fill(); c.fillStyle = '#1f2a37'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillRect(64 + Math.sin(a) * 46 - 2, 64 - Math.cos(a) * 46 - 2, 4, 4); } c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(50, 50); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(92, 78); c.stroke(); });
    { const m = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), bas('#ffffff', { map: ck })); m.rotation.y = Math.PI; m.position.set(4.65, 2.2, D - 0.03); g.add(m); }
    half(4.5, D - 1.15, 0.75, 0, '#f4f4f0'); chair(4.5, D - 1.85, [0, 1]); blocks.push([3.7, D - 2.1, 5.3, D - 0.55]);

    /* 뒤쪽 벽(x=W): 위 흰색, 아래 연두 2단 사물함(위에 종이 작품), 위 태극기 액자, 창 쪽 끝에 옆방 문, 복도 쪽 구석에 놀이 교구 상자 */
    const LZ0 = 1.3, LZ1 = 5.6, LN = 11, LW2 = (LZ1 - LZ0) / LN;
    mbox(W - 0.45, 0, LZ0, W - 0.02, 1.22, LZ1, WHITE);
    for (let i = 0; i < LN; i++) { const z = LZ0 + i * LW2; mbox(W - 0.455, 0.06, z + 0.012, W - 0.445, 0.6, z + LW2 - 0.012, LIME); mbox(W - 0.455, 0.63, z + 0.012, W - 0.445, 1.18, z + LW2 - 0.012, '#fbfbf8'); mbox(W - 0.46, 0.75, z + 0.06, W - 0.455, 0.98, z + 0.1, '#b9bec0'); mbox(W - 0.46, 0.2, z + 0.06, W - 0.455, 0.42, z + 0.1, '#8fb53c'); }
    mbox(W - 0.47, 1.22, LZ0 - 0.02, W - 0.02, 1.25, LZ1 + 0.02, '#f0f0ea');
    { let sd = 71; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const cs = ['#4a8fe0', '#7fc6ff', '#f2c12e', '#e0584a', '#58b256', '#c06ad0']; for (let z = LZ0 + 0.15; z < LZ1 - 0.1; z += 0.2) { const c = cs[Math.floor(R() * cs.length)]; mbox(W - 0.3, 1.25, z, W - 0.22, 1.42, z + 0.08, '#dfe8ee'); mbox(W - 0.34, 1.42, z - 0.04, W - 0.18, 1.52 + R() * 0.08, z + 0.12, c); } }
    blocks.push([W - 0.47, LZ0, W, LZ1]);
    plane(0.7, 0.47, W - 0.036, 2.25, (LZ0 + LZ1) / 2, -Math.PI / 2, bas('#ffffff', { map: flagTex() })); mbox(W - 0.03, 1.99, (LZ0 + LZ1) / 2 - 0.4, W, 2.51, (LZ0 + LZ1) / 2 + 0.4, '#5a3a28');
    mbox(W - 0.12, 0, 5.95, W - 0.02, 2.25, 7.05, '#7a5a44'); mbox(W - 0.13, 0, 6.05, W - 0.11, 2.15, 6.95, '#8e6a50'); mbox(W - 0.14, 1.0, 6.85, W - 0.13, 1.1, 6.9, '#d0d3d6'); mbox(W - 0.06, 1.95, 7.06, W - 0.02, 2.2, 7.2, '#f4f4f0');
    mbox(W - 0.62, 0, 0.12, W - 0.08, 0.28, 0.62, '#f2c12e'); mbox(W - 0.6, 0.28, 0.14, W - 0.1, 0.33, 0.6, '#e2a91d'); [0.22, 0.36, 0.5].forEach(z => mbox(W - 0.5, 0.33, z - 0.04, W - 0.42, 0.37, z + 0.04, '#e2a91d'));
    mbox(W - 1.3, 0, 0.1, W - 0.8, 0.3, 0.5, '#f07aa6'); mbox(W - 1.28, 0.3, 0.12, W - 0.82, 0.33, 0.48, '#e85f92');
    blocks.push([W - 1.35, 0, W, 0.68]);
    /* 복도 쪽 벽 뒤 끝 거울 */
    mbox(W - 1.9, 1.0, 0.03, W - 1.45, 2.0, 0.06, '#5a3a28'); { const mm = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.94), lam('#dde8ee')); mm.position.set(W - 1.675, 1.5, 0.065); g.add(mm); }

    /* 가운데: 연두 책상과 의자 둘씩 붙여 모둠 세 줄, 모두 앞(서쪽)을 본다 */
    [[3.0, [1.75, 2.39]], [3.0, [4.0, 4.64]], [4.7, [1.75, 2.39]], [4.7, [4.0, 4.64]], [6.4, [1.75, 2.39]], [6.4, [4.0, 4.64]], [6.4, [5.6, 6.24]]].forEach(q => q[1].forEach(z => { const x = q[0]; desk(x, z, false); chair(x + 0.42, z, [-1, 0]); blocks.push([x - 0.24, z - 0.33, x + 0.64, z + 0.33]); }));

    /* 천장: 조명 판, 천장형 에어컨, 감지기 */
    const lm = bas('#fffef4'); [[2.2, 1.6], [4.5, 1.6], [6.8, 1.6], [2.2, 5.9], [4.5, 5.9], [6.8, 5.9]].forEach(q => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.3), lm); m.rotation.x = Math.PI / 2; m.position.set(q[0], H - 0.01, q[1]); g.add(m); });
    mbox(4.1, H - 0.08, 3.35, 4.9, H, 4.15, '#f4f4f0'); mbox(4.25, H - 0.09, 3.5, 4.75, H - 0.08, 4.0, '#c9ccc8');
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.84)); const sun = new THREE.DirectionalLight(0xffffff, 0.3); sun.position.set(3, 6, 9); g.add(sun);
    return { setLabel(t) { const cv = tvT.image; tvDraw(cv.getContext('2d'), cv.width, cv.height, t || ''); tvT.needsUpdate = true; },
      name: '돌봄교실', group: g, size: { w: W, d: D, h: H }, spawn: { x: 2.2, z: 0.9, yaw: Math.PI * 0.8 }, blocks, pad: 0.13,
      spots: [[2.2, 0.9, Math.PI * 0.8], [8.2, 6.3, Math.PI / 2], [2.9, 3.4, -Math.PI / 2]],
      doors: [{ x: U0 + UF / 2, z: 0, n: '앞문' }, { x: U0 + UF + UM + UB / 2, z: 0, n: '뒷문' }], dispose: () => { }
    };
  }

  /* ───────── 급식실 (사진 기준, 배치도보다 넓게 33 x 35m) ─────────
     북쪽(z=0) 노란 벽: 조리실로 통하는 스테인리스 틀 개구부들(반투명 연두 미닫이, 냉장고 칸, 열린 칸), 그 앞은 배식대와 수저 카트(식탁 없음), 입구 가까이 벽걸이 TV.
     남쪽(z=D) 노란 벽(뒷문 쪽, 문 없음), 서쪽(x=0) 연두 벽(입구 반대쪽, 식수대, 벽시계). 창은 남서 모서리 양쪽 벽에만.
     동쪽(x=W) 복도 쪽: 문 두 쌍(안쪽 흰 틀 방충망 접이문), 앞문 옆 튀어나온 연두 벽에 수저 그림과 식단 게시판.
     흰 상판 식탁 둘씩 붙여 넓게, 주황 둥근 회전 의자. 서북쪽 하늘색 기둥 옆 두 줄은 유치원 자리(주황 등받이 의자) */
  function cafeteria(THREE) {
    const K = kit(THREE), { g, lam, bas, plane, tex, mbox, mflush } = K;
    const W = 33.15, D = 35.1, H = 3.6, blocks = [];
    const DZ0 = 3.5, DZ1 = D - 3.35; /* 복도 쪽 문 두 쌍 가운데(앞문 북쪽, 뒷문 남쪽: 노란 벽 모서리와 기둥 하나 폭만 띄움) */
    const YEL = '#e9d98a', GRN = '#b9dbb0', SS = '#c3c8cc';
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#e4e4e0'; c.fillRect(0, 0, w, h); let sd = 17; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1800; i++) { const v = R(); c.fillStyle = v < 0.45 ? 'rgba(60,60,60,0.55)' : v < 0.7 ? 'rgba(150,150,150,0.5)' : 'rgba(255,255,255,0.8)'; const s = 1 + R() * 2.2; c.fillRect(R() * w, R() * h, s, s); } c.strokeStyle = 'rgba(120,120,115,0.35)'; c.lineWidth = 2; c.strokeRect(0, 0, w, h); }, W / 0.6, D / 0.6);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f2f1ec'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(140,138,130,0.35)'; for (let y = 6; y < h; y += 8) for (let x = 6; x < w; x += 8) c.fillRect(x, y, 1.6, 1.6); c.strokeStyle = 'rgba(150,148,140,0.6)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    const lm = bas('#fffef6'); for (let x = 2.6; x < W - 1; x += 3.6) for (let z = 2.2; z < D - 1; z += 3.0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), lm); m.rotation.x = Math.PI / 2; m.position.set(x, H - 0.01, z); g.add(m); }
    [[6, 7], [16.5, 7], [27, 7], [6, 18], [16.5, 18], [27, 18], [6, 29], [16.5, 29], [27, 29]].forEach(q => { mbox(q[0] - 0.42, H - 0.06, q[1] - 0.42, q[0] + 0.42, H, q[1] + 0.42, '#f6f6f2'); mbox(q[0] - 0.25, H - 0.065, q[1] - 0.25, q[0] + 0.25, H - 0.06, q[1] + 0.25, '#9a9c9c'); });
    /* 벽: 북 노랑(조리실 쪽), 남 노랑(뒷문 쪽), 서 연두(입구 반대쪽), 동 흰색 */
    plane(W, H, W / 2, H / 2, 0, 0, lam(YEL)); plane(W, H, W / 2, H / 2, D, Math.PI, lam(YEL)); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, lam('#f1efe6')); plane(D, H, 0, H / 2, D / 2, Math.PI / 2, lam(GRN));
    [[0, 0, W, 0.03], [0, D - 0.03, W, D], [0, 0, 0.03, D], [W - 0.03, 0, W, D]].forEach(q => mbox(q[0], 0, q[1], q[2], 0.1, q[3], '#a7a8a3'));
    /* 창: 남서 모서리 양쪽 벽에만(밖에 주차된 차와 초록 울타리, 번호판 없음) */
    const wt = tex(1024, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#dfe9f0'); gr.addColorStop(0.55, '#eef2f2'); gr.addColorStop(1, '#a9a9a4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b06e52'; c.fillRect(0, 30, 220, 120); c.fillStyle = 'rgba(80,40,30,0.3)'; for (let y = 30; y < 150; y += 7) c.fillRect(0, y, 220, 1.5); c.fillStyle = '#5b9a4c'; for (let x = 0; x < w; x += 7) c.fillRect(x, 122, 2.5, 40); c.fillRect(0, 122, w, 3);
      let sd = 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; const cs = ['#f4f4f2', '#2b2e33', '#9aa1a8', '#c9ccd0', '#3f4f66'];
      for (let x = 10; x < w - 60; x += 62 + R() * 18) { c.fillStyle = cs[Math.floor(R() * cs.length)]; c.fillRect(x, 158, 54, 30); c.fillRect(x + 8, 146, 38, 16); c.fillStyle = 'rgba(40,50,60,0.6)'; c.fillRect(x + 11, 149, 32, 10); c.fillStyle = '#1d1f22'; c.fillRect(x + 6, 184, 10, 8); c.fillRect(x + 38, 184, 10, 8); }
      c.fillStyle = '#f2f3f1'; for (let x = 0; x <= w; x += 128) c.fillRect(x - 4, 0, 8, h); c.fillRect(0, 0, w, 8); c.fillRect(0, h * 0.42, w, 6); c.fillRect(0, h - 8, w, 8); });
    plane(11.0, 2.3, 0.04, 1.85, D - 6.0, Math.PI / 2, bas('#ffffff', { map: wt })); plane(11.0, 2.3, 6.0, 1.85, D - 0.04, Math.PI, bas('#ffffff', { map: wt }));
    mbox(0, 0, D - 11.6, 0.18, 0.7, D, '#e9e8e2'); mbox(0, 0, D - 0.18, 11.6, 0.7, D, '#e9e8e2');
    /* 기둥: 서북쪽 하늘색(유치원 자리 옆), 보라, 연두, 주황, 분홍, 흰색 */
    const CX = [8.3, 16.6, 24.9], CZ = [8.8, 17.5, 26.3], CC = ['#a9bccd', '#bda6d9', '#f1efe6', '#a8cf6a', '#f1efe6', '#bda6d9', '#e3a35c', '#f1efe6', '#e9a7a0'];
    CZ.forEach((z, j) => CX.forEach((x, i) => { mbox(x - 0.42, 0, z - 0.42, x + 0.42, H, z + 0.42, CC[j * 3 + i]); mbox(x - 0.44, 0, z - 0.44, x + 0.44, 0.1, z + 0.44, '#a7a8a3'); blocks.push([x - 0.42, z - 0.42, x + 0.42, z + 0.42]); }));
    /* 식탁과 의자 */
    const stools = [];
    const table = (x0, z0, kid) => { const x1 = x0 + 1.8, z1 = z0 + 0.72; mbox(x0, 0.71, z0, x1, 0.74, z1, '#2b2d31'); mbox(x0 + 0.015, 0.74, z0 + 0.015, x1 - 0.015, 0.75, z1 - 0.015, '#f2f0ea');
      [x0 + 0.1, x1 - 0.14].forEach(x => { mbox(x, 0.05, z0 + 0.12, x + 0.04, 0.71, z0 + 0.16, '#f4f4f2'); mbox(x, 0.05, z1 - 0.16, x + 0.04, 0.71, z1 - 0.12, '#f4f4f2'); mbox(x - 0.01, 0, z0 + 0.06, x + 0.05, 0.12, z0 + 0.2, '#1d1f22'); mbox(x - 0.01, 0, z1 - 0.2, x + 0.05, 0.12, z1 - 0.06, '#1d1f22'); mbox(x - 0.01, 0.3, z0 - 0.45, x + 0.05, 0.34, z1 + 0.45, '#f4f4f2'); mbox(x - 0.03, 0.26, z0 + 0.25, x + 0.07, 0.42, z1 - 0.25, '#2b2d31'); });
      mbox(x0 + 0.1, 0.3, z0 - 0.45, x1 - 0.1, 0.33, z0 - 0.41, '#f4f4f2'); mbox(x0 + 0.1, 0.3, z1 + 0.41, x1 - 0.1, 0.33, z1 + 0.45, '#f4f4f2');
      [x0 + 0.45, x1 - 0.45].forEach(x => [[z0 - 0.42, -1], [z1 + 0.42, 1]].forEach(zz => { const z = zz[0]; mbox(x - 0.025, 0.08, z - 0.025, x + 0.025, 0.42, z + 0.025, '#c9cdd0'); mbox(x - 0.06, 0, z - 0.06, x + 0.06, 0.1, z + 0.06, '#1d1f22');
        if (kid) { mbox(x - 0.19, 0.42, z - 0.18, x + 0.19, 0.47, z + 0.18, '#ee8a2a'); mbox(x - 0.19, 0.47, z + zz[1] * 0.15, x + 0.19, 0.86, z + zz[1] * 0.2, '#ee8a2a'); mbox(x - 0.17, 0.62, z + zz[1] * 0.16, x - 0.13, 0.86, z + zz[1] * 0.19, '#f09a3e'); }
        else stools.push([x, z]); }));
      blocks.push([x0, z0 - 0.62, x1, z1 + 0.62]); };
    /* 북쪽 배식 구역(z 0~6)은 비우고, 그 남쪽부터 넓은 간격으로 */
    const GX = [2.0, 10.4, 18.7], RZ = []; for (let z = 7.2; z < D - 8.4; z += 3.1) RZ.push(z); /* 뒷문 쪽 노란 벽 앞 두 줄은 비움 */
    GX.forEach((gx, gi) => RZ.forEach((z, ri) => { if (CZ.some(cz => Math.abs(z + 0.36 - cz) < 0.75) && gi < 0) return; const kid = gi === 0 && ri < 2; table(gx, z, kid); table(gx + 1.84, z, kid); }));
    for (let z = 10.3; z < 24; z += 3.1) { table(27.0, z, false); }
    { const st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.045, 18), lam('#eda43a'), stools.length), M4 = new THREE.Matrix4(); stools.forEach((p, i) => { M4.makeTranslation(p[0], 0.445, p[1]); st.setMatrixAt(i, M4); }); g.add(st); }
    /* 북쪽 노란 벽: 조리실로 통하는 스테인리스 틀 개구부들 */
    const kit2 = tex(512, 320, (c, w, h) => { c.fillStyle = '#9fa5ab'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8dcdf'; c.fillRect(0, 0, w, 60); c.fillStyle = '#f6f8f4'; for (let x = 20; x < w; x += 120) c.fillRect(x, 20, 80, 8); c.fillStyle = '#7d848b'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = 'rgba(255,255,255,0.12)'; for (let x = 0; x < w; x += 40) c.fillRect(x, h * 0.62, 2, h * 0.38);
      c.fillStyle = '#c9cdd1'; [[30, 170], [200, 160], [360, 175]].forEach(q => { c.fillRect(q[0], q[1], 130, 22); c.fillRect(q[0] + 6, q[1] + 22, 6, 80); c.fillRect(q[0] + 118, q[1] + 22, 6, 80); c.fillStyle = '#e4e7ea'; c.fillRect(q[0] + 40, q[1] - 46, 6, 46); c.fillRect(q[0] + 40, q[1] - 46, 26, 6); c.fillRect(q[0] + 86, q[1] - 46, 6, 46); c.fillRect(q[0] + 86, q[1] - 46, 26, 6); c.fillStyle = '#c9cdd1'; }); });
    const frost = tex(256, 512, (c, w, h) => { c.fillStyle = '#c9d7b8'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, 140, w, 40); c.fillRect(0, 380, w, 26); c.fillStyle = '#ffffff'; c.fillRect(w / 2 - 32, 200, 64, 78); c.strokeStyle = '#d0302a'; c.lineWidth = 4; c.beginPath(); c.arc(w / 2, 226, 15, 0, 7); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 11, 215); c.lineTo(w / 2 + 11, 237); c.stroke(); c.fillStyle = '#d0302a'; c.font = '700 12px sans-serif'; c.textAlign = 'center'; c.fillText('관계자 외', w / 2, 256); c.fillText('출입금지', w / 2, 270); });
    const fridge = tex(256, 384, (c, w, h) => { c.fillStyle = '#c7ccd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#2b2f33'; c.fillRect(0, 0, w, 40); c.fillStyle = '#6fd0ff'; c.fillRect(150, 12, 40, 14); c.fillStyle = '#2f3438'; c.fillRect(10, 30, 110, 8); for (let k = 0; k < 2; k++) for (let r = 0; r < 2; r++) { const x = 10 + k * 120, y = 50 + r * 165; c.fillStyle = '#d6dadd'; c.fillRect(x, y, 112, 155); c.fillStyle = '#7e8a90'; c.fillRect(x + 14, y + 14, 84, 120); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x + 20, y + 20, 14, 108); c.fillStyle = '#2a2d31'; c.fillRect(k ? x + 8 : x + 100, y + 40, 6, 70); } });
    const opening = (x0, x1, kind) => { mbox(x0 - 0.12, 0, 0, x0, 2.75, 0.14, SS); mbox(x1, 0, 0, x1 + 0.12, 2.75, 0.14, SS); mbox(x0 - 0.12, 2.35, 0, x1 + 0.12, 2.85, 0.14, '#d3d7da'); mbox(x0 - 0.12, 2.5, 0.14, x1 + 0.12, 2.52, 0.15, '#aeb3b8');
      const w = x1 - x0; if (kind === 'fridge') { plane(w, 2.3, (x0 + x1) / 2, 1.15, 0.02, 0, bas('#ffffff', { map: kit2 })); [x0 + 0.1, (x0 + x1) / 2 + 0.05].forEach(fx => { mbox(fx, 0, 0.1, fx + w / 2 - 0.15, 2.05, 0.8, '#c7ccd0'); plane(w / 2 - 0.15, 1.95, fx + (w / 2 - 0.15) / 2, 1.05, 0.805, 0, bas('#ffffff', { map: fridge })); }); blocks.push([x0, 0, x1, 0.9]); }
      else { plane(w, 2.35, (x0 + x1) / 2, 1.175, 0.02, 0, bas('#ffffff', { map: kit2 })); const half = kind === 'half'; const sx0 = half ? (x0 + x1) / 2 : x0; plane(x1 - sx0, 2.3, (sx0 + x1) / 2, 1.15, 0.1, 0, bas('#ffffff', { map: frost })); mbox(sx0 - 0.03, 0, 0.08, sx0 + 0.03, 2.3, 0.12, SS); mbox(x0, 0, 0.0, x1, 0.02, 0.15, '#9aa0a6'); blocks.push([x0, 0, x1, 0.4]); } };
    opening(2.0, 5.4, 'door'); mbox(5.52, 0, 0, 6.4, H, 0.35, YEL); opening(6.9, 10.7, 'fridge'); mbox(10.82, 0, 0, 11.7, H, 0.35, YEL); opening(12.2, 16.2, 'half'); opening(18.4, 22.4, 'half');
    /* 소화전함, 소화기 표지, 콘센트 */
    mbox(16.6, 0.9, 0, 17.4, 1.9, 0.12, '#d9dde0'); mbox(16.75, 1.55, 0.12, 16.95, 1.75, 0.13, '#d0302a'); mbox(17.05, 1.62, 0.12, 17.2, 1.7, 0.13, '#ff4a4a'); mbox(16.7, 1.0, 0.12, 17.3, 1.45, 0.125, '#f2f2ee');
    mbox(23.1, 1.4, 0, 23.4, 1.7, 0.04, '#d0302a'); mbox(23.15, 0.5, 0, 23.5, 1.25, 0.05, '#c6cacd'); [24.0, 24.25, 24.5].forEach(x => mbox(x, 0.35, 0, x + 0.12, 0.5, 0.03, '#f4f4f2'));
    /* 벽걸이 TV: 입구(동쪽) 가까이 */
    const tvT = tex(512, 288, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#f4c97a'); gr.addColorStop(1, '#e98a4b'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff8ee'; c.beginPath(); c.ellipse(w / 2, h / 2 + 20, 170, 80, 0, 0, 7); c.fill(); c.fillStyle = '#d9643a'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(w / 2 - 110 + i * 28, h / 2 + 16 + (i % 2) * 10, 22, 14, 0.4, 0, 7); c.fill(); } c.fillStyle = '#58a84a'; for (let i = 0; i < 6; i++) c.fillRect(w / 2 - 80 + i * 30, h / 2 - 4, 14, 6); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, h - 54, w, 54); c.fillStyle = '#ffffff'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.fillText('오늘도 맛있게 먹어요', w / 2, h - 18); c.fillStyle = '#ffe14a'; c.font = '800 34px sans-serif'; c.fillText('세계 음식 이야기', w / 2, 44); });
    mbox(W - 6.6, 1.55, 0, W - 4.6, 2.7, 0.07, '#15171a'); plane(1.88, 1.06, W - 5.6, 2.125, 0.075, 0, bas('#ffffff', { map: tvT }));
    /* 배식대: 바퀴 달린 스테인리스 보온 배식대(표시등), 작업대, 대야 받침, 수저와 식판 카트 */
    const BZ = 2.4, SX = 5.5, MZ = z => 2 * BZ + 0.8 - z, mbS = (x0, y0, z0, x1, y1, z1, c) => mbox(x0 + SX, y0, MZ(z1), x1 + SX, y1, MZ(z0), c); /* 배식 줄: 입구 쪽으로 SX만큼, 앞면(표시등, 수저 이름표)이 학생들 쪽(남쪽)을 보도록 앞뒤를 뒤집는다 */
    mbS(6.2, 0.15, BZ, 8.1, 0.95, BZ + 0.75, '#bfc4c8'); mbS(6.15, 0.95, BZ - 0.02, 8.15, 1.0, BZ + 0.77, '#d6dadd'); mbS(6.3, 1.0, BZ + 0.1, 8.0, 1.25, BZ + 0.2, '#e3e6e8'); mbS(6.4, 1.0, BZ + 0.3, 7.5, 1.05, BZ + 0.6, '#9aa0a6');
    mbS(8.2, 0.15, BZ, 12.0, 0.88, BZ + 0.8, '#bfc4c8'); mbS(8.15, 0.88, BZ - 0.02, 12.05, 0.92, BZ + 0.82, '#d6dadd'); for (let i = 0; i < 5; i++) { const x = 8.4 + i * 0.72; mbS(x, 0.92, BZ + 0.15, x + 0.6, 0.95, BZ + 0.65, '#5b6168'); mbS(x + 0.05, 0.75, BZ - 0.025, x + 0.15, 0.79, BZ - 0.02, i < 2 ? '#3f7bff' : '#ff4a4a'); mbS(x + 0.2, 0.75, BZ - 0.025, x + 0.3, 0.79, BZ - 0.02, i < 2 ? '#3f7bff' : '#ff4a4a'); } mbS(8.3, 0.25, BZ - 0.02, 9.0, 0.6, BZ - 0.015, '#9aa0a6');
    mbS(12.1, 0.85, BZ, 13.6, 0.9, BZ + 0.75, '#d6dadd'); mbS(12.1, 0.25, BZ, 13.6, 0.28, BZ + 0.75, '#c9cdd1'); [[12.12, BZ], [13.54, BZ], [12.12, BZ + 0.7], [13.54, BZ + 0.7]].forEach(q => mbS(q[0], 0.1, q[1], q[0] + 0.04, 0.85, q[1] + 0.04, '#b9bec2')); mbS(12.4, 0.28, BZ + 0.2, 13.0, 0.5, BZ + 0.6, '#aeb3b8'); mbS(12.4, 0.9, BZ + 0.15, 13.1, 1.05, BZ + 0.55, '#c9cdd1');
    { const bw = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.3, 0.22, 24, 1, true), lam('#d9dde0', { side: THREE.DoubleSide })); bw.position.set(14.2 + SX, 1.05, BZ + 0.4); g.add(bw); mbS(14.18, 0.1, BZ + 0.38, 14.22, 0.95, BZ + 0.42, '#b9bec2'); const rg = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 6, 24), lam('#b9bec2')); rg.rotation.x = Math.PI / 2; rg.position.set(14.2 + SX, 0.2, BZ + 0.4); g.add(rg); }
    mbS(14.9, 0.15, BZ, 17.0, 0.2, BZ + 0.6, '#c9cdd1'); mbS(14.9, 0.9, BZ, 17.0, 0.95, BZ + 0.6, '#c9cdd1'); mbS(14.9, 0.15, BZ, 14.95, 0.95, BZ + 0.6, '#c9cdd1'); mbS(16.95, 0.15, BZ, 17.0, 0.95, BZ + 0.6, '#c9cdd1'); mbS(15.93, 0.2, BZ, 15.97, 0.9, BZ + 0.6, '#c9cdd1'); mbS(14.9, 0.15, BZ + 0.55, 17.0, 0.95, BZ + 0.85, '#c9cdd1');
    /* 수저 이름표 아래: 식판 두 줄로 쌓기 */
    [[14.99, 15.89], [16.01, 16.91]].forEach(q => { for (let y = 0.2, t = 0; y < 0.87; y += 0.034, t++) mbS(q[0], y, BZ + 0.04, q[1], y + 0.026, BZ + 0.54, t % 2 ? '#e8ebed' : '#c3c9ce'); }); mbS(14.9, 0.95, BZ + 0.6, 17.0, 1.2, BZ + 0.85, '#d6dadd'); mbS(16.9, 0.15, BZ, 17.0, 1.25, BZ + 0.85, '#c9cdd1');
    const lab = tex(512, 64, (c, w, h) => { const t = ['숟가락', '젓가락', '숟가락', '젓가락', '숟가락']; t.forEach((s, i) => { const x = 8 + i * 101; c.fillStyle = '#ffffff'; c.fillRect(x, 6, 92, 52); c.fillStyle = ['#4a8fe0', '#8fd27a', '#e0a0d0'][i % 3]; c.fillRect(x, 6, 92, 6); c.fillRect(x, 52, 92, 6); c.fillStyle = '#1f2a37'; c.font = '700 22px sans-serif'; c.textAlign = 'center'; c.fillText(s, x + 46, 40); }); });
    plane(1.9, 0.24, 15.95 + SX, 1.07, MZ(BZ + 0.595), 0, bas('#ffffff', { map: lab }));
    for (let i = 0; i < 5; i++) { const x = 15.15 + i * 0.4; const cy = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 12), lam('#e3e6e8')); cy.position.set(x + SX, 1.27, MZ(BZ + 0.72)); g.add(cy); for (let k = 0; k < 6; k++) mbS(x - 0.04 + k * 0.016, 1.3, BZ + 0.7, x - 0.035 + k * 0.016, 1.42, BZ + 0.74, '#cfd3d6'); }
        blocks.push([6.1 + SX, BZ - 0.1, 17.1 + SX, BZ + 0.9]);
    /* 남쪽 노란 벽(뒷문 쪽): 문 없음, 흰 수납장 */
    /* 식수대(복도와 같은 모양): 뒷문 바로 남쪽 흰 벽에 붙여 서쪽을 본다 */
    { const x0 = W - 3.2, x1 = x0 + 1.6, Z = D; mbox(x0, 0, Z - 0.6, x1, 1.0, Z - 0.02, '#9aa0a6'); mbox(x0 + 0.05, 0.06, Z - 0.62, x1 - 0.05, 0.8, Z - 0.6, '#8fc860'); mbox(x0 + 0.1, 0.1, Z - 0.625, x0 + 0.6, 0.55, Z - 0.6, '#7cb44f'); mbox(x0 + 0.05, 0.95, Z - 0.55, x1 - 0.05, 1.0, Z - 0.05, '#5d636a');
      for (let i = 0; i < 4; i++) { const x = x0 + 0.25 + i * 0.37; mbox(x - 0.03, 1.0, Z - 0.31, x + 0.03, 1.14, Z - 0.25, '#d9dde0'); mbox(x - 0.03, 1.11, Z - 0.42, x + 0.03, 1.15, Z - 0.25, '#d9dde0'); }
      mbox(x0, 1.0, Z - 0.12, x1, 1.7, Z - 0.02, '#9aa0a6'); blocks.push([x0, Z - 0.7, x1, Z]); }
    /* 서쪽 연두 벽(입구 반대쪽): 북쪽 끝 키 큰 창(위아래 두 칸, 칸마다 두 짝), 벽시계, 손 소독기 */
    { const wt2 = tex(256, 512, (c, w, h) => { c.fillStyle = '#f4f4f2'; c.fillRect(0, 0, w, h); const pane = (x, y, ww, hh) => { const gr = c.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#d8e6ec'); gr.addColorStop(0.55, '#e7efe9'); gr.addColorStop(1, '#a9b0a0'); c.fillStyle = gr; c.fillRect(x, y, ww, hh); c.fillStyle = '#5b9a4c'; for (let xx = x; xx < x + ww; xx += 9) c.fillRect(xx, y + hh * 0.45, 3, hh * 0.3); c.fillStyle = '#6d5a48'; c.fillRect(x + ww * 0.3, y + hh * 0.1, 4, hh * 0.8); c.fillRect(x + ww * 0.3, y + hh * 0.3, ww * 0.3, 3); };
        pane(12, 12, 110, 250); pane(134, 12, 110, 250); c.fillStyle = '#dfe1e0'; c.fillRect(0, 266, w, 26); pane(12, 296, 110, 204); pane(134, 296, 110, 204); });
      plane(1.5, 2.9, 0.04, 1.65, 2.3, Math.PI / 2, bas('#ffffff', { map: wt2 })); mbox(0, 0.15, 1.5, 0.12, 0.2, 3.1, '#e9e8e2'); }
    { const ck = tex(128, 128, (c) => { c.fillStyle = '#1f2226'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.fillStyle = '#fbfbf6'; c.beginPath(); c.arc(64, 64, 55, 0, 7); c.fill(); c.strokeStyle = '#1f2a37'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 28); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(64, 64); c.lineTo(92, 74); c.stroke(); }); const m = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), bas('#ffffff', { map: ck })); m.rotation.y = Math.PI / 2; m.position.set(0.04, 2.6, 9.5); g.add(m); }
    mbox(0.02, 1.3, 11.6, 0.12, 1.6, 11.9, '#f4f4f2'); mbox(0.12, 1.35, 11.68, 0.13, 1.5, 11.82, '#5c8ad8');
    mbox(0.3, 0, 12.6, 0.7, 0.6, 13.0, '#c9cdd1'); blocks.push([0.3, 12.6, 0.7, 13.0]);
    /* 동쪽 복도 쪽: 문 두 쌍(스테인리스 틀 + 안쪽 흰 틀 방충망 접이문) */
    const scr = tex(512, 512, (c, w, h) => { c.fillStyle = '#9aa0a6'; c.fillRect(0, 0, w, h); c.fillStyle = '#d2d6d9'; c.fillRect(0, 0, w, 90); c.fillStyle = '#5d6369'; c.fillRect(10, 10, w - 20, 70);
      for (let i = 0; i < 4; i++) { const x = 8 + i * 124; c.fillStyle = '#f6f6f4'; c.fillRect(x, 96, 120, h - 100); c.fillStyle = '#6e747a'; c.fillRect(x + 12, 108, 96, 200); c.fillRect(x + 12, 330, 96, h - 350); c.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = 108; y < h - 20; y += 4) c.fillRect(x + 12, y, 96, 1); c.fillStyle = '#f6f6f4'; c.fillRect(x + 8, 310, 104, 16); }
      c.fillStyle = '#c9a43c'; c.fillRect(118, 300, 30, 8); c.fillRect(366, 300, 30, 8); c.fillStyle = '#b5b9bc'; c.fillRect(112, 240, 6, 60); c.fillRect(370, 240, 6, 60); });
    [DZ0, DZ1].forEach(cz => { plane(4.4, 3.0, W - 0.035, 1.5, cz, -Math.PI / 2, bas('#ffffff', { map: scr })); mbox(W - 0.05, 0, cz - 2.55, W, H, cz - 2.2, SS); mbox(W - 0.05, 0, cz + 2.2, W, H, cz + 2.55, SS); });
    const sp = tex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 16; c.beginPath(); c.arc(128, 128, 112, 0, 7); c.stroke(); c.fillStyle = 'rgba(255,255,255,0.92)'; c.save(); c.translate(112, 124); c.rotate(-0.3); c.beginPath(); c.ellipse(0, -36, 18, 26, 0, 0, 7); c.fill(); c.fillRect(-5, -12, 10, 94); c.restore(); c.save(); c.translate(150, 122); c.rotate(-0.3); c.fillRect(-12, -64, 8, 140); c.fillRect(6, -64, 8, 140); c.restore(); });
    const spoon = (z, x) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), bas('#ffffff', { map: sp, transparent: true })); m.rotation.y = -Math.PI / 2; m.position.set(x - 0.01, 1.6, z); g.add(m); };
    /* 앞문(북쪽 문 쌍) 남쪽 벽: 흰 벽 → 튀어나온 연두 벽(수저 그림, 비상 조명, 식단 게시판) → 들어간 연두 벽 → 튀어나온 연두 기둥 벽 */
    { const a = DZ0 + 2.55, P = 0.4; mbox(W - 0.05, 0, a, W, H, a + 0.6, '#f4f2ea'); mbox(W - P, 0, a + 0.6, W, H, a + 4.6, GRN); mbox(W - P - 0.01, 0, a + 0.6, W - P, 0.1, a + 4.6, '#a7a8a3');
      plane(3.0, H, W - 0.04, H / 2, a + 6.1, -Math.PI / 2, lam(GRN)); mbox(W - P, 0, a + 7.6, W, H, a + 8.6, GRN); plane(5.0, H, W - 0.04, H / 2, a + 11.1, -Math.PI / 2, lam(GRN));
      blocks.push([W - P, a + 0.6, W, a + 4.6], [W - P, a + 7.6, W, a + 8.6]);
      spoon(a + 1.35, W - P);
      mbox(W - P - 0.08, 2.55, a + 1.25, W - P, 2.75, a + 1.65, '#f4f4f2'); mbox(W - P - 0.12, 2.75, a + 1.3, W - P - 0.04, 2.83, a + 1.45, '#e9e9e4'); mbox(W - P - 0.12, 2.75, a + 1.45, W - P - 0.04, 2.83, a + 1.6, '#e9e9e4');
      const menu = tex(512, 384, (c, w, h) => { c.fillStyle = '#e9cfa3'; c.beginPath(); c.moveTo(20, 90); c.quadraticCurveTo(w / 2, 10, w - 20, 90); c.lineTo(w - 20, h - 10); c.lineTo(20, h - 10); c.closePath(); c.fill(); c.strokeStyle = '#c9a774'; c.lineWidth = 6; c.stroke(); c.fillStyle = '#7a5530'; c.font = '700 30px sans-serif'; c.textAlign = 'center'; c.fillText('식단 게시판', w / 2, 72);
        for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) { const x = 44 + k * 88, y = 100 + r * 135; c.fillStyle = '#f6ecd8'; c.fillRect(x, y, 80, 125); c.strokeStyle = '#c9a774'; c.lineWidth = 3; c.strokeRect(x, y, 80, 125); if (k > 0 && k < 4 || r === 0 && k === 4) { c.fillStyle = '#ffffff'; c.fillRect(x + 8, y + 8, 64, 108); c.fillStyle = 'rgba(60,70,90,0.45)'; for (let j = 0; j < 9; j++) c.fillRect(x + 14, y + 16 + j * 10, 50 - (j % 3) * 8, 3); if (r) { c.fillStyle = '#e0a060'; c.fillRect(x + 14, y + 70, 22, 16); c.fillStyle = '#8fbf5a'; c.fillRect(x + 40, y + 70, 22, 16); } } }
        [['#f2d14a', 60, 40], ['#9ad0f0', 150, 30], ['#f29ab8', 360, 30], ['#8fd27a', 450, 44]].forEach(q => { c.fillStyle = q[0]; c.beginPath(); c.arc(q[1], q[2], 14, 0, 7); c.fill(); }); c.fillStyle = '#e86a5a'; c.fillRect(40, h - 60, 26, 40); c.fillStyle = '#5a8ad8'; c.fillRect(72, h - 50, 22, 30); });
      plane(1.7, 1.28, W - P - 0.02, 1.5, a + 3.15, -Math.PI / 2, bas('#ffffff', { map: menu, transparent: true })); }
    /* 뒷문(남쪽 문 쌍) 북쪽 옆 벽: 모두 연두, 화이트보드 하나(검은 틀, 펜 받침), 비상 조명, 화재 경보 벨 */
    { const z0 = DZ0 + 16.1, z1 = DZ1 - 2.55; plane(z1 - z0, H, W - 0.04, H / 2, (z0 + z1) / 2, -Math.PI / 2, lam(GRN)); const zc = (z0 + z1) / 2;
      mbox(W - 0.08, 0.9, zc - 1.95, W - 0.04, 2.85, zc + 1.95, '#2b2d31'); plane(3.82, 1.87, W - 0.085, 1.875, zc, -Math.PI / 2, bas('#fbfbf8')); mbox(W - 0.16, 0.87, zc - 1.9, W - 0.04, 0.91, zc + 1.9, '#2b2d31'); [[-1.2, '#3a6fd8'], [-1.0, '#2b2d31'], [0.6, '#d0302a']].forEach(q => mbox(W - 0.14, 0.91, zc + q[0], W - 0.1, 0.94, zc + q[0] + 0.12, q[1]));
      mbox(W - 0.1, 3.0, zc - 0.2, W - 0.04, 3.14, zc + 0.2, '#f4f4f2'); mbox(W - 0.14, 3.14, zc - 0.17, W - 0.06, 3.22, zc - 0.03, '#e9e9e4'); mbox(W - 0.14, 3.14, zc + 0.03, W - 0.06, 3.22, zc + 0.17, '#e9e9e4');
      { const bl = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 16), lam('#d0302a')); bl.rotation.z = Math.PI / 2; bl.position.set(W - 0.07, 3.1, zc - 2.4); g.add(bl); } }
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.88)); const sun = new THREE.DirectionalLight(0xffffff, 0.28); sun.position.set(-6, 8, 4); g.add(sun);
    return { name: '급식실', group: g, size: { w: W, d: D, h: H }, spawn: { x: W - 1.0, z: DZ0, yaw: Math.PI / 2 }, blocks, pad: 0.13,
      spots: [[W - 1.0, DZ0, Math.PI * 0.62], [W - 1.0, DZ1, Math.PI * 0.6], [3.0, 6.2, -Math.PI * 0.6]],
      doors: [{ x: W, z: DZ0, n: '앞문' }, { x: W, z: DZ1, n: '뒷문' }], doorOf: i => (i >= 2 ? 1 : 0), doorBack: [0, 2], dispose: () => { }
    };
  }

  /* 방송실(교무실 옆): 왼쪽 부조정실 + 오른쪽 스튜디오. 사진 기준(사람, 개인정보 없음). 앞(z 0)이 복도 쪽, 뒤(z D)가 운동장 쪽 창 */
  function broadcast(THREE) {
    const K = kit(THREE), { g, lam, bas, box, plane, tex, mbox, mflush } = K;
    const W = 8.5, D = 7.5, H = 2.9, XW = 4.5, blocks = [];
    const BEIGE = '#d8d3c7', NAVY = '#3e4a62', SKIRT = '#9a6b45', DARK = '#2e2c2a';
    /* 바닥: 흰 바탕에 회색 얼룩 무늬 타일(60cm) */
    const ft = tex(256, 256, (c, w, h) => { c.fillStyle = '#e7e8e8'; c.fillRect(0, 0, w, h); let sd = 7; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 1400; i++) { c.fillStyle = R() < 0.6 ? 'rgba(120,124,128,0.55)' : 'rgba(170,172,175,0.5)'; c.beginPath(); c.ellipse(R() * w, R() * h, 1.5 + R() * 3, 1 + R() * 2, R() * 3, 0, 7); c.fill(); } c.strokeStyle = 'rgba(110,112,115,0.7)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); }, W / 0.6, D / 0.6);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ft })); fl.rotation.x = -Math.PI / 2; fl.position.set(W / 2, 0, D / 2); g.add(fl);
    const ct = tex(128, 128, (c, w, h) => { c.fillStyle = '#f3f2ed'; c.fillRect(0, 0, w, h); let sd = 3; const R = () => (sd = (sd * 16807) % 2147483647) / 2147483647; c.fillStyle = 'rgba(120,115,100,0.4)'; for (let i = 0; i < 140; i++) c.fillRect(R() * w, R() * h, 2, 1.2); c.strokeStyle = 'rgba(160,156,145,0.55)'; c.strokeRect(0.5, 0.5, w - 1, h - 1); }, W / 0.6, D / 0.6);
    const ce = new THREE.Mesh(new THREE.PlaneGeometry(W, D), lam('#ffffff', { map: ct })); ce.rotation.x = Math.PI / 2; ce.position.set(W / 2, H, D / 2); g.add(ce);
    /* 스튜디오 벽: 구멍 뚫린 나무 흡음판 */
    const wt = tex(256, 128, (c, w, h) => { c.fillStyle = '#c49c6c'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { c.fillStyle = 'rgba(120,85,50,' + (0.05 + ((y * 7) % 11) / 110) + ')'; c.fillRect(0, y, w, 1); } c.fillStyle = 'rgba(70,45,25,0.55)'; for (let y = 4; y < h; y += 8) for (let x = 4; x < w; x += 8) c.fillRect(x, y, 2, 2); c.strokeStyle = 'rgba(90,60,35,0.45)'; c.lineWidth = 2; c.strokeRect(1, 1, w - 2, h - 2); });
    const wood = (w, h) => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.2, h / 0.6); return lam('#ffffff', { map: t }); };
    const beige = lam(BEIGE), navy = lam(NAVY);
    /* 벽 조각: 구멍(문, 창)을 피해 판을 붙인다. holes=[[a0,a1,y0,y1]] */
    const wallSeg = (len, holes, put) => { const xs = [0, len]; holes.forEach(h => xs.push(h[0], h[1])); xs.sort((a, b) => a - b);
      for (let i = 0; i < xs.length - 1; i++) { const a = xs[i], b = xs[i + 1]; if (b - a < 0.001) continue; const m = (a + b) / 2, hh = holes.filter(h => h[0] <= m && h[1] >= m);
        let ys = [0, H]; hh.forEach(h => ys.push(h[2], h[3])); ys.sort((p, q) => p - q);
        for (let j = 0; j < ys.length - 1; j++) { const y0 = ys[j], y1 = ys[j + 1], ym = (y0 + y1) / 2; if (y1 - y0 < 0.001 || hh.some(h => h[2] <= ym && h[3] >= ym)) continue; put(a, b, y0, y1); } } };
    /* 칸막이 벽(x=XW): 스튜디오 문(z 0.45~1.45), 관찰 창(z 3.4~6.4) */
    const DZA = 0.45, DZB = 1.45, OZA = 3.4, OZB = 6.4, OYA = 0.95, OYB = 2.25, holesP = [[DZA, DZB, 0, 2.2], [OZA, OZB, OYA, OYB]];
    wallSeg(D, holesP, (a, b, y0, y1) => { plane(b - a, y1 - y0, XW + 0.06, (y0 + y1) / 2, (a + b) / 2, Math.PI / 2, navy); plane(b - a, y1 - y0, XW - 0.06, (y0 + y1) / 2, (a + b) / 2, -Math.PI / 2, wood(b - a, y1 - y0)); });
    [[DZA, DZB, 2.2, H], [OZA, OZB, 0, OYA], [OZA, OZB, OYB, H]].forEach(() => { });
    mbox(XW - 0.06, 2.2, DZA, XW + 0.06, 2.26, DZB, '#d9cfb8'); mbox(XW - 0.06, 0, DZA - 0.04, XW + 0.06, 2.26, DZA, '#d9cfb8'); mbox(XW - 0.06, 0, DZB, XW + 0.06, 2.26, DZB + 0.04, '#d9cfb8');
    /* 관찰 창: 부조정실 쪽 둥근 검은 틀, 스튜디오 쪽 나무 틀 */
    { const fr = tex(600, 260, (c, w, h) => { c.clearRect(0, 0, w, h); const rr = (x, y, ww, hh, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + ww, y, x + ww, y + hh, r); c.arcTo(x + ww, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + ww, y, r); c.closePath(); };
        c.fillStyle = '#e8e6e0'; c.fillRect(0, 0, w, h); rr(14, 14, w - 28, h - 28, 40); c.fillStyle = '#1d1f22'; c.fill(); c.save(); rr(26, 26, w - 52, h - 52, 32); c.clip(); c.clearRect(0, 0, w, h); c.restore(); });
      plane(OZB - OZA + 0.2, OYB - OYA + 0.2, XW + 0.065, (OYA + OYB) / 2, (OZA + OZB) / 2, Math.PI / 2, bas('#ffffff', { map: fr, transparent: true, alphaTest: 0.5 }));
      const gl = lam('#bcd2dc', { transparent: true, opacity: 0.28, depthWrite: false }); plane(OZB - OZA, OYB - OYA, XW, (OYA + OYB) / 2, (OZA + OZB) / 2, Math.PI / 2, gl);
      mbox(XW - 0.12, OYA - 0.08, OZA - 0.08, XW - 0.06, OYA, OZB + 0.08, '#d1b285'); mbox(XW - 0.12, OYB, OZA - 0.08, XW - 0.06, OYB + 0.08, OZB + 0.08, '#d1b285'); mbox(XW - 0.12, OYA, OZA - 0.08, XW - 0.06, OYB, OZA, '#d1b285'); mbox(XW - 0.12, OYA, OZB, XW - 0.06, OYB, OZB + 0.08, '#d1b285'); mbox(XW - 0.2, OYA - 0.1, OZA - 0.08, XW - 0.06, OYA - 0.06, OZB + 0.08, '#d1b285'); }
    blocks.push([XW - 0.1, 0, XW + 0.1, DZA], [XW - 0.1, DZB, XW + 0.1, D]);
    /* 바깥쪽 창(운동장 쪽): 흰 창틀 두 줄, 위 블라인드, 아래 쇠 난간. 바깥 풍경은 그리지 않는다 */
    const winT = tex(520, 300, (c, w, h) => { c.fillStyle = '#eef0f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#7d7f80'; c.fillRect(0, 0, w, 26); for (let x = 20; x < w; x += 60) { c.fillStyle = '#5c5e60'; c.fillRect(x, 20, 10, 10); }
      const pane = (x, y, ww, hh) => { const gr = c.createLinearGradient(x, y, x + ww * 0.6, y + hh); gr.addColorStop(0, '#cfe1ee'); gr.addColorStop(0.6, '#e6eff5'); gr.addColorStop(1, '#d4e3ec'); c.fillStyle = gr; c.fillRect(x, y, ww, hh); c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.moveTo(x + ww * 0.2, y); c.lineTo(x + ww * 0.32, y); c.lineTo(x + ww * 0.12, y + hh); c.lineTo(x, y + hh); c.lineTo(x, y + hh * 0.7); c.fill(); };
      const cw = (w - 30) / 4; for (let i = 0; i < 4; i++) { pane(12 + i * (cw + 2), 34, cw - 4, 100); pane(12 + i * (cw + 2), 148, cw - 4, 140); } c.fillStyle = '#d6d8d9'; c.fillRect(6, 138, w - 12, 8); });
    const win = (x0, x1, y0, y1, mat) => { plane(x1 - x0, y1 - y0, (x0 + x1) / 2, (y0 + y1) / 2, D - 0.02, Math.PI, bas('#ffffff', { map: winT })); mbox(x0 - 0.04, y0 - 0.06, D - 0.2, x1 + 0.04, y0, D, '#cfcfca');
      [0.4, 0.6].forEach(dy => mbox(x0 + 0.02, y0 + dy, D - 0.14, x1 - 0.02, y0 + dy + 0.04, D - 0.1, '#b8bcc0')); [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05].forEach(x => mbox(x - 0.02, y0 + 0.05, D - 0.14, x + 0.02, y0 + 0.64, D - 0.1, '#b8bcc0')); };
    const CWA = 5.7, CWB = 8.25, SWA = 1.0, SWB = 3.7, WY0 = 0.95, WY1 = 2.55;
    wallSeg(W, [[SWA, SWB, WY0, WY1], [CWA, CWB, WY0, WY1]], (a, b, y0, y1) => { const s0 = Math.max(a, 0), s1 = Math.min(b, XW), c0 = Math.max(a, XW), c1 = Math.min(b, W);
      if (s1 > s0) plane(s1 - s0, y1 - y0, (s0 + s1) / 2, (y0 + y1) / 2, D, Math.PI, wood(s1 - s0, y1 - y0)); if (c1 > c0) plane(c1 - c0, y1 - y0, (c0 + c1) / 2, (y0 + y1) / 2, D, Math.PI, beige); });
    win(SWA, SWB, WY0, WY1); win(CWA, CWB, WY0, WY1); mbox(CWA - 0.05, WY0 - 0.04, D - 0.24, CWB + 0.05, WY0, D, '#d9d7d2');
    /* 앞벽(복도 쪽)과 양 옆벽 */
    const CDX = 6.6, CDW = 1.0;
    wallSeg(W, [[CDX - CDW / 2, CDX + CDW / 2, 0, 2.2]], (a, b, y0, y1) => { const s0 = Math.max(a, 0), s1 = Math.min(b, XW), c0 = Math.max(a, XW), c1 = Math.min(b, W);
      if (s1 > s0) plane(s1 - s0, y1 - y0, (s0 + s1) / 2, (y0 + y1) / 2, 0, 0, wood(s1 - s0, y1 - y0)); if (c1 > c0) plane(c1 - c0, y1 - y0, (c0 + c1) / 2, (y0 + y1) / 2, 0, 0, beige); });
    plane(D, H, 0, H / 2, D / 2, Math.PI / 2, wood(D, H)); plane(D, H, W, H / 2, D / 2, -Math.PI / 2, beige);
    /* 걸레받이 */
    [[0, 0, XW, 0.02], [XW, 0, W, 0.02], [0, D - 0.02, W, D], [0, 0, 0.02, D], [W - 0.02, 0, W, D], [XW + 0.06, 0, XW + 0.08, D], [XW - 0.08, 0, XW - 0.06, D]].forEach(q => mbox(q[0], 0, q[1], q[2], 0.1, q[3], SKIRT));
    /* 방음문: 회갈색 틀, 크림 테두리, 갈색 가죽 판 네 칸, 작은 창, 긴 손잡이 */
    const doorT = tex(200, 430, (c, w, h) => { c.fillStyle = '#8f8479'; c.fillRect(0, 0, w, h); c.fillStyle = '#efe7cf'; c.fillRect(20, 22, w - 40, h - 44); c.fillStyle = '#1f1d1b'; c.fillRect(25, 27, w - 50, h - 54); c.fillStyle = '#efe7cf'; c.fillRect(28, 30, w - 56, h - 60);
      const lx = 32, lw = w - 64, ly = 34, lh = h - 68; c.fillStyle = '#a5563b'; c.fillRect(lx, ly, lw, lh); c.strokeStyle = 'rgba(70,30,18,0.6)'; c.lineWidth = 2; [0.2, 0.52, 0.78].forEach(f => { c.beginPath(); c.moveTo(lx, ly + lh * f); c.lineTo(lx + lw, ly + lh * f); c.stroke(); });
      c.fillStyle = '#efe7cf'; c.fillRect(lx + lw * 0.32, ly + lh * 0.2 - 2, lw * 0.3, lh * 0.33); const gr = c.createLinearGradient(0, ly + lh * 0.22, 0, ly + lh * 0.5); gr.addColorStop(0, '#c9d6dc'); gr.addColorStop(1, '#eef2f3'); c.fillStyle = gr; c.fillRect(lx + lw * 0.36, ly + lh * 0.2 + 6, lw * 0.22, lh * 0.33 - 16);
      c.fillStyle = '#c9cdd0'; c.fillRect(w - 46, 120, 8, 250); c.fillStyle = '#c4703f'; c.fillRect(w - 47, 170, 10, 150); c.fillStyle = '#9aa0a4'; c.beginPath(); c.arc(w - 60, 300, 5, 0, 7); c.fill(); });
    const doorM = bas('#ffffff', { map: doorT });
    plane(CDW, 2.15, CDX, 1.075, 0.02, 0, doorM); mbox(CDX - CDW / 2 - 0.07, 0, 0, CDX - CDW / 2, 2.25, 0.06, '#d9cfb8'); mbox(CDX + CDW / 2, 0, 0, CDX + CDW / 2 + 0.07, 2.25, 0.06, '#d9cfb8'); mbox(CDX - CDW / 2 - 0.07, 2.18, 0, CDX + CDW / 2 + 0.07, 2.25, 0.06, '#d9cfb8');
    /* 스튜디오 문: 부조정실 쪽으로 활짝 열려 있다 */
    { const lw = DZB - DZA - 0.05; mbox(XW + 0.08, 0.02, DZA - 0.03, XW + 0.08 + lw, 2.15, DZA + 0.03, '#8f8479'); plane(lw, 2.1, XW + 0.08 + lw / 2, 1.08, DZA + 0.035, 0, doorM); plane(lw, 2.1, XW + 0.08 + lw / 2, 1.08, DZA - 0.035, Math.PI, doorM); blocks.push([XW + 0.05, DZA - 0.1, XW + 0.15 + lw, DZA + 0.1]); }
    /* 문 옆 벽: 인터폰, 온도 조절기, 스위치, 「스튜디오」 이름표 */
    [[CDX + 0.95, 1.35, 0.16, 0.12, '#f4f4f2'], [CDX + 1.2, 1.35, 0.12, 0.12, '#f4f4f2'], [CDX + 1.4, 1.33, 0.08, 0.12, '#ffffff']].forEach(q => mbox(q[0] - q[2] / 2, q[1] - q[3] / 2, 0, q[0] + q[2] / 2, q[1] + q[3] / 2, 0.02, q[4]));
    { const st = tex(160, 48, (c, w, h) => { c.fillStyle = '#d8d8d6'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2f2f0'; c.fillRect(6, 6, w - 12, h - 12); c.fillStyle = '#333'; c.font = '600 22px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('스튜디오', w / 2, h / 2 + 1); }); plane(0.32, 0.1, XW + 0.075, 1.55, DZB + 0.35, Math.PI / 2, bas('#ffffff', { map: st })); }
    /* 천장: LED 판 조명, 냉난방기 */
    [[2.25, 2.2], [2.25, 5.3], [6.5, 2.4], [6.5, 5.4]].forEach(q => plane(1.2, 0.3, q[0], H - 0.01, q[1], 0, bas('#fffdf4')).rotation.set(Math.PI / 2, 0, 0));
    [[6.5, 3.9], [3.2, 1.3]].forEach(q => { mbox(q[0] - 0.45, H - 0.06, q[1] - 0.45, q[0] + 0.45, H, q[1] + 0.45, '#f1f1ee'); mbox(q[0] - 0.25, H - 0.07, q[1] - 0.25, q[0] + 0.25, H - 0.06, q[1] + 0.25, '#c9cbcc'); });
    /* ── 부조정실: 검은 조정 책상(모니터 세 대, 스피커), 의자, 장비 랙 ── */
    const CX0 = 4.8, CX1 = 5.95, CZ0 = 2.5, CZ1 = 5.9;
    mbox(CX0, 0, CZ0, CX1 - 0.25, 0.72, CZ1, DARK); mbox(CX0 + 0.05, 0.72, CZ0, CX1, 0.78, CZ1, '#3a3633'); mbox(CX1 - 0.06, 0.6, CZ0, CX1, 0.78, CZ1, '#4a4440');
    mbox(CX0, 0.78, CZ0, CX0 + 0.45, 1.45, CZ1, '#34312e'); mbox(CX0, 1.45, CZ0, CX0 + 0.5, 1.5, CZ1, '#3e3a37');
    const scrT = (k) => tex(220, 160, (c, w, h) => { c.fillStyle = '#111316'; c.fillRect(0, 0, w, h); if (k === 0) { c.fillStyle = '#e8ecf2'; c.fillRect(14, 12, w - 28, h - 24); c.fillStyle = '#9fb0c8'; for (let y = 24; y < h - 20; y += 10) c.fillRect(22, y, 60 + (y * 37) % 90, 3); c.fillStyle = '#e0526b'; c.fillRect(22, 40, 26, 8); }
      else if (k === 2) { c.strokeStyle = '#2f7d3a'; c.lineWidth = 2; c.strokeRect(10, 10, w / 2 - 14, h / 2 - 14); c.strokeStyle = '#c0392b'; c.strokeRect(w / 2 + 4, 10, w / 2 - 14, h / 2 - 14); c.strokeStyle = '#5d6c7c'; for (let i = 0; i < 4; i++) c.strokeRect(10 + i * (w - 20) / 4, h / 2 + 6, (w - 20) / 4 - 4, h / 4 - 8); c.fillStyle = '#4f5bd5'; [[40, 40], [w / 2 + 40, 40]].forEach(p => c.fillRect(p[0], p[1], 30, 16)); c.fillStyle = '#ff3b30'; c.font = '700 14px monospace'; c.fillText('10:15:30', w - 80, h - 14); } });
    [0, 1, 2].forEach(k => { const zc = CZ0 + 0.98 + k * 1.0; plane(0.85, 0.55, CX0 + 0.455, 1.12, zc, Math.PI / 2, bas('#ffffff', { map: scrT(k) })); });
    { const pt = tex(128, 160, (c, w, h) => { c.fillStyle = '#26282b'; c.fillRect(0, 0, w, h); const cs = ['#e14b4b', '#f0c330', '#4caf50', '#3c8de0']; for (let y = 10; y < h - 10; y += 16) for (let x = 10; x < w - 10; x += 22) { c.fillStyle = cs[(x + y) % 4]; c.fillRect(x, y, 14, 6); } }); plane(0.4, 0.55, CX0 + 0.455, 1.12, CZ0 - 0.05 + 0.25, Math.PI / 2, bas('#ffffff', { map: pt })); }
    /* 책상 위: 키보드, 마우스, 마이크, 서류, 스피커 두 대, 모니터 */
    mbox(CX1 - 0.55, 0.78, 3.6, CX1 - 0.4, 0.8, 4.1, '#eceeee'); mbox(CX1 - 0.45, 0.78, 4.4, CX1 - 0.3, 0.8, 4.9, '#eceeee'); mbox(CX1 - 0.38, 0.78, 5.0, CX1 - 0.3, 0.81, 5.08, '#222'); mbox(CX1 - 0.5, 0.78, 2.7, CX1 - 0.2, 0.8, 3.4, '#5a5f66');
    mbox(CX1 - 0.4, 0.78, 5.2, CX1 - 0.15, 0.785, 5.55, '#f6f6f6'); mbox(CX1 - 0.6, 0.78, 3.1, CX1 - 0.55, 1.05, 3.15, '#555'); mbox(CX1 - 0.6, 1.02, 3.1, CX1 - 0.42, 1.06, 3.15, '#333');
    [CZ0 + 0.2, CZ1 - 0.45].forEach(z => mbox(CX0 + 0.05, 1.5, z, CX0 + 0.35, 1.95, z + 0.25, '#1b1b1d')); mbox(CX0 + 0.1, 1.5, 3.4, CX0 + 0.16, 1.9, 4.0, '#141414'); mbox(CX0 + 0.1, 1.5, 4.2, CX0 + 0.42, 1.62, 4.7, '#f3f3f1');
    /* 깜빡이는 불빛: 버튼판 표시등, 책상 위 스위처 버튼, 모니터 옆 표시등 */
    const blink = []; const LEDC = ['#ff3b30', '#ffd60a', '#34c759', '#3d8bff', '#ff9f0a'];
    const led = (x, y, z, sx, sy, sz, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); g.add(m); blink.push({ m, c: new THREE.Color(c), off: new THREE.Color(c).multiplyScalar(0.18), sp: 0.6 + ((blink.length * 37) % 23) / 10, ph: (blink.length * 1.7) % 6.28, on: (blink.length % 4) !== 0 }); };
    for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) led(CX0 + 0.465, 0.93 + r * 0.065, CZ0 + 0.1 + k * 0.08, 0.01, 0.025, 0.045, LEDC[(r + k) % 5]);
    for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) led(CX1 - 0.47 + r * 0.09, 0.805, 2.75 + k * 0.08, 0.05, 0.012, 0.05, LEDC[(r * 3 + k) % 5]);
    for (let k = 0; k < 6; k++) led(CX0 + 0.465, 0.86, CZ0 + 1.68 + k * 0.12, 0.01, 0.02, 0.06, k % 2 ? '#34c759' : '#ff3b30');
    let bt = 0;
    blocks.push([CX0 - 0.05, CZ0 - 0.05, CX1 + 0.05, CZ1 + 0.05]);
    const leg = (x0, z0, x1, z1, y0, y1, c, r) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), m = new THREE.Mesh(new THREE.CylinderGeometry(r || 0.012, r || 0.012, L, 6), lam(c || '#1b1b1b')); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.lookAt(x1, y1, z1); m.rotateX(Math.PI / 2); g.add(m); };
    /* 의자: 검은 망사 등받이, 다리 다섯 개 */
    { const cx = 6.55, cz = 4.3; mbox(cx - 0.25, 0.42, cz - 0.25, cx + 0.25, 0.5, cz + 0.25, '#1f1f21'); mbox(cx + 0.22, 0.5, cz - 0.24, cx + 0.27, 1.05, cz + 0.24, '#232325'); mbox(cx - 0.02, 0.1, cz - 0.02, cx + 0.02, 0.42, cz + 0.02, '#8d9196');
      mbox(cx - 0.035, 0.1, cz - 0.035, cx + 0.035, 0.16, cz + 0.035, '#1a1a1a'); for (let i = 0; i < 5; i++) { const a = i * 1.2566; leg(cx, cz, cx + Math.cos(a) * 0.25, cz + Math.sin(a) * 0.25, 0.13, 0.1, '#1d1d1f', 0.018); mbox(cx + Math.cos(a) * 0.25 - 0.012, 0.06, cz + Math.sin(a) * 0.25 - 0.012, cx + Math.cos(a) * 0.25 + 0.012, 0.11, cz + Math.sin(a) * 0.25 + 0.012, '#555'); mbox(cx + Math.cos(a) * 0.25 - 0.02, 0.0, cz + Math.sin(a) * 0.25 - 0.02, cx + Math.cos(a) * 0.25 + 0.02, 0.1, cz + Math.sin(a) * 0.25 + 0.02, '#1a1a1a'); } blocks.push([cx - 0.3, cz - 0.3, cx + 0.3, cz + 0.3]); }
    /* 장비 랙 두 대(유리문)와 회색 함 */
    [[5.0, 5.6], [5.62, 6.22]].forEach(q => { mbox(q[0], 0, 6.75, q[1], 2.0, 7.45, '#c9c4b8'); mbox(q[0] + 0.05, 0.1, 6.72, q[1] - 0.05, 1.9, 6.75, '#7f8790'); mbox(q[0] + 0.08, 0.15, 6.715, q[1] - 0.08, 1.85, 6.72, '#5a636d'); mbox(q[1] - 0.12, 0.9, 6.69, q[1] - 0.09, 1.3, 6.715, '#d0d2d4'); });
    mbox(6.25, 0, 6.85, 6.9, 2.1, 7.45, '#d2cdc1'); blocks.push([4.95, 6.65, 6.95, D]);
    /* 라디에이터(칸막이 벽 아래, 의자 쪽) */
    mbox(XW + 0.06, 0.1, 6.0, XW + 0.2, 0.55, 7.2, '#ddd7c8');
    /* ── 스튜디오: 천장 조명(가리개 달린 검은 조명), 카메라 두 대, 마이크 스탠드, 교탁, 이동식 스피커, 벽 TV ── */
    mbox(2.55, H - 0.05, 1.4, 2.65, H - 0.02, 5.4, '#2a2a2a');
    [[2.6, 1.9], [2.6, 3.1], [2.6, 4.4]].forEach(q => { mbox(q[0] - 0.01, H - 0.4, q[1] - 0.01, q[0] + 0.01, H - 0.05, q[1] + 0.01, '#333'); const L = new THREE.Group(); L.position.set(q[0], H - 0.5, q[1]); L.rotation.z = 0.5; g.add(L);
      const mk = (w, h, d, x, y, z, c, rx) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lam(c)); m.position.set(x, y, z); if (rx) m.rotation.x = rx; L.add(m); return m; };
      mk(0.12, 0.4, 0.5, 0, 0, 0, '#1b1b1c'); mk(0.02, 0.38, 0.48, -0.07, 0, 0, '#f4f2e8'); mk(0.25, 0.02, 0.5, -0.17, 0.21, 0, '#111'); mk(0.25, 0.02, 0.5, -0.17, -0.21, 0, '#111'); mk(0.25, 0.4, 0.02, -0.17, 0, 0.26, '#111'); mk(0.25, 0.4, 0.02, -0.17, 0, -0.26, '#111'); });
    /* 카메라: 교탁 쪽(-x)을 본다 */
    [[3.1, 3.4], [3.3, 4.6]].forEach(q => { const [cx, cz] = q, top = 1.35; for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.3; leg(cx, cz, cx + Math.cos(a) * 0.45, cz + Math.sin(a) * 0.45, top, 0); } leg(cx, cz, cx, cz, top, 0.75, '#222', 0.015);
      mbox(cx - 0.08, top, cz - 0.08, cx + 0.08, top + 0.06, cz + 0.08, '#202020'); mbox(cx - 0.18, top + 0.06, cz - 0.07, cx + 0.12, top + 0.22, cz + 0.07, '#18191b'); mbox(cx - 0.3, top + 0.09, cz - 0.05, cx - 0.18, top + 0.19, cz + 0.05, '#111'); mbox(cx - 0.31, top + 0.1, cz - 0.04, cx - 0.3, top + 0.18, cz + 0.04, '#3a4a5a'); mbox(cx - 0.12, top + 0.22, cz - 0.03, cx + 0.0, top + 0.28, cz + 0.03, '#202020'); leg(cx + 0.05, cz, cx + 0.5, cz + 0.15, top + 0.03, top - 0.02, '#151515', 0.01);
      blocks.push([cx - 0.35, cz - 0.35, cx + 0.35, cz + 0.35]); });
    /* 마이크 스탠드 */
    [[2.3, 6.6], [4.0, 5.95], [1.7, 1.2]].forEach(q => { const [x, z] = q; for (let i = 0; i < 3; i++) { const a = i * 2.094; leg(x, z, x + Math.cos(a) * 0.25, z + Math.sin(a) * 0.25, 0.25, 0.01, '#1b1b1b', 0.01); } leg(x, z, x, z, 0.25, 1.5, '#1b1b1b', 0.011); leg(x, z, x - 0.08, z, 1.5, 1.62, '#1b1b1b', 0.008); mbox(x - 0.14, 1.6, z - 0.025, x - 0.07, 1.67, z + 0.025, '#2c2c2c'); blocks.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]); });
    /* 교탁: 밝은 나무, 카메라 쪽(+x)을 본다 */
    { const x0 = 0.35, x1 = 0.95, z0 = 4.4, z1 = 5.5, WD = '#d4b98c'; mbox(x0, 0, z0, x1, 0.06, z1, '#c4a676'); mbox(x0 + 0.05, 0.06, z0 + 0.05, x1 - 0.05, 1.0, z1 - 0.05, WD); mbox(x0 - 0.04, 1.0, z0 - 0.04, x1 + 0.12, 1.08, z1 + 0.04, '#dcc496'); mbox(x0 - 0.04, 1.08, z0 - 0.04, x0 + 0.1, 1.15, z1 + 0.04, '#dcc496'); mbox(x1 - 0.04, 0.12, z0 + 0.12, x1 - 0.02, 0.92, z1 - 0.12, '#c9ab7b'); blocks.push([x0 - 0.1, z0 - 0.1, x1 + 0.15, z1 + 0.1]); }
    /* 바퀴 달린 스피커, 발판, 상자들 */
    mbox(1.8, 0.05, 6.75, 2.15, 0.7, 7.1, '#1d1d1f'); mbox(1.84, 0.12, 6.74, 2.11, 0.62, 6.75, '#2c2c2e'); mbox(1.95, 0.7, 6.88, 1.98, 1.05, 6.92, '#555'); mbox(2.4, 0.15, 6.2, 2.9, 0.22, 6.6, '#c9ccd0'); [[2.42, 6.22], [2.84, 6.22], [2.42, 6.54], [2.84, 6.54]].forEach(p => mbox(p[0], 0, p[1], p[0] + 0.04, 0.15, p[1] + 0.04, '#aeb2b6'));
    blocks.push([1.75, 6.15, 2.95, D]);
    [[3.6, 6.9, 4.05, 7.4, 0.55, '#e9e2d4'], [3.3, 6.95, 3.6, 7.35, 0.65, '#f4f4f2'], [4.05, 7.0, 4.4, 7.4, 0.35, '#c9a57a']].forEach(q => mbox(q[0], 0, q[1], q[2], q[4], q[3], q[5])); blocks.push([3.25, 6.85, 4.42, D]);
    /* 벽 TV(관찰 창 아래, 스튜디오 쪽) */
    mbox(XW - 0.12, 0.25, 1.8, XW - 0.06, 0.95, 2.95, '#141517'); plane(1.08, 0.64, XW - 0.125, 0.6, 2.375, -Math.PI / 2, lam('#202327'));
    /* 콘센트, 벽 전화기, 분전함 */
    mbox(0.02, 0.3, 3.0, 0.04, 0.42, 3.08, '#f4f4f2'); mbox(0.02, 1.15, 6.1, 0.06, 1.38, 6.3, '#1f1f1f'); mbox(0.02, 0.9, 2.2, 0.08, 1.4, 2.6, '#eceae4');
    mflush();
    g.add(new THREE.AmbientLight(0xffffff, 0.86)); const sun = new THREE.DirectionalLight(0xffffff, 0.3); sun.position.set(3, 6, 9); g.add(sun);
    return { name: '방송실', group: g, size: { w: W, d: D, h: H }, spawn: { x: CDX, z: 0.9, yaw: Math.PI }, blocks, pad: 0.13,
      spots: [[CDX, 0.9, Math.PI], [7.4, 4.3, Math.PI / 2], [2.0, 2.0, Math.PI * 0.8]],
      update(dt) { bt += dt; blink.forEach((b, i) => { const v = i % 7 === 3 ? Math.sin(bt * (0.9 + (i % 3) * 0.25) + b.ph) > -0.2 : b.on; b.m.material.color.copy(v ? b.c : b.off); }); },
      doors: [{ x: CDX, z: 0, n: '방송실 문' }], dispose: () => { } };
  }
  const BUILDERS = { gym, classroom, auditorium, library, play1: T => playroom(T, 1), play2: T => playroom(T, 2), multi: T => playroom(T, 3), dance: T => playroom(T, 4), music, byeol, care, cafeteria, broadcast, science1: T => science(T, 1), science2: T => science(T, 2), home: T => science(T, 3), art: T => science(T, 4), computer };
  const NAMES = { gym: '체육관', classroom: '일반 교실', auditorium: '시청각실', library: '바른숲도서관', play1: '놀이체육실1', play2: '놀이체육실2', multi: '다목적실', dance: '무용실', music: '음악실', byeol: '별다방', science1: '과학실1', science2: '과학실2', home: '실과실', art: '미술실', computer: '컴퓨터실', care: '돌봄교실', cafeteria: '급식실', broadcast: '방송실' };
  /* 다른 파일에서 만든 실을 더할 때 쓴다: SchoolRooms.add('아이디', '이름', 만드는함수) */
  window.SchoolRooms = { list: () => Object.keys(BUILDERS), names: NAMES, build: (id, THREE) => (BUILDERS[id] || BUILDERS.gym)(THREE), add: (id, name, fn) => { BUILDERS[id] = fn; NAMES[id] = name; } };
})();
