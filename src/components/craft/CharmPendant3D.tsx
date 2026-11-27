'use client';

import { useEffect, useRef, useState } from 'react';
import {
    CHARM_CATALOG,
    type CharmId,
    createJewelryEnvironment,
    finishPendantMaterial,
    loadCharmBuffer,
    softenEnamelRelief,
} from './jewelry-studio';
import { useReadingTheme } from './ReadingThemeProvider';

interface CharmPendant3DProps {
    charmId: CharmId;
    anchorRatio?: number;
    ribbonDrop?: number;
    scaleMultiplier?: number;
    className?: string;
}

/**
 * Full-width, unclipped WebGL bookmark ribbon emerging flush from the Header bottom border.
 * Features:
 * - Real gravity drop-in entrance along the crimson silk ribbon when opening a new chapter
 * - Pull-chain bedside lamp switch: pull straight down past threshold to toggle Day/Night study mode
 * - Double-click for a crisp 360° brass spin
 * - Physical resonance when plucking the horizontal PluckableRedThread below
 * - Adaptive mobile sizing with zero clipping and full pointer passthrough on empty space
 */
export function CharmPendant3D({
    charmId,
    anchorRatio = 0.86,
    ribbonDrop = 1.48,
    scaleMultiplier = 0.94,
    className = '',
}: CharmPendant3DProps) {
    const hostRef = useRef<HTMLDivElement | null>(null);
    const [ready, setReady] = useState(false);
    const [pullState, setPullState] = useState<'idle' | 'pulling' | 'armed'>('idle');
    const { theme } = useReadingTheme();
    const meta = CHARM_CATALOG[charmId];

    useEffect(() => {
        const host = hostRef.current;
        if (!host) return;

        let disposed = false;
        let rafId = 0;
        let renderer: import('three').WebGLRenderer | null = null;
        let cleanupListeners = () => {};
        let observer: IntersectionObserver | null = null;
        let resizeObserver: ResizeObserver | null = null;
        const disposables: Array<() => void> = [];

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        async function mount() {
            try {
                const [THREE, { GLTFLoader }, { MeshoptDecoder }, buffer] = await Promise.all([
                    import('three'),
                    import('three/examples/jsm/loaders/GLTFLoader.js'),
                    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
                    loadCharmBuffer(charmId),
                ]);

                if (disposed || !host) return;

                renderer = new THREE.WebGLRenderer({
                    alpha: true,
                    antialias: true,
                    powerPreference: 'high-performance',
                });
                renderer.setClearColor(0xf7f2e8, 0);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
                renderer.outputColorSpace = THREE.SRGBColorSpace;
                renderer.toneMapping = THREE.ACESFilmicToneMapping;
                renderer.toneMappingExposure = 1.06;
                renderer.shadowMap.enabled = true;
                renderer.shadowMap.type = THREE.PCFSoftShadowMap;

                const canvas = renderer.domElement;
                canvas.style.width = '100%';
                canvas.style.height = '100%';
                canvas.style.display = 'block';
                canvas.style.pointerEvents = 'none';
                canvas.setAttribute('aria-hidden', 'true');
                host.appendChild(canvas);

                const scene = new THREE.Scene();
                const frustumH = 6.2;
                const camera = new THREE.OrthographicCamera(-5, 5, frustumH / 2, -frustumH / 2, 0.1, 40);
                camera.position.set(0, 0, 18);
                camera.lookAt(0, 0, 0);

                const envTarget = createJewelryEnvironment(THREE, renderer);
                scene.environment = envTarget.texture;
                scene.environmentIntensity = 0.72;
                disposables.push(() => envTarget.dispose());

                const hemi = new THREE.HemisphereLight(0xfff8e8, 0xa58e6f, 0.34);
                scene.add(hemi);
                const key = new THREE.DirectionalLight(0xffefd7, 1.38);
                key.position.set(-4.5, 8.5, 8.0);
                key.castShadow = true;
                key.shadow.mapSize.set(512, 512);
                key.shadow.camera.left = -12;
                key.shadow.camera.right = 12;
                key.shadow.camera.top = 5;
                key.shadow.camera.bottom = -5;
                key.shadow.bias = -0.00025;
                key.shadow.radius = 6;
                scene.add(key);

                const rim = new THREE.DirectionalLight(0xfff5e0, 0.56);
                rim.position.set(6, 2.5, 5.5);
                scene.add(rim);

                const fill = new THREE.DirectionalLight(0xe8effc, 0.24);
                fill.position.set(4, -2, 6);
                scene.add(fill);

                const shadowPlaneGeo = new THREE.PlaneGeometry(40, 20);
                const shadowPlaneMat = new THREE.ShadowMaterial({
                    color: 0x6f583e,
                    opacity: 0.18,
                    depthWrite: false,
                });
                const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
                shadowPlane.position.z = -0.75;
                shadowPlane.receiveShadow = true;
                scene.add(shadowPlane);
                disposables.push(() => {
                    shadowPlaneGeo.dispose();
                    shadowPlaneMat.dispose();
                });

                const applyLightingForTheme = (nextTheme: string) => {
                    if (nextTheme === 'night') {
                        key.color.setHex(0xffd99c);
                        key.intensity = 1.6;
                        hemi.intensity = 0.28;
                        shadowPlaneMat.color.setHex(0x090604);
                        shadowPlaneMat.opacity = 0.42;
                    } else {
                        key.color.setHex(0xffefd7);
                        key.intensity = 1.38;
                        hemi.intensity = 0.34;
                        shadowPlaneMat.color.setHex(0x6f583e);
                        shadowPlaneMat.opacity = 0.18;
                    }
                };
                applyLightingForTheme(
                    document.documentElement.getAttribute('data-reading-theme') || 'day',
                );

                let frustumW = frustumH * ((host.clientWidth || 960) / (host.clientHeight || 340));
                let isCompact = (host.clientWidth || 960) < 640;
                let effectiveDrop = isCompact ? Math.max(0.95, ribbonDrop * 0.72) : ribbonDrop;
                let anchorX = -frustumW / 2 + frustumW * anchorRatio;
                const topY = frustumH / 2 + 0.06;

                // Deforming vertical crimson silk ribbon
                const ribbonSegments = 26;
                const ribbonWidth = 0.135;
                const ribbonGeo = new THREE.PlaneGeometry(ribbonWidth, ribbonDrop, 1, ribbonSegments);
                const ribbonMat = new THREE.MeshPhysicalMaterial({
                    color: 0x9b1f1b,
                    roughness: 0.66,
                    metalness: 0,
                    sheen: 0.36,
                    sheenColor: new THREE.Color(0xd24b3d),
                    side: THREE.DoubleSide,
                });
                const ribbonMesh = new THREE.Mesh(ribbonGeo, ribbonMat);
                ribbonMesh.castShadow = true;
                ribbonMesh.receiveShadow = true;
                scene.add(ribbonMesh);
                disposables.push(() => {
                    ribbonGeo.dispose();
                    ribbonMat.dispose();
                });

                const brassMat = new THREE.MeshPhysicalMaterial({
                    color: new THREE.Color(0.86, 0.49, 0.105),
                    metalness: 1,
                    roughness: 0.2,
                    envMapIntensity: 1.22,
                    clearcoat: 0.08,
                });
                disposables.push(() => brassMat.dispose());

                const tipGroup = new THREE.Group();
                scene.add(tipGroup);

                const ferruleGeo = new THREE.CylinderGeometry(0.068, 0.074, 0.12, 16);
                const ferrule = new THREE.Mesh(ferruleGeo, brassMat);
                ferrule.scale.set(1.15, 1, 0.55);
                ferrule.position.set(0, 0.03, 0);
                ferrule.castShadow = true;
                tipGroup.add(ferrule);
                disposables.push(() => ferruleGeo.dispose());

                const ringGeo = new THREE.TorusGeometry(0.072, 0.017, 10, 24);
                disposables.push(() => ringGeo.dispose());
                for (let i = 0; i < 3; i++) {
                    const link = new THREE.Mesh(ringGeo, brassMat);
                    link.scale.set(0.76, 1.12, 1);
                    link.position.set(0, -0.09 - i * 0.135, 0);
                    link.rotation.y = i % 2 === 0 ? 0 : Math.PI / 2;
                    link.castShadow = true;
                    tipGroup.add(link);
                }

                const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
                const gltf = await loader.parseAsync(buffer, '/');
                if (disposed) return;

                const modelRoot = gltf.scene;
                modelRoot.updateMatrixWorld(true);

                const replacements = new Map<import('three').Material, import('three').Material>();
                modelRoot.traverse((obj) => {
                    if (!(obj as import('three').Mesh).isMesh) return;
                    const mesh = obj as import('three').Mesh;
                    const origMat = mesh.material as import('three').Material;
                    if (!replacements.has(origMat)) {
                        replacements.set(origMat, finishPendantMaterial(THREE, origMat));
                    }
                    const nextMat = replacements.get(origMat)!;
                    mesh.material = nextMat;
                    softenEnamelRelief(mesh.geometry, nextMat);
                    mesh.castShadow = true;
                    mesh.receiveShadow = true;
                    disposables.push(() => mesh.geometry.dispose());
                });
                replacements.forEach((next, orig) => {
                    orig.dispose();
                    disposables.push(() => next.dispose());
                });

                const bounds = new THREE.Box3().setFromObject(modelRoot);
                const sourceHeight = Math.max(0.001, bounds.max.y - bounds.min.y);
                let pivot = new THREE.Vector3(...meta.pivot);
                modelRoot.traverse((obj) => {
                    if (
                        (obj as import('three').Mesh).isMesh &&
                        /(soldered|welded).*(eye|bail)/i.test(obj.name)
                    ) {
                        const eyeBox = new THREE.Box3().setFromObject(obj);
                        pivot = eyeBox.getCenter(new THREE.Vector3());
                    }
                });

                const charmHolder = new THREE.Group();
                const baseScale = (meta.height * scaleMultiplier) / sourceHeight;
                modelRoot.position.set(-pivot.x, -pivot.y, -pivot.z);
                charmHolder.add(modelRoot);
                charmHolder.scale.setScalar(baseScale);
                charmHolder.position.set(0, -0.45, 0);
                charmHolder.rotation.set(meta.restPitch, meta.restYaw, 0);
                tipGroup.add(charmHolder);

                const hitGeo = new THREE.SphereGeometry(1.22, 12, 12);
                const hitMat = new THREE.MeshBasicMaterial({ visible: false });
                const hitMesh = new THREE.Mesh(hitGeo, hitMat);
                hitMesh.position.set(0, -1.25, 0);
                tipGroup.add(hitMesh);
                disposables.push(() => {
                    hitGeo.dispose();
                    hitMat.dispose();
                });

                // Physics state:
                // 1) Wall-clock gravity drop-in entrance (already 78% in-frame on Frame 0,
                //    settles to 100% within 460ms of wall-clock time even if rAF is throttled)
                const mountTime = performance.now();
                let currentDrop = reducedMotion ? effectiveDrop : effectiveDrop * 0.78;
                // 2) Pendulum swing & pull-chain stretch
                let swing = reducedMotion ? 0 : 0.14;
                let swingVel = reducedMotion ? 0 : -0.35;
                let pullX = 0;
                let pullY = 0;
                let pullVelX = 0;
                let pullVelY = 0;
                // 3) Torsional yaw (unclamped so double-click 360° spin completes smoothly!)
                let yaw = meta.restYaw + (reducedMotion ? 0 : 0.35);
                let yawVel = 0;
                let pitch = meta.restPitch;
                let pitchVel = 0;
                // 4) Dynamic key-light coordinates smoothly steered by pointer
                let targetLightX = 0;
                let targetLightY = 0;
                let lightMouseX = 0;
                let lightMouseY = 0;

                const LAMP_PULL_THRESHOLD = -0.68;
                let isDragging = false;
                let isHovering = false;
                let isVisible = true;
                let armedForLamp = false;
                let dragTargetX = 0;
                let dragTargetY = 0;
                let dragTargetYaw = meta.restYaw;
                let lastPointerX = 0;
                let lastPointerY = 0;
                let lastTapTime = 0;
                let lastTime = performance.now();
                let lastScrollY = window.scrollY;
                let running = false;

                const raycaster = new THREE.Raycaster();
                const ndc = new THREE.Vector2();

                const updateLayout = () => {
                    if (!host || !renderer) return;
                    const w = Math.max(320, host.clientWidth);
                    const h = Math.max(240, host.clientHeight);
                    isCompact = w < 640;
                    effectiveDrop = isCompact ? Math.max(0.92, ribbonDrop * 0.68) : ribbonDrop;
                    const responsiveScale = isCompact ? baseScale * 0.72 : baseScale;
                    charmHolder.scale.setScalar(responsiveScale);

                    renderer.setSize(w, h, false);
                    frustumW = frustumH * (w / h);
                    camera.left = -frustumW / 2;
                    camera.right = frustumW / 2;
                    camera.top = frustumH / 2;
                    camera.bottom = -frustumH / 2;
                    camera.updateProjectionMatrix();
                    const responsiveRatio = isCompact ? 0.84 : anchorRatio;
                    anchorX = -frustumW / 2 + frustumW * responsiveRatio;
                };

                const updateRibbonGeometry = (tipX: number, tipY: number) => {
                    const pos = ribbonGeo.attributes.position as import('three').BufferAttribute;
                    const dx = tipX - anchorX;
                    const dy = tipY - topY;
                    for (let i = 0; i <= ribbonSegments; i++) {
                        const t = i / ribbonSegments;
                        const curve = t * t * (1.35 - 0.35 * t);
                        const cx = anchorX + dx * curve;
                        const cy = topY + dy * t;
                        const cz = 0.04 * Math.sin(t * Math.PI);

                        const tangentX = dx * (2.7 * t - 1.05 * t * t);
                        const tangentY = dy;
                        const len = Math.hypot(tangentX, tangentY) || 1;
                        const nx = (-tangentY / len) * (ribbonWidth / 2);
                        const ny = (tangentX / len) * (ribbonWidth / 2);

                        pos.setXYZ(i * 2, cx - nx, cy - ny, cz);
                        pos.setXYZ(i * 2 + 1, cx + nx, cy + ny, cz);
                    }
                    pos.needsUpdate = true;
                    ribbonGeo.computeVertexNormals();
                };

                const renderOnce = () => {
                    if (!renderer || disposed) return;
                    key.position.set(
                        -4.5 + lightMouseX * 6.5,
                        8.5 - lightMouseY * 3.5,
                        8.0,
                    );
                    const tipX = anchorX + Math.sin(swing) * currentDrop + pullX;
                    const tipY = topY - Math.cos(swing) * currentDrop + pullY;
                    updateRibbonGeometry(tipX, tipY);

                    tipGroup.position.set(tipX, tipY, isDragging ? 0.28 : 0.04);
                    tipGroup.rotation.z = swing * 0.9 + pullX * 0.2;
                    charmHolder.rotation.y = yaw;
                    charmHolder.rotation.x = pitch;
                    renderer.render(scene, camera);
                };

                const wake = () => {
                    if (disposed || running || !isVisible) return;
                    running = true;
                    lastTime = performance.now();
                    rafId = requestAnimationFrame(tick);
                };

                const tick = (now: number) => {
                    if (disposed || !isVisible) {
                        running = false;
                        return;
                    }
                    const dt = Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000));
                    lastTime = now;

                    // Wall-clock damped drop-in curve (immune to background tab rAF throttling)
                    const dropElapsed = Math.min(1, Math.max(0, (now - mountTime) / 460));
                    const dropEase = 1 - Math.pow(1 - dropElapsed, 3);
                    currentDrop = reducedMotion
                        ? effectiveDrop
                        : effectiveDrop * (0.78 + 0.22 * dropEase);

                    if (isDragging) {
                        const desiredSwing = THREE.MathUtils.clamp(dragTargetX * 0.4, -0.82, 0.82);
                        swingVel += ((desiredSwing - swing) * 90 - swingVel * 13) * dt;
                        pullVelX += ((dragTargetX * 0.55 - pullX) * 95 - pullVelX * 14) * dt;
                        // Lamp pull-chain resistance when pulling straight down
                        const clampedPullY = THREE.MathUtils.clamp(dragTargetY * 0.65, -1.15, 0.65);
                        pullVelY += ((clampedPullY - pullY) * 85 - pullVelY * 14) * dt;
                        yawVel += ((dragTargetYaw - yaw) * 72 - yawVel * 11) * dt;
                        pitchVel += ((meta.restPitch - 0.1 - pitch) * 65 - pitchVel * 12) * dt;

                        const nextArmed = pullY <= LAMP_PULL_THRESHOLD;
                        if (nextArmed !== armedForLamp) {
                            armedForLamp = nextArmed;
                            setPullState(nextArmed ? 'armed' : pullY < -0.28 ? 'pulling' : 'idle');
                        } else if (!nextArmed && pullY < -0.28) {
                            setPullState('pulling');
                        } else if (pullY >= -0.24) {
                            setPullState('idle');
                        }
                    } else {
                        swingVel += (-Math.sin(swing) * 24 - swingVel * 2.45) * dt;
                        pullVelX += (-pullX * 75 - pullVelX * 9.5) * dt;
                        pullVelY += (-pullY * 110 - pullVelY * 11.0) * dt;
                        // Wrap yaw smoothly back to nearest equivalent restYaw (enables clean 360° spins!)
                        const TWO_PI = Math.PI * 2;
                        const deltaYaw =
                            ((((meta.restYaw - yaw) % TWO_PI) + Math.PI * 3) % TWO_PI) - Math.PI;
                        yawVel += (deltaYaw * 16 - yawVel * 2.2) * dt;
                        pitchVel += ((meta.restPitch - pitch) * 22 - pitchVel * 3.1) * dt;
                    }

                    swing = THREE.MathUtils.clamp(swing + swingVel * dt, -1.05, 1.05);
                    pullX = THREE.MathUtils.clamp(pullX + pullVelX * dt, -2.8, 2.2);
                    pullY = THREE.MathUtils.clamp(pullY + pullVelY * dt, -1.35, 0.85);
                    yaw += yawVel * dt;
                    pitch = THREE.MathUtils.clamp(pitch + pitchVel * dt, -0.45, 0.78);
                    lightMouseX += (targetLightX - lightMouseX) * 0.14;
                    lightMouseY += (targetLightY - lightMouseY) * 0.14;

                    renderOnce();

                    const TWO_PI = Math.PI * 2;
                    const yawDist = Math.abs(
                        ((((meta.restYaw - yaw) % TWO_PI) + Math.PI * 3) % TWO_PI) - Math.PI,
                    );
                    const lightDist =
                        Math.abs(targetLightX - lightMouseX) + Math.abs(targetLightY - lightMouseY);
                    const energy =
                        Math.abs(effectiveDrop - currentDrop) +
                        Math.abs(swing) +
                        Math.abs(swingVel) +
                        Math.abs(pullX) +
                        Math.abs(pullY) +
                        Math.abs(pullVelX) +
                        Math.abs(pullVelY) +
                        yawDist +
                        Math.abs(yawVel) +
                        Math.abs(pitch - meta.restPitch) +
                        Math.abs(pitchVel) +
                        lightDist;

                    if (isDragging || (!reducedMotion && energy > 0.003)) {
                        rafId = requestAnimationFrame(tick);
                    } else {
                        currentDrop = effectiveDrop;
                        swing = 0;
                        swingVel = 0;
                        pullX = 0;
                        pullY = 0;
                        pullVelX = 0;
                        pullVelY = 0;
                        yaw = meta.restYaw;
                        yawVel = 0;
                        pitch = meta.restPitch;
                        pitchVel = 0;
                        lightMouseX = targetLightX;
                        lightMouseY = targetLightY;
                        renderOnce();
                        running = false;
                    }
                };

                const hitTest = (clientX: number, clientY: number) => {
                    const rect = canvas.getBoundingClientRect();
                    if (
                        clientX < rect.left ||
                        clientX > rect.right ||
                        clientY < rect.top ||
                        clientY > rect.bottom
                    ) {
                        return null;
                    }
                    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
                    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
                    raycaster.setFromCamera(ndc, camera);
                    const hits = raycaster.intersectObject(hitMesh, false);
                    return hits.length > 0 ? { rect } : null;
                };

                const worldFromClient = (clientX: number, clientY: number) => {
                    const rect = canvas.getBoundingClientRect();
                    const x = ((clientX - rect.left) / rect.width - 0.5) * frustumW;
                    const y = (0.5 - (clientY - rect.top) / rect.height) * frustumH;
                    return { x, y };
                };

                const onPointerDown = (e: PointerEvent) => {
                    if (reducedMotion || (e.pointerType === 'mouse' && e.button !== 0)) return;
                    if (!hitTest(e.clientX, e.clientY)) return;

                    // Double-click / double-tap triggers a crisp 360° brass spin
                    const now = performance.now();
                    if (now - lastTapTime < 320) {
                        lastTapTime = 0;
                        yawVel = 14.5;
                        swingVel += 0.55;
                        window.dispatchEvent(new CustomEvent('nas:brass-chime'));
                        wake();
                        return;
                    }
                    lastTapTime = now;

                    e.preventDefault();
                    isDragging = true;
                    armedForLamp = false;
                    lastPointerX = e.clientX;
                    lastPointerY = e.clientY;
                    const world = worldFromClient(e.clientX, e.clientY);
                    dragTargetX = world.x - anchorX;
                    dragTargetY = world.y - (topY - effectiveDrop - 1.0);
                    dragTargetYaw = yaw;
                    document.body.style.cursor = 'grabbing';
                    wake();
                };

                const onPointerMove = (e: PointerEvent) => {
                    if (reducedMotion) return;
                    const dx = e.clientX - lastPointerX;
                    const dy = e.clientY - lastPointerY;
                    lastPointerX = e.clientX;
                    lastPointerY = e.clientY;

                    if (e.pointerType !== 'touch' && window.innerWidth > 0 && window.innerHeight > 0) {
                        targetLightX = THREE.MathUtils.clamp(
                            (e.clientX / window.innerWidth) * 2 - 1,
                            -1,
                            1,
                        );
                        targetLightY = THREE.MathUtils.clamp(
                            (e.clientY / window.innerHeight) * 2 - 1,
                            -1,
                            1,
                        );
                        if (
                            isVisible &&
                            !running &&
                            (Math.abs(targetLightX - lightMouseX) > 0.02 ||
                                Math.abs(targetLightY - lightMouseY) > 0.02)
                        ) {
                            wake();
                        }
                    }

                    if (isDragging) {
                        const world = worldFromClient(e.clientX, e.clientY);
                        dragTargetX = THREE.MathUtils.clamp(world.x - anchorX, -3.2, 2.2);
                        dragTargetY = THREE.MathUtils.clamp(
                            world.y - (topY - effectiveDrop - 1.0),
                            -1.9,
                            0.85,
                        );
                        dragTargetYaw += dx * 0.015;
                        pitchVel += THREE.MathUtils.clamp(dy * 0.025, -1.0, 1.0);
                        wake();
                        return;
                    }

                    if (e.pointerType === 'touch') return;
                    const hit = hitTest(e.clientX, e.clientY);
                    if (hit) {
                        if (!isHovering) {
                            isHovering = true;
                            document.body.style.cursor = 'grab';
                        }
                        if (Math.abs(dx) > 1.2) {
                            swingVel = THREE.MathUtils.clamp(swingVel + dx * 0.032, -2.5, 2.5);
                            yawVel = THREE.MathUtils.clamp(yawVel + dx * 0.038, -3.2, 3.2);
                            wake();
                        }
                    } else if (isHovering) {
                        isHovering = false;
                        document.body.style.cursor = '';
                    }
                };

                const onPointerUp = () => {
                    if (!isDragging) return;
                    const shouldToggleLamp = armedForLamp || pullY <= LAMP_PULL_THRESHOLD;
                    isDragging = false;
                    armedForLamp = false;
                    setPullState('idle');
                    document.body.style.cursor = isHovering ? 'grab' : '';
                    if (shouldToggleLamp) {
                        pullVelY = 4.6;
                        yawVel += 4.2;
                        window.dispatchEvent(new CustomEvent('nas:pull-lamp-toggle'));
                    }
                    wake();
                };

                const onScroll = () => {
                    if (reducedMotion || !isVisible) return;
                    const delta = window.scrollY - lastScrollY;
                    lastScrollY = window.scrollY;
                    if (Math.abs(delta) > 2) {
                        swingVel = THREE.MathUtils.clamp(swingVel - delta * 0.0068, -1.7, 1.7);
                        yawVel = THREE.MathUtils.clamp(yawVel + delta * 0.005, -1.4, 1.4);
                        wake();
                    }
                };

                const onThreadPluck = (event: Event) => {
                    if (reducedMotion || !isVisible) return;
                    const impulse = (event as CustomEvent<{ impulse?: number }>).detail?.impulse ?? 0.6;
                    swingVel = THREE.MathUtils.clamp(swingVel + impulse * 1.45, -2.6, 2.6);
                    yawVel = THREE.MathUtils.clamp(yawVel + impulse * 2.1, -3.2, 3.2);
                    pullVelY = -Math.abs(impulse) * 0.9;
                    wake();
                };

                const onThemeChange = (event: Event) => {
                    const nextTheme =
                        (event as CustomEvent<{ theme?: string }>).detail?.theme || 'day';
                    applyLightingForTheme(nextTheme);
                    renderOnce();
                };

                window.addEventListener('pointerdown', onPointerDown);
                window.addEventListener('pointermove', onPointerMove);
                window.addEventListener('pointerup', onPointerUp);
                window.addEventListener('pointercancel', onPointerUp);
                window.addEventListener('scroll', onScroll, { passive: true });
                window.addEventListener('nas:thread-pluck', onThreadPluck);
                window.addEventListener('nas:theme-change', onThemeChange);

                cleanupListeners = () => {
                    window.removeEventListener('pointerdown', onPointerDown);
                    window.removeEventListener('pointermove', onPointerMove);
                    window.removeEventListener('pointerup', onPointerUp);
                    window.removeEventListener('pointercancel', onPointerUp);
                    window.removeEventListener('scroll', onScroll);
                    window.removeEventListener('nas:thread-pluck', onThreadPluck);
                    window.removeEventListener('nas:theme-change', onThemeChange);
                    document.body.style.cursor = '';
                };

                resizeObserver = new ResizeObserver(() => {
                    updateLayout();
                    renderOnce();
                });
                resizeObserver.observe(host);

                observer = new IntersectionObserver(
                    (entries) => {
                        isVisible = entries[0]?.isIntersecting ?? true;
                        if (isVisible) wake();
                        else {
                            cancelAnimationFrame(rafId);
                            running = false;
                        }
                    },
                    { threshold: 0.01 },
                );
                observer.observe(host);

                updateLayout();
                renderOnce();
                setReady(true);
                if (!reducedMotion) wake();
            } catch {
                // Silent graceful degradation if WebGL unavailable
            }
        }

        void mount();

        return () => {
            disposed = true;
            cancelAnimationFrame(rafId);
            cleanupListeners();
            observer?.disconnect();
            resizeObserver?.disconnect();
            disposables.forEach((fn) => fn());
            if (renderer) {
                renderer.dispose();
                renderer.domElement.remove();
            }
        };
    }, [anchorRatio, charmId, meta.height, meta.pivot, meta.restPitch, meta.restYaw, ribbonDrop, scaleMultiplier]);

    return (
        <div
            ref={hostRef}
            aria-label={`${meta.label} 红绳书签三维挂件，轻拨晃动，下拉切换夜灯书房，双击旋转`}
            className={`pointer-events-none absolute top-0 left-0 right-0 z-20 h-[255px] sm:h-[340px] transition-opacity duration-300 ${
                ready ? 'opacity-100' : 'opacity-0'
            } ${className}`}
        >
            {/* Dynamic pull-chain hint floating near the hanging charm */}
            {pullState !== 'idle' && (
                <div
                    className="pointer-events-none absolute top-[210px] sm:top-[252px] right-4 sm:right-10 rounded-full border border-[#b89a68]/60 bg-[#20170f]/92 px-3.5 py-1.5 text-[11px] tracking-[0.06em] text-[#faf5e9] shadow-lg backdrop-blur-sm"
                >
                    {pullState === 'armed'
                        ? theme === 'night'
                            ? '松手 · 切回日光棉纸'
                            : '松手 · 点亮夜灯书房'
                        : '继续下拉切换阅读灯光'}
                </div>
            )}
        </div>
    );
}
