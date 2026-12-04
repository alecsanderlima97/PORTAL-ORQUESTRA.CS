"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { deployedProjects, projectCatalogDetails, type ProjectAccent } from "@/lib/portal-data";

type Three = typeof import("three");

// Cores de destaque iguais às do catálogo do site.
const accentColors: Record<ProjectAccent, string> = {
  wood: "#d1a06a",
  teal: "#3fc6b8",
  olive: "#b4c45e",
  green: "#4fcf84",
  graphite: "#9eb0c4",
  rose: "#ec92b6",
  wine: "#d4607c",
  denim: "#6a9df0",
  slate: "#86a5c2",
};

// 5 andares × 2 salas: cada sala é um sistema.
const roomProjectIds = [
  "orquestra-frotas", "orquestracs-face-id",
  "sistema-serraria", "orquestra-hub",
  "orquestra-blend", "orquestra-moda",
  "orquestra-studio", "orquestra-auto-detail",
  "orquestra-fit", "orquestra-one",
];

const rooms = roomProjectIds.map((id, index) => {
  const project = deployedProjects.find((item) => item.id === id);
  const details = projectCatalogDetails[id];
  return {
    id,
    index,
    floor: Math.floor(index / 2),
    side: index % 2 === 0 ? -1 : 1,
    name: project?.name ?? id,
    audience: details?.audience ?? project?.category ?? "",
    description: project?.description ?? "",
    url: project?.url ?? null,
    color: accentColors[project?.accent ?? "slate"],
  };
});

const FLOORS = 5;
const H = 2.7; // altura do andar
const ROOM_X = 4.6; // centro de cada sala (± a partir do núcleo do elevador)
const shirtColors = ["#2f6fb0", "#e0a43a", "#3d9b6f", "#c4566e", "#5b6ad0", "#2a9bb0", "#8a63c7", "#d0743c"];
const skinColors = ["#f1c9a5", "#d9a47c", "#a8724f", "#7a4e33", "#e6b48d"];

/**
 * Prédio da Orquestra.cs em 3D isométrico: cada sala é um sistema, com agentes
 * trabalhando e um mensageiro levando documentos pelo elevador entre os andares.
 * O Three.js só é carregado quando a seção chega perto da tela.
 */
export function OrquestraTower() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const hoveredRef = useRef<number | null>(null);
  const selectedRef = useRef<number | null>(null);

  useEffect(() => { hoveredRef.current = hovered; }, [hovered]);
  useEffect(() => { selectedRef.current = selected; }, [selected]);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;

    const start = async () => {
      const THREE: Three = await import("three");
      if (disposed) return;
      cleanup = buildScene(THREE, host, {
        onHover: (index) => setHovered(index),
        onSelect: (index) => setSelected(index),
        getHighlight: () => hoveredRef.current ?? selectedRef.current,
        tags: tagRefs.current,
        isVisible: () => visibleRef.visible,
      });
      setReady(true);
    };

    const visibleRef = { visible: false };
    let started = false;
    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.visible = entry.isIntersecting;
      if (entry.isIntersecting && !started) {
        started = true;
        void start();
      }
    }, { rootMargin: "200px 0px" });
    observer.observe(section);

    return () => {
      disposed = true;
      observer.disconnect();
      cleanup?.();
    };
  }, []);

  const room = selected !== null ? rooms[selected] : null;

  return (
    <section ref={sectionRef} className="lp-tower" id="predio" aria-labelledby="lp-tower-title">
      <div className="lp-container lp-tower__layout">
        <header className="lp-tower__copy">
          <p className="lp-eyebrow">Por dentro da Orquestra.cs</p>
          <h2 id="lp-tower-title">Um prédio inteiro trabalhando pela sua operação.</h2>
          <p>Cada andar abriga sistemas especializados, e as informações circulam entre eles. Passe o mouse ou toque em uma sala para conhecer o sistema.</p>
        </header>

        <div className="lp-tower__viewport" data-ready={ready ? "true" : "false"}>
          <div ref={canvasHostRef} className="lp-tower__canvas" aria-hidden="true" />
          {!ready ? <div className="lp-tower__loading">Montando o prédio…</div> : null}

          {/* Placas das salas: acompanham o 3D e também funcionam pelo teclado. */}
          <div className="lp-tower__tags">
            {rooms.map((item, index) => (
              <button
                key={item.id}
                ref={(element) => { tagRefs.current[index] = element; }}
                type="button"
                className="lp-tower__tag"
                data-active={hovered === index || selected === index ? "true" : "false"}
                style={{ "--accent": item.color } as React.CSSProperties}
                onPointerEnter={() => setHovered(index)}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setHovered(index)}
                onBlur={() => setHovered(null)}
                onClick={() => setSelected(index)}
              >
                {item.name.replace("Orquestra ", "")}
              </button>
            ))}
          </div>

          {room ? (
            <aside className="lp-tower__card" style={{ "--accent": room.color } as React.CSSProperties} aria-live="polite">
              <button type="button" className="lp-tower__close" onClick={() => setSelected(null)} aria-label="Fechar"><X className="size-4" /></button>
              <span className="lp-tower__floor">{room.floor + 1}º andar</span>
              <h3>{room.name}</h3>
              <p className="lp-tower__audience">{room.audience}</p>
              <p>{room.description}</p>
              {room.url ? (
                <a className="lp-tower__cta" href={room.url} target="_blank" rel="noopener noreferrer">Conhecer o sistema <ArrowUpRight className="size-4" aria-hidden="true" /></a>
              ) : (
                <a className="lp-tower__cta" href="#orcamento">Em breve · fale com a gente <ArrowUpRight className="size-4" aria-hidden="true" /></a>
              )}
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}

type SceneOptions = {
  onHover: (index: number | null) => void;
  onSelect: (index: number) => void;
  getHighlight: () => number | null;
  tags: Array<HTMLButtonElement | null>;
  isVisible: () => boolean;
};

function buildScene(THREE: Three, host: HTMLDivElement, options: SceneOptions) {
  const mobile = window.matchMedia("(max-width: 720px)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Câmera ortográfica isométrica (visão de "maquete").
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
  const target = new THREE.Vector3(0, (FLOORS * H) / 2 - 0.6, 0);
  let viewSize = mobile ? 19 : 17.5;

  // Luz: céu suave + sol com sombras + preenchimento azul da marca.
  scene.add(new THREE.HemisphereLight("#dfeeff", "#1b2a3c", 1.25));
  const sun = new THREE.DirectionalLight("#fff4e2", 2.2);
  sun.position.set(14, 26, 18);
  sun.castShadow = !mobile;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -14;
  sun.shadow.camera.right = 14;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -6;
  sun.shadow.bias = -0.0005;
  sun.shadow.radius = 4;
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#7fd0ff", 0.55);
  fill.position.set(-16, 8, -6);
  scene.add(fill);

  const disposables: Array<{ dispose: () => void }> = [renderer];
  const mat = (color: string, extra: Partial<import("three").MeshStandardMaterialParameters> = {}) => {
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.04, ...extra });
    disposables.push(material);
    return material;
  };
  const geo = <T extends { dispose: () => void }>(geometry: T) => { disposables.push(geometry); return geometry; };
  const box = (w: number, h: number, d: number, material: import("three").Material, x = 0, y = 0, z = 0, shadow = true) => {
    const mesh = new THREE.Mesh(geo(new THREE.BoxGeometry(w, h, d)), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    return mesh;
  };

  const building = new THREE.Group();
  scene.add(building);

  // Base e "calçada".
  const ground = new THREE.Mesh(geo(new THREE.CylinderGeometry(15, 15.6, 0.5, 64)), mat("#1a2b40", { roughness: 0.95 }));
  ground.position.y = -0.45;
  ground.receiveShadow = true;
  building.add(ground);
  const plaza = new THREE.Mesh(geo(new THREE.CylinderGeometry(12.5, 12.5, 0.06, 64)), mat("#2a4260", { roughness: 0.9 }));
  plaza.position.y = -0.18;
  plaza.receiveShadow = true;
  building.add(plaza);

  const slabMat = mat("#eef2f6", { roughness: 0.6 });
  const wallMat = mat("#f7f9fb", { roughness: 0.85 });
  const coreMat = mat("#d5dee8", { roughness: 0.5 });
  const glassMat = mat("#bfe6ff", { transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2 });
  const deskMat = mat("#d7b48a", { roughness: 0.6 });
  const darkMat = mat("#2b3542", { roughness: 0.6 });
  const chairMat = mat("#3c4a5c", { roughness: 0.7 });
  const potMat = mat("#c9d2dc");
  const leafMat = mat("#3f9a62", { roughness: 0.9 });

  // Lajes, núcleo do elevador e cobertura.
  for (let floor = 0; floor < FLOORS; floor += 1) {
    building.add(box(17.2, 0.22, 7.6, slabMat, 0, floor * H - 0.11, 0));
  }
  building.add(box(17.2, 0.3, 7.6, mat("#22384f", { roughness: 0.7 }), 0, FLOORS * H - 0.05, 0));
  // Friso de luz só na borda da cobertura.
  building.add(box(17.4, 0.1, 0.1, mat("#7fd0ff", { emissive: "#3a9fd8", emissiveIntensity: 1.2 }), 0, FLOORS * H + 0.12, 3.82, false));
  for (let floor = 0; floor < FLOORS; floor += 1) {
    building.add(box(2.1, H - 0.22, 0.18, coreMat, 0, floor * H + H / 2 - 0.11, -3.7));
  }
  const shaft = box(1.9, FLOORS * H, 1.9, glassMat, 0, (FLOORS * H) / 2, -1.6, false);
  shaft.receiveShadow = false;
  building.add(shaft);
  const cab = box(1.5, 2.1, 1.5, mat("#f3f6f9", { metalness: 0.3, roughness: 0.35 }), 0, 1.05, -1.6);
  building.add(cab);
  const cabLight = box(1.2, 0.06, 1.2, mat("#ffffff", { emissive: "#bfe6ff", emissiveIntensity: 1.2 }), 0, 2.08, -1.6, false);
  building.add(cabLight);

  // Salas: paredes, cor do sistema, mobília e área clicável.
  type RoomRuntime = { strip: import("three").Mesh; screenMats: import("three").MeshStandardMaterial[]; tint: import("three").MeshStandardMaterial; pick: import("three").Mesh };
  const roomRuntime: RoomRuntime[] = [];
  const pickables: import("three").Object3D[] = [];
  const seats: Array<Array<{ x: number; z: number; seat?: boolean }>> = [];

  rooms.forEach((room) => {
    const cx = room.side * ROOM_X;
    const y = room.floor * H;
    const color = new THREE.Color(room.color);
    const tintColor = color.clone().lerp(new THREE.Color("#ffffff"), 0.72);

    // Parede do fundo com a cor do sistema e parede externa.
    const tint = mat(`#${tintColor.getHexString()}`, { roughness: 0.9, emissive: room.color, emissiveIntensity: 0 });
    building.add(box(7.4, H - 0.22, 0.16, tint, cx, y + H / 2 - 0.11, -3.72));
    building.add(box(0.1, H - 0.22, 7.4, glassMat, room.side * 8.52, y + H / 2 - 0.11, 0, false));
    // Divisória com o núcleo (abertura na frente para circular até o elevador).
    building.add(box(0.12, H - 0.22, 3.2, wallMat, room.side * 1.12, y + H / 2 - 0.11, -2.1));

    // Letreiro de luz no fundo.
    building.add(box(2.6, 0.12, 0.06, mat(room.color, { emissive: room.color, emissiveIntensity: 1.4 }), cx, y + H - 0.55, -3.6, false));
    // Faixa na borda da laje (acende ao passar o mouse).
    const stripMat = mat(room.color, { emissive: room.color, emissiveIntensity: 0.45 });
    const strip = box(7.2, 0.1, 0.1, stripMat, cx, y + 0.02, 3.78, false);
    building.add(strip);

    // Duas mesas com monitor e cadeira.
    const screenMats: import("three").MeshStandardMaterial[] = [];
    const roomSeats: Array<{ x: number; z: number; seat?: boolean }> = [];
    [-1.55, 1.55].forEach((dx) => {
      const deskX = cx + dx;
      building.add(box(1.7, 0.08, 0.85, deskMat, deskX, y + 0.76, -2.2));
      building.add(box(0.08, 0.72, 0.8, darkMat, deskX - 0.78, y + 0.38, -2.2));
      building.add(box(0.08, 0.72, 0.8, darkMat, deskX + 0.78, y + 0.38, -2.2));
      const screen = mat("#0d1a2a", { emissive: room.color, emissiveIntensity: 0.55, roughness: 0.3 });
      screenMats.push(screen);
      building.add(box(0.78, 0.46, 0.05, screen, deskX, y + 1.1, -2.5));
      building.add(box(0.5, 0.08, 0.5, chairMat, deskX, y + 0.48, -1.35));
      building.add(box(0.5, 0.55, 0.08, chairMat, deskX, y + 0.75, -1.12));
      roomSeats.push({ x: deskX, z: -1.4, seat: true });
    });
    // Planta e mesinha de café.
    const pot = new THREE.Mesh(geo(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 16)), potMat);
    pot.position.set(cx + room.side * 2.9, y + 0.21, 2.6);
    pot.castShadow = true;
    building.add(pot);
    const leaves = new THREE.Mesh(geo(new THREE.IcosahedronGeometry(0.5, 1)), leafMat);
    leaves.position.set(cx + room.side * 2.9, y + 0.85, 2.6);
    leaves.castShadow = true;
    building.add(leaves);
    building.add(box(0.9, 0.06, 0.9, deskMat, cx - room.side * 2.4, y + 0.7, 1.9));
    building.add(box(0.12, 0.68, 0.12, darkMat, cx - room.side * 2.4, y + 0.34, 1.9));
    roomSeats.push({ x: cx - room.side * 1.8, z: 1.9 }, { x: cx, z: 1.2 }, { x: cx + room.side * 2.2, z: 2.2 });
    seats.push(roomSeats);

    // Volume invisível para o ponteiro.
    const pick = new THREE.Mesh(geo(new THREE.BoxGeometry(7.4, H, 7.4)), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    pick.position.set(cx, y + H / 2, 0);
    pick.userData.index = room.index;
    building.add(pick);
    pickables.push(pick);

    roomRuntime.push({ strip, screenMats, tint, pick });
  });

  // Pilares de vidro na fachada (sem parede da frente: visão em corte).
  [-8.5, -1.12, 1.12, 8.5].forEach((x) => {
    building.add(box(0.14, FLOORS * H, 0.14, mat("#dfe8f1", { metalness: 0.5, roughness: 0.3 }), x, (FLOORS * H) / 2, 3.72));
  });

  // Agentes.
  const agentBody = geo(new THREE.CapsuleGeometry(0.19, 0.42, 6, 12));
  const agentHead = geo(new THREE.SphereGeometry(0.16, 16, 12));
  const docGeo = geo(new THREE.BoxGeometry(0.22, 0.03, 0.3));
  const docMat = mat("#ffffff", { emissive: "#bfe6ff", emissiveIntensity: 0.6 });

  type Agent = {
    group: import("three").Group;
    room: number;
    x: number; z: number; y: number;
    tx: number; tz: number;
    wait: number;
    seated: boolean;
    phase: number;
  };
  const agents: Agent[] = [];
  const makeAgentGroup = (index: number) => {
    const group = new THREE.Group();
    const body = new THREE.Mesh(agentBody, mat(shirtColors[index % shirtColors.length], { roughness: 0.65 }));
    body.position.y = 0.42;
    body.castShadow = true;
    const head = new THREE.Mesh(agentHead, mat(skinColors[index % skinColors.length], { roughness: 0.7 }));
    head.position.y = 0.98;
    head.castShadow = true;
    group.add(body, head);
    group.scale.setScalar(1.25);
    building.add(group);
    return group;
  };
  const perRoom = mobile ? 1 : 2;
  rooms.forEach((room, roomIndex) => {
    for (let k = 0; k < perRoom; k += 1) {
      const spot = seats[roomIndex][k];
      const group = makeAgentGroup(roomIndex * 2 + k);
      const agent: Agent = { group, room: roomIndex, x: spot.x, z: spot.z, y: room.floor * H, tx: spot.x, tz: spot.z, wait: 1 + Math.random() * 4, seated: Boolean(spot.seat), phase: Math.random() * 10 };
      agents.push(agent);
    }
  });

  // Mensageiro: leva um documento de uma sala para outra usando o elevador.
  const courierGroup = makeAgentGroup(5);
  const courierDoc = new THREE.Mesh(docGeo, docMat);
  courierDoc.position.set(0.22, 0.72, 0.12);
  courierGroup.add(courierDoc);
  type Leg = { kind: "walk"; x: number; z: number } | { kind: "ride"; floor: number } | { kind: "pause"; time: number };
  const courier = { x: -ROOM_X, z: 1.5, floor: 0, legs: [] as Leg[], cabFloor: 0, rideFrom: 0, rideT: 0 };
  const planCourier = () => {
    const from = rooms.find((item) => item.floor === courier.floor && Math.sign(courier.x) === item.side) ?? rooms[0];
    let to = rooms[Math.floor(Math.random() * rooms.length)];
    if (to.index === from.index) to = rooms[(to.index + 3) % rooms.length];
    courier.legs = [
      { kind: "walk", x: from.side * 1.7, z: 0.8 },
      { kind: "walk", x: 0, z: 0.8 },
      { kind: "walk", x: 0, z: -1.6 },
      { kind: "ride", floor: to.floor },
      { kind: "walk", x: 0, z: 0.8 },
      { kind: "walk", x: to.side * 1.7, z: 0.8 },
      { kind: "walk", x: to.side * ROOM_X, z: 1.4 },
      { kind: "pause", time: 2.2 },
    ];
  };
  planCourier();

  // Ponteiro: realce e seleção da sala.
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoverIndex: number | null = null;
  let pointerX = 0;
  const pickRoom = (event: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables, false)[0];
    return hit ? (hit.object.userData.index as number) : null;
  };
  const onMove = (event: PointerEvent) => {
    pointerX = (event.clientX / window.innerWidth) * 2 - 1;
    const index = pickRoom(event);
    if (index !== hoverIndex) {
      hoverIndex = index;
      options.onHover(index);
      renderer.domElement.style.cursor = index === null ? "default" : "pointer";
    }
  };
  const onLeave = () => { hoverIndex = null; options.onHover(null); pointerX = 0; };
  const onClick = (event: PointerEvent) => {
    const index = pickRoom(event);
    if (index !== null) options.onSelect(index);
  };
  renderer.domElement.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("pointerleave", onLeave);
  renderer.domElement.addEventListener("click", onClick as EventListener);

  // Tamanho.
  const resize = () => {
    const width = host.clientWidth;
    const height = host.clientHeight;
    renderer.setSize(width, height, false);
    const aspect = width / Math.max(1, height);
    // Cabe a altura (~16) e a largura (~20) do prédio em qualquer proporção.
    viewSize = Math.max(16.5, 21 / aspect);
    camera.left = (-viewSize * aspect) / 2;
    camera.right = (viewSize * aspect) / 2;
    camera.top = viewSize / 2;
    camera.bottom = -viewSize / 2;
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);

  // Animação.
  const clock = new THREE.Clock();
  const projected = new THREE.Vector3();
  let angle = 0.5;
  let frame = 0;
  const walkSpeed = 1.1;

  const stepTowards = (agent: { x: number; z: number }, tx: number, tz: number, dt: number) => {
    const dx = tx - agent.x;
    const dz = tz - agent.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.03) return { arrived: true, heading: null as number | null };
    const step = Math.min(dist, walkSpeed * dt);
    agent.x += (dx / dist) * step;
    agent.z += (dz / dist) * step;
    return { arrived: false, heading: Math.atan2(dx, dz) };
  };

  const tick = () => {
    frame = window.requestAnimationFrame(tick);
    if (!options.isVisible() || document.hidden) { clock.getDelta(); return; }
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    // Câmera: leve balanço e acompanha o mouse.
    const desired = 0.5 + (reducedMotion ? 0 : Math.sin(time * 0.15) * 0.07) + pointerX * 0.14;
    angle += (desired - angle) * 0.04;
    camera.position.set(target.x + Math.sin(angle) * 40, target.y + 11, target.z + Math.cos(angle) * 40);
    camera.lookAt(target);

    // Realce da sala.
    const highlight = options.getHighlight();
    roomRuntime.forEach((runtime, index) => {
      const on = highlight === index;
      const stripMat = runtime.strip.material as import("three").MeshStandardMaterial;
      stripMat.emissiveIntensity += ((on ? 2.4 : 0.45) - stripMat.emissiveIntensity) * 0.15;
      runtime.tint.emissiveIntensity += ((on ? 0.35 : 0) - runtime.tint.emissiveIntensity) * 0.15;
      runtime.screenMats.forEach((screen, k) => {
        screen.emissiveIntensity = (on ? 1.1 : 0.55) + Math.sin(time * 3 + k + index) * 0.08;
      });
    });

    if (!reducedMotion) {
      // Agentes: caminham entre pontos da sala e às vezes sentam.
      agents.forEach((agent) => {
        if (agent.wait > 0) {
          agent.wait -= dt;
          if (agent.wait <= 0) {
            const options = seats[agent.room];
            const next = options[Math.floor(Math.random() * options.length)];
            agent.tx = next.x + (Math.random() - 0.5) * 0.3;
            agent.tz = next.z + (Math.random() - 0.5) * 0.3;
            agent.seated = false;
          }
        } else {
          const result = stepTowards(agent, agent.tx, agent.tz, dt);
          if (result.heading !== null) agent.group.rotation.y = result.heading;
          if (result.arrived) {
            agent.wait = 2 + Math.random() * 5;
            agent.seated = seats[agent.room].some((spot) => spot.seat && Math.hypot(spot.x - agent.x, spot.z - agent.z) < 0.4);
            if (agent.seated) agent.group.rotation.y = Math.PI;
          }
        }
        const walking = agent.wait <= 0;
        const bob = walking ? Math.abs(Math.sin((time + agent.phase) * 9)) * 0.06 : 0;
        agent.group.position.set(agent.x, agent.y + bob - (agent.seated ? 0.18 : 0), agent.z);
      });

      // Mensageiro e elevador.
      const leg = courier.legs[0];
      if (!leg) planCourier();
      else if (leg.kind === "walk") {
        const result = stepTowards(courier, leg.x, leg.z, dt * 1.15);
        if (result.heading !== null) courierGroup.rotation.y = result.heading;
        if (result.arrived) courier.legs.shift();
      } else if (leg.kind === "pause") {
        leg.time -= dt;
        if (leg.time <= 0) courier.legs.shift();
      } else {
        if (courier.rideT === 0) courier.rideFrom = courier.floor;
        courier.rideT = Math.min(1, courier.rideT + dt / (0.7 + Math.abs(leg.floor - courier.rideFrom) * 0.45));
        const eased = courier.rideT < 0.5 ? 2 * courier.rideT * courier.rideT : 1 - Math.pow(-2 * courier.rideT + 2, 2) / 2;
        courier.cabFloor = courier.rideFrom + (leg.floor - courier.rideFrom) * eased;
        if (courier.rideT >= 1) {
          courier.floor = leg.floor;
          courier.cabFloor = leg.floor;
          courier.rideT = 0;
          courier.legs.shift();
        }
      }
      const riding = courier.legs[0]?.kind === "ride" && courier.rideT > 0;
      const courierY = riding ? courier.cabFloor * H : courier.floor * H;
      const walkingCourier = courier.legs[0]?.kind === "walk";
      courierGroup.position.set(courier.x, courierY + (walkingCourier ? Math.abs(Math.sin(time * 10)) * 0.06 : 0), courier.z);
      cab.position.y = courier.cabFloor * H + 1.05;
      cabLight.position.y = courier.cabFloor * H + 2.08;
      courierDoc.visible = courier.legs[0]?.kind !== "pause";
    }

    renderer.render(scene, camera);

    // Placas HTML acompanham as salas.
    const rect = host.getBoundingClientRect();
    rooms.forEach((room, index) => {
      const tag = options.tags[index];
      if (!tag) return;
      projected.set(room.side * ROOM_X, room.floor * H + H - 0.35, 3.8).project(camera);
      const x = (projected.x * 0.5 + 0.5) * rect.width;
      const y = (-projected.y * 0.5 + 0.5) * rect.height;
      tag.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
  };
  tick();

  return () => {
    window.cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    renderer.domElement.removeEventListener("pointermove", onMove);
    renderer.domElement.removeEventListener("pointerleave", onLeave);
    renderer.domElement.removeEventListener("click", onClick as EventListener);
    disposables.forEach((item) => item.dispose());
    renderer.domElement.remove();
  };
}
