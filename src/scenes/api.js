/**
 * API: a service routes an incoming request to three connected endpoints.
 * The renderer and lighting belong to the caller, so every detail remains
 * legible with or without a particular light setup.
 */
export function createApiScene(THREE) {
  const scene = new THREE.Group();
  const diagram = new THREE.Group();
  scene.add(diagram);

  const ink = new THREE.MeshBasicMaterial({ color: 0x1b2921 });
  const surface = new THREE.MeshBasicMaterial({ color: 0x263a2d });
  const accent = new THREE.MeshBasicMaterial({ color: 0xc9ee74 });
  const muted = new THREE.LineBasicMaterial({ color: 0x8faa98, transparent: true, opacity: 0.7 });
  const highlight = new THREE.LineBasicMaterial({ color: 0xc9ee74, transparent: true, opacity: 0.9 });
  const soft = new THREE.LineBasicMaterial({ color: 0x9cbd9c, transparent: true, opacity: 0.27 });
  const plateGeometry = new THREE.BoxGeometry(1.5, 1.5, 0.22);

  // One service core: two separated layers and a luminous centre.
  const housing = new THREE.Mesh(plateGeometry, surface);
  diagram.add(housing);
  const rim = new THREE.LineSegments(new THREE.EdgesGeometry(plateGeometry), muted);
  diagram.add(rim);
  const face = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.04), ink);
  face.position.z = 0.14;
  diagram.add(face);
  const faceEdges = new THREE.LineSegments(new THREE.EdgesGeometry(face.geometry), highlight);
  faceEdges.position.copy(face.position);
  diagram.add(faceEdges);
  const centre = new THREE.Mesh(new THREE.IcosahedronGeometry(0.23, 1), accent);
  centre.position.z = 0.2;
  diagram.add(centre);
  const centerRing = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.39)), highlight);
  centerRing.position.z = 0.22;
  diagram.add(centerRing);

  // Requests arrive from the left; services fan out on the right.
  const endpoints = [
    new THREE.Vector3(-2.25, 0, 0),
    new THREE.Vector3(2.1, 1.02, 0),
    new THREE.Vector3(2.35, 0, 0),
    new THREE.Vector3(2.1, -1.02, 0),
  ];
  const paths = endpoints.map((endpoint, i) => {
    const sign = i === 0 ? -1 : 1;
    const anchor = new THREE.Vector3(sign * 0.75, 0, 0.03);
    const bend = new THREE.Vector3(sign * 1.45, endpoint.y * 0.7, 0.03);
    const curve = new THREE.QuadraticBezierCurve3(anchor, bend, endpoint);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)), muted);
    diagram.add(line);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 8), accent);
    diagram.add(dot);
    const endpointBody = new THREE.Mesh(new THREE.IcosahedronGeometry(i ? 0.19 : 0.23, 1), surface);
    endpointBody.position.copy(endpoint);
    diagram.add(endpointBody);
    const endpointRim = new THREE.LineSegments(new THREE.EdgesGeometry(endpointBody.geometry), highlight);
    endpointRim.position.copy(endpoint);
    diagram.add(endpointRim);
    return { curve, dot, reverse: i === 0, offset: i * 0.19 };
  });

  // A faint outer guide provides depth without an enclosing card.
  const guide = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, index) => {
      const a = index / 96 * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * 2.85, Math.sin(a) * 1.72, -0.25);
    })), soft,
  );
  diagram.add(guide);
  diagram.rotation.set(-0.14, -0.23, 0);

  scene.userData.update = (seconds) => {
    centre.rotation.y = seconds * 0.45;
    centre.rotation.x = seconds * 0.28;
    centerRing.rotation.z = -seconds * 0.18;
    paths.forEach(({ curve, dot, reverse, offset }) => {
      const phase = (seconds * 0.22 + offset) % 1;
      dot.position.copy(curve.getPoint(reverse ? 1 - phase : phase));
    });
  };
  scene.userData.setTheme = (theme) => {
    const light = theme === 'light';
    ink.color.setHex(light ? 0xeaf0df : 0x1b2921);
    surface.color.setHex(light ? 0xcbd9bc : 0x263a2d);
    accent.color.setHex(light ? 0x557d24 : 0xc9ee74);
    muted.color.setHex(light ? 0x58715a : 0x8faa98);
    highlight.color.setHex(light ? 0x4d7723 : 0xc9ee74);
    soft.color.setHex(light ? 0x58715a : 0x9cbd9c);
  };
  scene.userData.update(0);
  return scene;
}
