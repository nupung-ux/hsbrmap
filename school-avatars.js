export const avatarNames = {
  boy: "남학생", girl: "여학생", bunny: "리본 토끼",
  bear: "꿀단지 곰", frog: "새싹 개구리", penguin: "별빛 펭귄"
};

const palettes = {
  // 얼굴, 상의, 책가방, 하의
  boy:     [0xefbd99, 0x79afd3, 0xda7962, 0x536b85],
  girl:    [0xf5c8ac, 0xe99b81, 0x65a99d, 0x897b9f],
  bunny:   [0xf9dcd8, 0xc56d95, 0xab90ce, 0xf9dcd8],
  bear:    [0xc28e64, 0x57958a, 0xeeb754, 0xc28e64],
  frog:    [0x9cca81, 0x668fb7, 0xe78f59, 0x9cca81],
  penguin: [0x566d91, 0xa68abd, 0x70aeae, 0x566d91]
};

export function createSchoolAvatar(THREE, id) {
  if (!Object.prototype.hasOwnProperty.call(palettes, id)) {
    throw new Error("알 수 없는 캐릭터: " + id);
  }
  const [skin, shirt, bag, pants] = palettes[id];
  const student = id === "boy" || id === "girl";
  const cream = 0xfff3de, ink = 0x403039, gold = 0xffcf69;
  const hair = id === "boy" ? 0x493c40 : 0x684647;
  const root = new THREE.Group();
  root.name = id;
  const geometry = new THREE.SphereGeometry(1, 20, 14);
  const materials = new Map();

  function joint(parent, x, y, z) {
    const group = new THREE.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  }

  function oval(parent, color, x, y, z, w, h, d, tilt = 0) {
    if (!materials.has(color)) {
      materials.set(color, new THREE.MeshStandardMaterial({
        color, roughness: 0.94
      }));
    }
    const mesh = new THREE.Mesh(geometry, materials.get(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.z = tilt;
    parent.add(mesh);
    return mesh;
  }

  const body = joint(root, 0, 0, 0);
  const head = joint(body, 0, 1.22, 0);
  const face = (...args) => oval(head, ...args);
  const coat = (...args) => oval(body, ...args);
  const arms = [], legs = [];

  // 몸과 팔다리. 팔과 다리는 어깨와 골반에서 흔들린다.
  coat(shirt, 0, .66, 0, .30, .32, .22);
  if (student) coat(pants, 0, .43, 0, .26, .11, .18);
  for (const s of [-1, 1]) {
    const arm = joint(body, s * .286, .82, 0);
    oval(arm, shirt, 0, -.09, 0, .105, .16, .105, -s * .1);
    oval(arm, skin, s * .01, -.225, .012, .086, .09, .084);
    arms.push(arm);

    const leg = joint(root, s * .136, .40, 0);
    oval(leg, pants, 0, -.10, 0, .108, .15, .105);
    oval(leg, cream, 0, -.22, 0, .086, .10, .084);
    oval(leg, student ? shirt : cream, 0, -.312, .035, .12, .083, .145);
    oval(leg, cream, 0, -.36, .045, .122, .04, .15);
    legs.push(leg);

    coat(bag, s * .178, .744, .174, .036, .164, .034, s * .13);
    if (student) coat(cream, s * .052, .882, .154, .078, .05, .04, s * .25);
  }

  // 얼굴과 머리 장식
  face(skin, 0, 0, 0, .38, .34, .30);
  if (student) {
    face(hair, 0, .075, -.066, .385, .315, .278);
    for (const s of [-1, 1]) {
      face(skin, s * .363, -.008, .004, .066, .085, .068);
      face(hair, s * .143, .084, .273, .045, .012, .013);
    }
    for (const [x, y, tilt] of [
      [-.208, .17, -.6], [-.077, .193, -.64],
      [.071, .209, -.57], [.213, .17, .46]
    ]) face(hair, x, y, .202, .081, .106, .077, tilt);

    if (id === "boy") {
      face(0x6796b9, 0, .269, -.032, .385, .186, .297);
      face(0x456f93, 0, .24, .182, .342, .041, .192);
      face(gold, 0, .446, -.031, .034, .022, .028);
      face(cream, 0, .25, -.319, .082, .012, .012);
    } else {
      for (const s of [-1, 1]) {
        face(hair, s * .303, .093, -.042, .108, .171, .146, -s * .22);
        face(gold, s * .326, .235, -.101, .104, .088, .106);
        face(hair, s * .363, .316, -.109, .145, .146, .134);
      }
    }
  } else if (id === "bunny") {
    for (const s of [-1, 1]) {
      face(skin, s * .165, .412, 0, .093, .253, .081, -s * .16);
      face(0xf1a4ac, s * .165, .431, .058, .046, .175, .027, -s * .16);
      face(shirt, .19 + s * .052, .355, .076, .066, .043, .037, s * .4);
    }
    face(gold, .19, .355, .106, .029, .029, .02);
  } else if (id === "bear") {
    for (const s of [-1, 1]) {
      face(skin, s * .302, .249, 0, .132, .132, .083);
      face(0xebba94, s * .302, .249, .061, .075, .074, .03);
    }
    face(0xffdfb1, 0, -.073, .268, .116, .087, .055);
  } else if (id === "frog") {
    for (const s of [-1, 1]) {
      face(skin, s * .208, .248, .07, .14, .148, .127);
      face(cream, s * .208, .262, .163, .091, .095, .052);
      face(0x609963, s * .043, .361, -.043, .037, .085, .03, -s * .69);
    }
  } else {
    face(cream, 0, -.025, .145, .308, .267, .195);
    for (const s of [-1, 1]) {
      face(gold, s * .044, .314, -.025, .045, .08, .05, -s * .55);
    }
  }

  for (const s of [-1, 1]) {
    const frog = id === "frog";
    const x = s * (frog ? .208 : .137);
    const y = frog ? .264 : .018;
    const z = frog ? .211 : id === "penguin" ? .32 : .278;
    face(ink, x, y, z, .031, .044, .021);
    face(0xffffff, x - .007, y + .014, z + .018, .009, .011, .006);
    face(0xef9fa4, s * .208, -.068, id === "penguin" ? .278 : .246,
      .047, .022, .018);
  }
  if (id === "penguin") {
    face(gold, 0, -.062, .337, .065, .035, .045);
  } else {
    if (id !== "frog") {
      face(student ? skin : ink, 0, -.036, id === "bear" ? .324 : .296,
        .031, .024, .023);
    }
    for (let i = -3; i <= 3; i++) {
      face(ink, i * .015, -.092 + i * i * .0013,
        (id === "bear" ? .322 : .29) - i * i * .0005,
        .012, .008, .007);
    }
  }

  // 뒤따라가는 카메라에서 보이는 책가방과 캐릭터별 배지
  coat(bag, 0, .69, -.212, .23, .215, .117);
  coat(bag, 0, .75, -.293, .208, .117, .05);
  coat(cream, 0, .606, -.31, .134, .017, .016);
  if (id === "bunny" || id === "frog") {
    for (const s of [-1, 1]) {
      coat(id === "frog" ? 0xcbe9a4 : cream, s * .043, .749, -.341,
        .039, .066, .021, -s * .8);
    }
    if (id === "bunny") coat(gold, 0, .745, -.357, .025, .029, .014);
  } else {
    const flower = id === "girl" || id === "bear";
    for (let i = 0; i < 5; i++) {
      const t = i * Math.PI * 2 / 5;
      coat(flower ? cream : gold, .04 * Math.sin(t), .75 + .04 * Math.cos(t),
        -.341, flower ? .034 : .025, flower ? .034 : .053, .018, -t);
    }
    if (flower) coat(gold, 0, .75, -.359, .031, .031, .014);
  }
  if (id === "bunny") coat(cream, 0, .427, -.183, .093, .09, .10);

  let time = 0, blend = 0;
  return {
    root,
    update(deltaSeconds, moving) {
      const dt = Math.min(Math.max(deltaSeconds, 0), .1);
      time += dt;
      blend += ((moving ? 1 : 0) - blend) * (1 - Math.exp(-dt * 14));
      const phase = time * Math.PI * 2 / .8;
      const swing = .46 * Math.sin(phase) * blend;
      arms[0].rotation.x = legs[1].rotation.x = swing;
      arms[1].rotation.x = legs[0].rotation.x = -swing;
      body.position.y = .011 * (
        blend * (1 - Math.cos(2 * phase)) +
        (1 - blend) * (1 - Math.cos(time * Math.PI))
      );
    },
    dispose() {
      if (root.parent) root.parent.remove(root);
      geometry.dispose();
      for (const material of materials.values()) material.dispose();
    }
  };
}