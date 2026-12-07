import { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type Node = { name: string; geo: THREE.BufferGeometry };
const cache = new Map<string, Promise<Node[]>>();

const fetchModel = (file: string) => {
  if (!cache.has(file)) {
    cache.set(
      file,
      new Promise<Node[]>((resolve, reject) =>
        new GLTFLoader().load(staticFile(`glb/${file}.glb`), (g) => {
          const nodes: Node[] = [];
          g.scene.updateMatrixWorld(true);
          g.scene.traverse((o) => {
            const m = o as THREE.Mesh;
            if (!m.isMesh) return;
            const geo = m.geometry.clone();
            geo.applyMatrix4(m.matrixWorld);
            geo.computeVertexNormals();
            nodes.push({ name: m.name || o.parent?.name || "part", geo });
          });
          resolve(nodes);
        }, undefined, reject),
      ),
    );
  }
  return cache.get(file)!;
};

/** Engine-built parts, loaded once and held until every one is ready. */
export const useModels = (files: readonly string[]) => {
  const [models, setModels] = useState<Record<string, Node[]> | null>(null);
  const [handle] = useState(() => delayRender(`models ${files.join(",")}`));
  useEffect(() => {
    Promise.all(files.map(fetchModel)).then((all) => {
      setModels(Object.fromEntries(files.map((f, i) => [f, all[i]])) as Record<string, Node[]>);
      continueRender(handle);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
  return models;
};
