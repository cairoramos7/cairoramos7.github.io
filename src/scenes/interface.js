// A layered application window: structure, content and an active interaction.
// The group is centered at the origin and fits within roughly 4 × 3 world units.
export function createInterfaceScene(THREE) {
  const group = new THREE.Group();
  const accent = 0xc9ef76;
  const pale = 0xd9e9c8;
  const deep = 0x13221b;
  const frameMaterial = new THREE.MeshStandardMaterial({ color: 0x20382b, metalness: 0.48, roughness: 0.38 });
  const surfaceMaterial = new THREE.MeshStandardMaterial({ color: deep, metalness: 0.12, roughness: 0.68 });
  const edgeMaterial = new THREE.LineBasicMaterial({ color: 0x8eb28b, transparent: true, opacity: 0.7 });
  const greenMaterial = new THREE.MeshBasicMaterial({ color: accent });
  const secondaryMaterial = new THREE.MeshBasicMaterial({ color: 0x88a68a, transparent: true, opacity: 0.7 });
  const darkGreenMaterial = new THREE.MeshBasicMaterial({ color: 0x486b50 });

  function box(w, h, d, material, x, y, z, parent = group) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function line(points, material = edgeMaterial, parent = group) {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const path = new THREE.Line(geometry, material);
    parent.add(path);
    return path;
  }
  function circle(radius, material, x, y, z, parent = group) {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 20), material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  // Main window, separated rear plane and a precise perimeter.
  box(3.35, 2.35, 0.12, frameMaterial, 0, 0, -0.03);
  box(3.25, 2.25, 0.025, surfaceMaterial, 0, 0, 0.045);
  line([[-1.67,-1.17,0.08],[1.67,-1.17,0.08],[1.67,1.17,0.08],[-1.67,1.17,0.08],[-1.67,-1.17,0.08]]);
  line([[-1.62,0.75,0.09],[1.62,0.75,0.09]]);
  for (let i = 0; i < 3; i++) circle(0.035, i === 0 ? greenMaterial : secondaryMaterial, -1.38 + i * 0.13, 0.95, 0.09);
  box(0.85, 0.025, 0.02, darkGreenMaterial, 0.78, 0.95, 0.09);

  // A navigation column gives the scene the recognizable grammar of an app.
  box(0.027, 1.83, 0.02, darkGreenMaterial, -0.75, -0.18, 0.1);
  const menuYs = [0.48, 0.23, -0.02, -0.27];
  menuYs.forEach((y, i) => {
    circle(0.035, i === 0 ? greenMaterial : secondaryMaterial, -1.37, y, 0.12);
    box(i === 0 ? 0.37 : 0.26, 0.035, 0.02, i === 0 ? greenMaterial : darkGreenMaterial, -1.08, y, 0.12);
  });

  // Content, graph and action are in relief instead of painted on a flat card.
  box(1.1, 0.06, 0.025, greenMaterial, 0.03, 0.51, 0.13);
  box(0.65, 0.025, 0.02, secondaryMaterial, -0.2, 0.36, 0.13);
  box(1.86, 0.77, 0.045, frameMaterial, 0.32, -0.19, 0.13);
  box(1.78, 0.69, 0.02, surfaceMaterial, 0.32, -0.19, 0.16);
  const chartLine = new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.94 });
  line([[-0.48,-0.37,0.19],[-0.15,-0.30,0.19],[0.08,-0.36,0.19],[0.36,-0.08,0.19],[0.61,-0.15,0.19],[1.10,0.02,0.19]], chartLine);
  const cursorDot = circle(0.055, greenMaterial, 0.36, -0.08, 0.2);
  box(0.76, 0.21, 0.035, greenMaterial, -0.23, -0.87, 0.14);
  box(0.44, 0.028, 0.04, surfaceMaterial, -0.23, -0.87, 0.17);
  box(0.56, 0.025, 0.02, secondaryMaterial, 0.77, -0.87, 0.14);

  // One elevated panel makes the UI unmistakably three-dimensional.
  const detail = new THREE.Group();
  detail.position.set(1.16, -0.55, 0.37);
  box(0.64, 0.6, 0.08, frameMaterial, 0, 0, 0, detail);
  box(0.58, 0.54, 0.02, surfaceMaterial, 0, 0, 0.05, detail);
  box(0.32, 0.035, 0.02, greenMaterial, -0.03, 0.14, 0.07, detail);
  box(0.34, 0.025, 0.02, secondaryMaterial, -0.02, 0, 0.07, detail);
  box(0.22, 0.025, 0.02, darkGreenMaterial, -0.08, -0.12, 0.07, detail);
  group.add(detail);
  line([[0.78,-0.55,0.12],[0.85,-0.55,0.34]], new THREE.LineBasicMaterial({color:pale, transparent:true, opacity:0.55}));
  group.rotation.set(-0.11, -0.3, 0.035);

  group.userData.update = (time) => {
    const seconds = time * 0.001;
    detail.position.y = -0.55 + Math.sin(seconds * 0.8) * 0.055;
    cursorDot.scale.setScalar(0.85 + (Math.sin(seconds * 2) + 1) * 0.15);
  };
  return group;
}
