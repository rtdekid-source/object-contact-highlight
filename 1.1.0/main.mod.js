import { PolyMod, MixinType } from "https://cdn.polymodloader.com/pml/PolyModLoader/0.6.3/PolyTypes.js";

const MOD_ID = "object-contact-highlight";
const EDITOR_CHUNK = "112.bundle.js";

// This token runs inside the editor's per-frame update, immediately after
// the prospective placement cell has been calculated from the mouse position.
const PREVIEW_TOKEN = 'const t=(0,i.gn)(this,rn,"f");';

function clearChildren(group) {
  if (!group) return;
  for (const child of [...group.children]) {
    group.remove(child);
    child.geometry?.dispose?.();
    if (Array.isArray(child.material)) {
      for (const material of child.material) material?.dispose?.();
    } else {
      child.material?.dispose?.();
    }
  }
}

function addInstancedMarkers(THREE, group, points, size, axis, color, opacity) {
  if (points.length === 0) return;

  const thickness = Math.max(size * 0.035, 0.025);
  let geometry;
  if (axis === "x") geometry = new THREE.iNn(thickness, size * 0.72, size * 0.72);
  else if (axis === "y") geometry = new THREE.iNn(size * 0.72, thickness, size * 0.72);
  else if (axis === "z") geometry = new THREE.iNn(size * 0.72, size * 0.72, thickness);
  else geometry = new THREE.iNn(size * 0.22, size * 0.22, size * 0.22);

  const material = new THREE.V9B({
    color,
    transparent: true,
    opacity,
    depthTest: false,
    depthWrite: false
  });
  const mesh = new THREE.ZLX(geometry, material, points.length);
  mesh.renderOrder = 10000;
  mesh.frustumCulled = false;

  for (let index = 0; index < points.length; index++) {
    const point = points[index];
    const matrix = new THREE.kn4().makeTranslation(point.x, point.y, point.z);
    mesh.setMatrixAt(index, matrix);
  }

  mesh.instanceMatrix.needsUpdate = true;
  group.add(mesh);
}

function makePreview(state, editor, target, selected, trackData, rotation, rotationAxis, previewMesh, THREE, size) {
  if (!state.enabled || !target || !selected?.tiles?.rotated ||
      typeof trackData?.getPartsAt !== "function" || !previewMesh?.parent ||
      !THREE?.YJl || !THREE?.iNn || !THREE?.V9B || !THREE?.ZLX || !THREE?.kn4 ||
      !Number.isFinite(size) || size <= 0) {
    if (state.group) state.group.visible = false;
    state.lastSignature = "";
    return;
  }

  const scene = previewMesh.parent;
  if (!state.group || state.scene !== scene) {
    if (state.group && state.scene) state.scene.remove(state.group);
    state.group = new THREE.YJl();
    state.group.name = "Object Contact Highlight — placement preview";
    state.scene = scene;
    scene.add(state.group);
    state.lastSignature = "";
  }

  const facePoints = { x: [], y: [], z: [] };
  const overlapPoints = [];
  const faceKeys = { x: new Set(), y: new Set(), z: new Set() };
  const overlapKeys = new Set();
  const signatureParts = [
    target.x, target.y, target.z, rotation, rotationAxis,
    ...(selected.parts || []).flatMap(part => [
      part.id, part.offset?.x, part.offset?.y, part.offset?.z,
      part.rotation, part.rotationAxis
    ])
  ];

  const directions = [
    { axis: "x", dx: 1, dy: 0, dz: 0 },
    { axis: "x", dx: -1, dy: 0, dz: 0 },
    { axis: "y", dx: 0, dy: 1, dz: 0 },
    { axis: "y", dx: 0, dy: -1, dz: 0 },
    { axis: "z", dx: 0, dy: 0, dz: 1 },
    { axis: "z", dx: 0, dy: 0, dz: -1 }
  ];

  selected.tiles.rotated(rotation, rotationAxis).forEach((dx, dy, dz) => {
    const x = target.x + dx;
    const y = target.y + dy;
    const z = target.z + dz;

    const overlapping = trackData.getPartsAt(x, y, z);
    if (overlapping.length > 0) {
      const key = x + "," + y + "," + z;
      if (!overlapKeys.has(key)) {
        overlapKeys.add(key);
        overlapPoints.push({
          x: (x + 0.5) * size,
          y: (y + 0.5) * size,
          z: (z + 0.5) * size
        });
      }
      signatureParts.push("overlap", key, ...overlapping.map(part => part.id));
    }

    for (const direction of directions) {
      const neighbourX = x + direction.dx;
      const neighbourY = y + direction.dy;
      const neighbourZ = z + direction.dz;
      const touchingParts = trackData.getPartsAt(neighbourX, neighbourY, neighbourZ);
      if (touchingParts.length === 0) continue;

      let px = (x + 0.5) * size;
      let py = (y + 0.5) * size;
      let pz = (z + 0.5) * size;
      if (direction.axis === "x") px = (x + (direction.dx > 0 ? 1 : 0)) * size;
      if (direction.axis === "y") py = (y + (direction.dy > 0 ? 1 : 0)) * size;
      if (direction.axis === "z") pz = (z + (direction.dz > 0 ? 1 : 0)) * size;

      const key = px + "," + py + "," + pz;
      if (!faceKeys[direction.axis].has(key)) {
        faceKeys[direction.axis].add(key);
        facePoints[direction.axis].push({ x: px, y: py, z: pz });
      }
      signatureParts.push(direction.axis, key, ...touchingParts.map(part =>
        [part.id, part.x, part.y, part.z, part.rotation, part.rotationAxis].join(":")
      ));
    }
  });

  const signature = JSON.stringify(signatureParts);
  if (signature === state.lastSignature) {
    state.group.visible = true;
    return;
  }
  state.lastSignature = signature;

  clearChildren(state.group);
  addInstancedMarkers(THREE, state.group, facePoints.x, size, "x", 0x35e6ff, 0.95);
  addInstancedMarkers(THREE, state.group, facePoints.y, size, "y", 0x35e6ff, 0.95);
  addInstancedMarkers(THREE, state.group, facePoints.z, size, "z", 0x35e6ff, 0.95);
  addInstancedMarkers(THREE, state.group, overlapPoints, size, "overlap", 0xff684d, 0.6);
  state.group.visible = true;
  state.lastStats = {
    touchingFaces: facePoints.x.length + facePoints.y.length + facePoints.z.length,
    overlappingTiles: overlapPoints.length
  };
}

class ObjectContactHighlight extends PolyMod {
  init = (pml) => {
    const state = {
      enabled: true,
      group: null,
      scene: null,
      lastSignature: "",
      lastStats: { touchingFaces: 0, overlappingTiles: 0 },
      preview: (...args) => {
        try {
          makePreview(state, ...args);
        } catch (error) {
          console.error("[" + MOD_ID + "] Placement preview update failed:", error);
          if (state.group) state.group.visible = false;
        }
      },
      toggle: () => {
        state.enabled = !state.enabled;
        if (state.group) state.group.visible = state.enabled;
        if (!state.enabled) state.lastSignature = "";
        console.info("[" + MOD_ID + "] Placement contact preview " + (state.enabled ? "ON" : "OFF"));
      }
    };

    window.__objectContactHighlight = state;

    pml.registerBindCategory("Object Contact Highlight");
    pml.registerKeybind(
      "Toggle placement contact preview",
      "OCH_ToggleHighlights",
      "keydown",
      "F9",
      null,
      () => state.toggle()
    );

    pml.registerChunkMixin(EDITOR_CHUNK, {
      type: MixinType.INSERT,
      token: PREVIEW_TOKEN,
      func: 'window.__objectContactHighlight && window.__objectContactHighlight.preview(this,t,(0,i.gn)(this,Wn,"f"),(0,i.gn)(this,jt,"f"),(0,i.gn)(this,ln,"f"),(0,i.gn)(this,cn,"f"),(0,i.gn)(this,Xe,"f"),w,W.A.partSize),'
    });

    console.info("[" + MOD_ID + "] INIT_OK — contact markers are calculated before placement.");
  };
}

export let polyMod = new ObjectContactHighlight();
