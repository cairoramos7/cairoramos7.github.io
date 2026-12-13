// The storage layer: three separated data platters, structured records and a
// travelling signal. The scene is centered at the origin and spans ~3.5 units.
export function createDataScene(THREE) {
  const root = new THREE.Group();
  const stack = new THREE.Group();
  root.add(stack);

  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x223a2e, metalness: 0.62, roughness: 0.36 });
  const edgeMaterial = new THREE.MeshBasicMaterial({ color: 0xa9c786, transparent: true, opacity: 0.62 });
  const accentMaterial = new THREE.MeshBasicMaterial({ color: 0xc9ef72 });
  const softMaterial = new THREE.MeshBasicMaterial({ color: 0x83a870, transparent: true, opacity: 0.62 });
  const tierGeometry = new THREE.CylinderGeometry(1.35, 1.35, 0.24, 64, 1);
  const ringGeometry = new THREE.TorusGeometry(1.35, 0.012, 8, 96);
  const tierHeights = [-0.72, 0, 0.72];
  const tiers = [];
  tierHeights.forEach((height) => {
    const tier = new THREE.Group();
    tier.position.y = height;
    const platter = new THREE.Mesh(tierGeometry, bodyMaterial);
    tier.add(platter);
    for (const y of [-0.12, 0.12]) {
      const ring = new THREE.Mesh(ringGeometry, edgeMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      tier.add(ring);
    }
    stack.add(tier);
    tiers.push(tier);
  });

  // The individual bars read as records on the upper surface, not a logo.
  const records = new THREE.Group();
  records.position.y = 0.847;
  const barGeo = new THREE.BoxGeometry(1, 0.012, 0.037);
  for (let row = 0; row < 6; row++) {
    const z = -0.65 + row * 0.23;
    const halfWidth = Math.sqrt(Math.max(0, 1.08 * 1.08 - z * z));
    const bar = new THREE.Mesh(barGeo, row === 2 ? accentMaterial : softMaterial);
    bar.scale.x = halfWidth * (row % 3 === 1 ? 0.9 : 1.45);
    bar.position.set(-0.12, 0, z);
    records.add(bar);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), accentMaterial);
    dot.position.set(-halfWidth + 0.04, 0.012, z);
    records.add(dot);
  }
  stack.add(records);

  // Delicate guide rails connect the shelves; pulses travel between layers.
  const rails = [];
  const signalGeometry = new THREE.SphereGeometry(0.052, 12, 12);
  for (let index = 0; index < 4; index++) {
    const angle = index * Math.PI / 2 + Math.PI / 4;
    const x = Math.cos(angle) * 1.13, z = Math.sin(angle) * 1.13;
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, -0.71, z), new THREE.Vector3(x, 0.71, z)
    ]), softMaterial);
    stack.add(line);
    const signal = new THREE.Mesh(signalGeometry, accentMaterial);
    signal.position.set(x, 0, z);
    stack.add(signal);
    rails.push(signal);
  }
  stack.rotation.set(0.18, -0.32, -0.07);
  root.userData.update = (time) => {
    const t = time; // seconds
    stack.rotation.y = -0.32 + Math.sin(t * 0.28) * 0.13;
    stack.position.y = Math.sin(t * 0.7) * 0.04;
    tiers[0].position.y = tierHeights[0] - Math.sin(t * 0.7) * 0.035;
    tiers[2].position.y = tierHeights[2] + Math.sin(t * 0.7) * 0.035;
    records.position.y = tiers[2].position.y + 0.127;
    rails.forEach((signal, index) => {
      signal.position.y = -0.68 + ((t * 0.22 + index / rails.length) % 1) * 1.36;
    });
  };
  return root;
}
