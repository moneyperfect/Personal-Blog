import type * as THREE_NS from 'three';

export type CharmId =
    | '01_nas'
    | '02_thinker'
    | '03_strategy_book'
    | '04_epictetus'
    | '05_dumbbell'
    | '06_finance'
    | '07_machiavelli'
    | '08_muse'
    | '09_laptop';

export interface CharmMeta {
    id: CharmId;
    label: string;
    meaning: string;
    runtimeUrl: string;
    fallbackUrl: string;
    height: number;
    pivot: [number, number, number];
    restYaw: number;
    restPitch: number;
}

export const CHARM_CATALOG: Record<CharmId, CharmMeta> = {
    '01_nas': {
        id: '01_nas',
        label: 'NAS 字牌',
        meaning: '署名与起点',
        runtimeUrl: '/assets/runtime/models/01_nas.e4129b67fa129828.glb.br',
        fallbackUrl: '/assets/models/01_nas.glb',
        height: 1.95,
        pivot: [0, 0.0372, -0.00025],
        restYaw: -0.14,
        restPitch: 0.03,
    },
    '02_thinker': {
        id: '02_thinker',
        label: 'INTJ',
        meaning: '我的 MBTI',
        runtimeUrl: '/assets/runtime/models/02_thinker.463f5c3b2736f342.glb.br',
        fallbackUrl: '/assets/models/02_thinker.glb',
        height: 2.35,
        pivot: [-0.002688, 0.055776, 0],
        restYaw: -0.08,
        restPitch: 0.02,
    },
    '03_strategy_book': {
        id: '03_strategy_book',
        label: '博弈论',
        meaning: 'Strategy 与决策推演',
        runtimeUrl: '/assets/runtime/models/03_strategy_book.148560ce322a9799.glb.br',
        fallbackUrl: '/assets/models/03_strategy_book.glb',
        height: 2.35,
        pivot: [0.000819, 0.052133, -0.000974],
        restYaw: -0.16,
        restPitch: 0.04,
    },
    '04_epictetus': {
        id: '04_epictetus',
        label: '斯多葛哲学',
        meaning: '爱比克泰德',
        runtimeUrl: '/assets/runtime/models/04_epictetus.980920b636406091.glb.br',
        fallbackUrl: '/assets/models/04_epictetus.glb',
        height: 2.45,
        pivot: [-0.000574, 0.055776, 0],
        restYaw: -0.08,
        restPitch: 0.03,
    },
    '05_dumbbell': {
        id: '05_dumbbell',
        label: '健身',
        meaning: '长期力量训练',
        runtimeUrl: '/assets/runtime/models/05_dumbbell.7640f270451702c4.glb.br',
        fallbackUrl: '/assets/models/05_dumbbell.glb',
        height: 2.25,
        pivot: [0, 0.051776, -0.000201],
        restYaw: -0.12,
        restPitch: 0.14,
    },
    '06_finance': {
        id: '06_finance',
        label: '加密货币',
        meaning: 'K 线与交易市场',
        runtimeUrl: '/assets/runtime/models/06_finance.39bd147d3e877b85.glb.br',
        fallbackUrl: '/assets/models/06_finance.glb',
        height: 2.25,
        pivot: [-0.00088, 0.0487, -0.0002],
        restYaw: -0.1,
        restPitch: 0.02,
    },
    '07_machiavelli': {
        id: '07_machiavelli',
        label: '马基雅维利主义',
        meaning: '现实与人性洞察',
        runtimeUrl: '/assets/runtime/models/07_machiavelli.67500c3e1b53f72d.glb.br',
        fallbackUrl: '/assets/models/07_machiavelli.glb',
        height: 2.45,
        pivot: [-0.001209, 0.055776, 0],
        restYaw: -0.08,
        restPitch: 0.03,
    },
    '08_muse': {
        id: '08_muse',
        label: '女朋友',
        meaning: '生活里最温暖的锚点',
        runtimeUrl: '/assets/runtime/models/08_muse.a471ae0c930f530b.glb.br',
        fallbackUrl: '/assets/models/08_muse.glb',
        height: 2.55,
        pivot: [-0.002298, 0.055776, 0],
        restYaw: -0.09,
        restPitch: 0.02,
    },
    '09_laptop': {
        id: '09_laptop',
        label: 'AI Agent',
        meaning: '代码与自动化',
        runtimeUrl: '/assets/runtime/models/09_laptop.29b2ce1e0bd92c5d.glb.br',
        fallbackUrl: '/assets/models/09_laptop.glb',
        height: 1.95,
        pivot: [0, 0.050366, -0.024054],
        restYaw: -0.22,
        restPitch: 0.48,
    },
};

const modelBufferCache = new Map<CharmId, Promise<ArrayBuffer>>();

/** Fetch the cached Brotli GLB from the homepage runtime cache, falling back to raw GLB. */
export function loadCharmBuffer(id: CharmId): Promise<ArrayBuffer> {
    const existing = modelBufferCache.get(id);
    if (existing) return existing;

    const meta = CHARM_CATALOG[id];
    const request = (async () => {
        for (const url of [meta.runtimeUrl, meta.fallbackUrl]) {
            try {
                const response = await fetch(url, { priority: 'low' } as RequestInit);
                if (!response.ok) continue;
                const buffer = await response.arrayBuffer();
                if (buffer.byteLength >= 4 && new DataView(buffer).getUint32(0, true) === 0x46546c67) {
                    return buffer;
                }
            } catch {
                // Try fallback URL
            }
        }
        throw new Error(`Unable to load charm model ${id}`);
    })();

    request.catch(() => {
        modelBufferCache.delete(id);
    });
    modelBufferCache.set(id, request);
    return request;
}

/** Studio reflection cards matching red-thread/src/jewelry.js. */
export function createJewelryEnvironment(
    THREE: typeof THREE_NS,
    renderer: THREE_NS.WebGLRenderer,
): THREE_NS.WebGLRenderTarget {
    const studio = new THREE.Scene();
    studio.background = new THREE.Color(0.035, 0.027, 0.018);
    const cards: THREE_NS.Mesh[] = [];

    const addCard = (
        w: number,
        h: number,
        position: [number, number, number],
        radiance: [number, number, number],
    ) => {
        const geometry = new THREE.PlaneGeometry(w, h);
        const material = new THREE.MeshBasicMaterial({
            color: new THREE.Color(...radiance),
            side: THREE.DoubleSide,
        });
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(...position);
        mesh.lookAt(0, 0, 0);
        studio.add(mesh);
        cards.push(mesh);
    };

    addCard(5.8, 8.5, [-5.5, 4.5, 8.5], [4.8, 4.25, 3.45]);
    addCard(11, 1.4, [1, 8, 5.5], [7.0, 6.5, 5.7]);
    addCard(1.1, 7.5, [7, 1, 7.5], [4.2, 4.25, 4.4]);
    addCard(8, 7, [0, -0.5, 11], [1.45, 1.4, 1.3]);
    addCard(7, 2.5, [0, -6, 7], [0.34, 0.3, 0.25]);
    addCard(4, 6, [-7, -1, -5], [0.55, 0.42, 0.27]);

    const generator = new THREE.PMREMGenerator(renderer);
    const environment = generator.fromScene(studio, 0.025);
    cards.forEach((m) => {
        m.geometry.dispose();
        (m.material as THREE_NS.Material).dispose();
    });
    generator.dispose();
    return environment;
}

/** Material finish identical to red-thread/src/jewelry.js. */
export function finishPendantMaterial(
    THREE: typeof THREE_NS,
    source: THREE_NS.Material,
): THREE_NS.MeshPhysicalMaterial {
    const material = new THREE.MeshPhysicalMaterial();
    if ((source as THREE_NS.MeshPhysicalMaterial).isMeshPhysicalMaterial) {
        material.copy(source as THREE_NS.MeshPhysicalMaterial);
    } else {
        THREE.MeshStandardMaterial.prototype.copy.call(
            material,
            source as THREE_NS.MeshStandardMaterial,
        );
    }

    const name = (material.name || '').toLowerCase();
    if (/gold/.test(name) && !material.map) {
        material.color.setRGB(0.86, 0.49, 0.105);
        material.metalness = 1;
        material.roughness = /brushed|recess|antique/.test(name) ? 0.32 : 0.18;
        material.envMapIntensity = 1.12;
        material.clearcoat = 0.06;
        material.clearcoatRoughness = 0.18;
        if (/brushed/.test(name)) material.anisotropy = 0.3;
    } else if (/fired enamel/.test(name)) {
        material.metalness = 0;
        material.roughness = 0.3;
        material.clearcoat = 0.52;
        material.clearcoatRoughness = 0.16;
        material.specularIntensity = 0.45;
        material.envMapIntensity = 0.8;
    } else if (/leather/.test(name)) {
        material.roughness = 0.4;
        material.metalness = 0;
        material.clearcoat = 0.32;
        material.clearcoatRoughness = 0.22;
        if (material.normalMap) material.normalScale.set(0.055, 0.055);
        if (/charcoal|black/.test(name)) {
            material.color.multiplyScalar(0.32);
            material.specularIntensity = 0.38;
            material.clearcoat = 0.25;
        }
    } else if (/black enamel|weight faces/.test(name)) {
        material.metalness = 0.1;
        material.roughness = 0.25;
        material.clearcoat = 0.65;
        material.clearcoatRoughness = 0.23;
        if (material.normalMap) material.normalScale.set(0.075, 0.075);
    }

    material.name = source.name;
    return material;
}

export function softenEnamelRelief(
    geometry: THREE_NS.BufferGeometry,
    material: THREE_NS.Material,
): void {
    if (!/fired enamel/i.test(material.name || '')) return;
    geometry.computeBoundingBox();
    if (!geometry.boundingBox) return;
    const front = geometry.boundingBox.max.z;
    geometry.translate(0, 0, -front);
    geometry.scale(1, 1, 0.3);
    geometry.translate(0, 0, front);
    geometry.computeBoundingBox();
}
