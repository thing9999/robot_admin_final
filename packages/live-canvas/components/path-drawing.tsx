import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useThree, useFrame, extend } from "@react-three/fiber";
import { atom, useAtom } from "jotai";
import { ccc } from "../state/color-config";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import {
  PathListAtom,
  SelectedPoint,
  Ipp,
  CurrentAngleAtom,
  DeletePointAtom,
  MousePositionAtom,
  DrawingModeAtom,
} from "../state/path-persist";
import { v4 } from "uuid";

// Line2 관련 모듈 확장
extend({ Line2, LineMaterial, LineGeometry });

// 선택된 선과 엣지 상태를 위한 Jotai atom
export const SelectedLineAtom = atom<THREE.Line2 | null>(null);
export const EdgesAtom = atom<
  Array<{
    uuid: string;
    source: string;
    target: string;
    bidirectional: boolean;
    name: string;
    weight: number;
    nid: number;
  }>
>([]);

// 서버 데이터 타입 정의 (참고용)
interface Node {
  attributes?: { [key: string]: any };
  name: string;
  nid: number;
  pose: { x: number; y: number; yaw: number };
  type: string;
  uuid: string;
}

interface Edge {
  bidirectional: boolean;
  name: string;
  nid: number;
  source: string;
  target: string;
  type: string;
  uuid: string;
  weight: number;
}

interface ServerData {
  data: {
    route_map: {
      graph: {
        edges: Edge[];
        nodes: Node[];
      };
    };
  };
  type: string;
}

// Ipp 인터페이스
interface Ipp {
  position: THREE.Vector2;
  idx: string;
  angle: string;
  color: string;
  name: string;
  children: string[];
  params: Array<{ key: string; val: any }>;
  mesh: THREE.Mesh;
  nid: number;
}

const PathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const [mode, setMode] = useAtom(DrawingModeAtom);
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const linesRef = useRef<THREE.Line2[]>([]);
  const arrowsRef = useRef<THREE.ArrowHelper[]>([]);
  const selectionRef = useRef<{
    ring: THREE.Mesh | null;
    border: THREE.Line2 | null;
  }>({
    ring: null,
    border: null,
  });

  const [points, setPoints] = useAtom(PathListAtom);
  const [selectedPoint, setSelectedPoint] = useAtom<Ipp | null>(SelectedPoint);
  const [selectedLine, setSelectedLine] = useAtom(SelectedLineAtom);
  const [edges, setEdges] = useAtom(EdgesAtom);
  const [currentAngle, setCurrentAngle] = useAtom(CurrentAngleAtom);
  const [cc] = useAtom(ccc);
  const [deletePoint] = useAtom(DeletePointAtom);
  const [mousePosition, setMousePosition] = useAtom(MousePositionAtom);

  const isDragging = useRef(false);
  const selectedPointRef = useRef<Ipp | null>(null);
  const startPointRef = useRef<Ipp | null>(null);
  const pointNidCounter = useRef<number>(-1);
  const edgeNidCounter = useRef<number>(-1);

  // localStorage에 데이터 저장
  const saveToLocalStorage = () => {
    try {
      const pointsToSave = points.map((point) => ({
        position: { x: point.position.x, y: point.position.y },
        idx: point.idx,
        angle: point.angle,
        color: point.color,
        name: point.name,
        children: point.children,
        params: point.params,
        nid: point.nid,
      }));
      const edgesToSave = edges.map((edge) => ({
        uuid: edge.uuid,
        source: edge.source,
        target: edge.target,
        name: edge.name,
        nid: edge.nid,
      }));
      console.log("edts");
      console.log(edgesToSave);
      localStorage.setItem("route_map_points", JSON.stringify(pointsToSave));
      localStorage.setItem("route_map_edges", JSON.stringify(edgesToSave));
      console.log("Data saved to localStorage:", {
        points: pointsToSave.map((p) => ({ ...p, nid: `P${p.nid}` })),
        edges: edgesToSave.map((e) => ({ ...e, nid: `E${e.nid}` })),
      });
    } catch (error) {
      console.error("Failed to save to localStorage:", error);
    }
  };

  // localStorage에서 데이터 불러오기 및 초기화
  useEffect(() => {
    const fetchData = async () => {
      try {
        // localStorage에서 데이터 불러오기
        let localPoints: any[] = [];
        let localEdges: Edge[] = [];
        try {
          const savedPoints = localStorage.getItem("route_map_points");
          const savedEdges = localStorage.getItem("route_map_edges");
          if (savedPoints) {
            localPoints = JSON.parse(savedPoints);
            if (!Array.isArray(localPoints)) {
              console.warn(
                "Invalid points data in localStorage, resetting to empty array"
              );
              localPoints = [];
            }
          }
          if (savedEdges) {
            localEdges = JSON.parse(savedEdges);
            if (!Array.isArray(localEdges)) {
              console.warn(
                "Invalid edges data in localStorage, resetting to empty array"
              );
              localEdges = [];
            }
          }
          console.log("Data loaded from localStorage:", {
            localPoints: localPoints.map((p) => ({ ...p, nid: `P${p.nid}` })),
            localEdges: localEdges.map((e) => ({ ...e, nid: `E${e.nid}` })),
          });
        } catch (error) {
          console.error("Failed to parse localStorage data:", error);
          localPoints = [];
          localEdges = [];
        }

        // 기존 점과 선 제거
        pathPointsRef.current.forEach((mesh) => {
          scene.remove(mesh);
          mesh.geometry.dispose();
          mesh.material.dispose();
        });
        linesRef.current.forEach((line) => {
          scene.remove(line);
          line.geometry.dispose();
          line.material.dispose();
        });
        arrowsRef.current.forEach((arrow) => scene.remove(arrow));
        pathPointsRef.current = [];
        linesRef.current = [];
        arrowsRef.current = [];

        // 점 복원
        const newPoints: Ipp[] = localPoints
          .map((point) => {
            if (!point.position || !point.idx || !point.angle || !point.nid) {
              console.warn("Invalid point data, skipping:", point);
              return null;
            }
            const position = new THREE.Vector2(
              point.position.x,
              point.position.y
            );
            const mesh = createPointMesh(position);
            mesh.uuid = point.idx;
            scene.add(mesh);
            pathPointsRef.current.push(mesh);

            const yawRad = (parseFloat(point.angle) * Math.PI) / 180;
            const direction = new THREE.Vector3(
              Math.cos(yawRad),
              Math.sin(yawRad),
              0
            ).normalize();
            const arrow = createArrow(position, direction, point.idx);
            mesh.userData.arrow = arrow;

            return {
              position,
              idx: point.idx,
              angle: point.angle,
              color: point.color || "",
              name: point.name || `Node_${point.idx}`,
              children: [arrow.uuid as string],
              params: point.params || [{ key: "", val: "" }],
              mesh,
              nid: point.nid || 0,
            };
          })
          .filter((p): p is Ipp => p !== null);

        setPoints(newPoints);

        // 엣지 복원 (중복 선 방지)
        const edgeMap = new Map<
          string,
          { count: number; uuids: Set<string> }
        >();
        const validEdges: Edge[] = [];
        localEdges.forEach((edge) => {
          if (!edge.uuid || !edge.source || !edge.target || !edge.nid) {
            console.warn("Invalid edge data, skipping:", edge);
            return;
          }
          const key1 = `${edge.source}-${edge.target}`;
          const key2 = `${edge.target}-${edge.source}`;
          const entry = edgeMap.get(key1) ||
            edgeMap.get(key2) || { count: 0, uuids: new Set() };
          const sameDirectionExists = validEdges.some(
            (e) => e.source === edge.source && e.target === edge.target
          );
          if (
            entry.count < 2 &&
            !entry.uuids.has(edge.uuid) &&
            !sameDirectionExists
          ) {
            validEdges.push(edge);
            entry.count += 1;
            entry.uuids.add(edge.uuid);
            edgeMap.set(key1, entry);
            console.log(
              `Edge added in fetchData: ${edge.source} -> ${edge.target}, UUID: ${edge.uuid}, NID: E${edge.nid}`
            );
          } else {
            console.warn(
              `Duplicate edge ignored in fetchData: ${edge.source} -> ${edge.target}, UUID: ${edge.uuid}, NID: E${edge.nid}`
            );
          }
        });

        const newEdges = validEdges.map((edge) => ({
          uuid: edge.uuid,
          source: edge.source,
          target: edge.target,
          bidirectional: edge.bidirectional || false,
          name: edge.name || `${edge.source}->${edge.target}`,
          weight: edge.weight || 1.0,
          nid: edge.nid,
        }));

        // setEdges(newEdges);
        // console.log(
        //   "Edges set in fetchData:",
        //   newEdges.map((e) => ({ ...e, nid: `E${e.nid}` }))
        // );

        // NID 카운터 초기화
        pointNidCounter.current = Math.max(
          ...newPoints.map((point) => point.nid || 0),
          -1
        );
        edgeNidCounter.current = Math.max(
          ...newEdges.map((edge) => edge.nid || 0),
          -1
        );

        validEdges.forEach((edge) => {
          const sourcePoint = newPoints.find((p) => p.idx === edge.source);
          const targetPoint = newPoints.find((p) => p.idx === edge.target);
          if (sourcePoint && targetPoint) {
            drawLineBetweenPointsDynamic(
              sourcePoint,
              targetPoint,
              (line) => {
                console.log(
                  "Edge line created:",
                  edge.uuid,
                  `NID: E${edge.nid}`
                );
              },
              edge.bidirectional,
              edge.uuid,
              edge.nid
            );
          } else {
            console.warn("Edge points not found:", {
              source: edge.source,
              target: edge.target,
              nid: `E${edge.nid}`,
            });
          }
        });

        console.log("Data initialized from localStorage:", {
          points: newPoints.map((p) => ({
            uuid: p.idx,
            name: p.name,
            nid: `P${p.nid}`,
            position: p.position,
          })),
          edges: newEdges.map((e) => ({ ...e, nid: `E${e.nid}` })),
          pathPointsRef: pathPointsRef.current.map((p) => p.uuid),
          linesRef: linesRef.current.map((l) => l.userData.uuid),
        });

        // 데이터 초기화 후 서버로 전송 및 localStorage 저장
      } catch (error) {
        console.error("Failed to initialize data:", error);
      }
    };

    fetchData();
  }, [scene]);

  useEffect(() => {
    saveToLocalStorage();
  }, [edges]);

  // 서버로 데이터 전송
  const sendDataToServer = async () => {
    // 엣지 중복 제거
    // const edgeMap = new Map<string, { count: number; uuids: Set<string> }>();

    // const uniqueEdges = edges.filter((edge) => {
    //   const key1 = `${edge.source}-${edge.target}`;
    //   const key2 = `${edge.target}-${edge.source}`;
    //   const entry = edgeMap.get(key1) ||
    //     edgeMap.get(key2) || { count: 0, uuids: new Set() };

    //   const sameDirectionExists = uniqueEdges.some(
    //     (e) => e.source === edge.source && e.target === edge.target
    //   );
    //   if (
    //     entry.count < 2 &&
    //     !entry.uuids.has(edge.uuid) &&
    //     !sameDirectionExists
    //   ) {
    //     entry.count += 1;
    //     entry.uuids.add(edge.uuid);
    //     edgeMap.set(key1, entry);
    //     return true;
    //   }
    //   console.warn(
    //     `Duplicate edge removed before sending: ${edge.source} -> ${edge.target}, UUID: ${edge.uuid}, NID: E${edge.nid}`
    //   );
    //   return false;
    // });

    // 중복 제거된 엣지로 상태 업데이트
    // setEdges(edges);
    // console.log(
    //   "Edges after deduplication:",
    //   uniqueEdges.map((e) => ({ ...e, nid: `E${e.nid}` }))
    // );

    const lpoint = localStorage.getItem("route_map_point");
    const ledges = localStorage.getItem("route_map_edges");

    const serverData: ServerData = {
      data: {
        route_map: {
          graph: {
            nodes: lpoint,
            //   points.map((point) => ({
            //   attributes: point.params.reduce(
            //     (acc, param) => ({ ...acc, [param.key]: param.val }),
            //     {}
            //   ),
            //   name: point.name || `Node_${point.idx}`,
            //   nid: point.nid,
            //   pose: {
            //     x: point.position.x,
            //     y: point.position.y,
            //     yaw: parseFloat(point.angle),
            //   },
            //   type: "Node",
            //   uuid: point.idx,
            // })),
            edges: ledges,
            //   edges.map((edge) => ({
            //   name: edge.name || `${edge.source}->${edge.target}`,
            //   nid: edge.nid,
            //   source: edge.source,
            //   target: edge.target,
            //   type: "edge",
            //   uuid: edge.uuid,
            //   weight: edge.weight || 1.0,
            // })),
          },
        },
      },
      type: "current_route_map",
    };

    console.log("Sending data to server:", JSON.stringify(serverData, null, 2));
    try {
      // 실제 서버 API 호출로 대체
      await fetch(`http://localhost:3000/submap/save`, {
        method: "get",
        body: JSON.stringify(serverData),
      });
    } catch (error) {
      console.error("Failed to send data to server:", error);
    }

    // 서버 전송 후 localStorage 저장
    saveToLocalStorage();
  };

  // 점 선택 함수
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.enableAll();
    raycaster.params.Mesh.threshold = 2.0;
    const intersects = raycaster.intersectObjects(pathPointsRef.current, false);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const idx = mesh.uuid as string;
      const point = points.find((p) => p.idx === idx);
      console.log("Point intersected:", idx, {
        position: { x: mesh.position.x, y: mesh.position.y },
        nid: point ? `P${point.nid}` : null,
        mouse,
        foundInPoints: !!point,
      });
      return { idx, mesh };
    }
    console.log("No point intersected:", {
      mouse,
      points: pathPointsRef.current.length,
      pointIds: pathPointsRef.current.map((p) => p.uuid),
    });
    return null;
  };

  // 선 선택 함수
  const selectLine = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.enableAll();
    raycaster.params.Line2 = { threshold: 0.2 };
    const intersects = raycaster.intersectObjects(linesRef.current, false);
    if (intersects.length > 0) {
      const line = intersects[0].object as THREE.Line2;
      const edge = edges.find((e) => e.uuid === line.userData.uuid);
      console.log("Line intersected:", line.userData.uuid, {
        startPointId: line.userData.startPointId,
        endPointId: line.userData.endPointId,
        nid: edge ? `E${edge.nid}` : null,
      });

      // 기존 점선 스타일 복원
      linesRef.current.forEach((l) => {
        const material = l.material as LineMaterial;
        if (l !== line && material.dashed) {
          material.dashed = false;
          material.needsUpdate = true;
        }
      });

      // 점선 스타일 적용
      const material = line.material as LineMaterial;
      material.dashed = true;
      material.dashSize = 0.2;
      material.gapSize = 0.2;
      material.needsUpdate = true;

      return line;
    }
    console.log("No line intersected:", {
      mouse,
      lines: linesRef.current.length,
      lineIds: linesRef.current.map((l) => l.userData.uuid),
    });
    return null;
  };

  // 마우스 위치 계산
  const getMousePosition = (event: MouseEvent) => {
    const canvas = gl.domElement;
    const rect = canvas.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const intersect = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, intersect)) {
      return new THREE.Vector2(intersect.x, intersect.y);
    }
    console.warn("Mouse position calculation failed:", { event });
    return new THREE.Vector2(0, 0);
  };

  // 화살표 생성 함수
  const createArrow = (
    position: THREE.Vector2,
    direction: THREE.Vector3,
    pointIdx?: string
  ) => {
    const origin = new THREE.Vector3(position.x, position.y, 1.1);
    const length = pointIdx ? 0.5 : 0.8;
    const headLength = pointIdx ? 0.2 : 0.8;
    const headWidth = pointIdx ? 0.1 : 0.4;
    const arrow = new THREE.ArrowHelper(
      direction,
      origin,
      length,
      cc.arrow || 0x00ff00,
      headLength,
      headWidth
    );
    if (pointIdx) {
      arrow.userData = { pointIdx };
    } else {
      arrow.userData = { lineArrow: true };
    }
    arrow.layers.enableAll();
    arrow.visible = true;
    scene.add(arrow);
    arrowsRef.current.push(arrow);
    console.log("Arrow created:", {
      position: { x: position.x, y: position.y },
      direction: { x: direction.x, y: direction.y, z: direction.z },
      pointIdx,
      inScene: scene.children.includes(arrow),
      length,
      headLength,
      headWidth,
    });
    return arrow;
  };

  // 동적 선 그리기
  const drawLineBetweenPointsDynamic = (
    startPoint: Ipp,
    endPoint: Ipp,
    onComplete: (line: THREE.Line2) => void,
    bidirectional: boolean = false,
    edgeUuid?: string,
    edgeNid?: number
  ) => {
    const existingEdges = edges.filter(
      (edge) =>
        (edge.source === startPoint.idx && edge.target === endPoint.idx) ||
        (edge.source === endPoint.idx && edge.target === startPoint.idx)
    );

    if (existingEdges.length >= 2) {
      console.warn("Maximum 2 edges between nodes reached:", {
        source: startPoint.idx,
        target: endPoint.idx,
        existingEdges: existingEdges.map((e) => ({
          source: e.source,
          target: e.target,
          uuid: e.uuid,
          nid: `E${e.nid}`,
        })),
      });
      return;
    }

    const sameDirectionEdge = edges.find(
      (edge) => edge.source === startPoint.idx && edge.target === endPoint.idx
    );
    if (sameDirectionEdge) {
      console.warn("Edge already exists in this direction:", {
        source: startPoint.idx,
        target: endPoint.idx,
        uuid: sameDirectionEdge.uuid,
        nid: `E${sameDirectionEdge.nid}`,
      });
      return;
    }

    const uuid = edgeUuid || v4();
    const nid = edgeNid !== undefined ? edgeNid : edgeNidCounter.current + 1;
    edgeNidCounter.current = Math.max(edgeNidCounter.current, nid);

    if (edges.some((edge) => edge.uuid === uuid)) {
      console.warn("Edge UUID already exists:", { uuid, nid: `E${nid}` });
      return;
    }

    const createLineGeometry = (start: THREE.Vector2, end: THREE.Vector2) => {
      const geometry = new LineGeometry();
      geometry.setPositions([start.x, start.y, 0, end.x, end.y, 0]);
      return geometry;
    };

    const size = gl.getSize(new THREE.Vector2());
    const pointRadius = 0.5;
    const offsetDistance = pointRadius * 1.5;
    const centerStartPos = new THREE.Vector2(
      startPoint.mesh.position.x,
      startPoint.mesh.position.y
    );
    const centerEndPos = new THREE.Vector2(
      endPoint.mesh.position.x,
      endPoint.mesh.position.y
    );
    const direction = new THREE.Vector2()
      .subVectors(centerEndPos, centerStartPos)
      .normalize();

    const pointDistance = Math.sqrt(
      Math.pow(centerEndPos.x - centerStartPos.x, 2) +
        Math.pow(centerEndPos.y - centerEndPos.y, 2)
    );
    const minDistance = offsetDistance * 2;
    if (pointDistance < minDistance) {
      console.warn("Points too close to draw a line:", {
        pointDistance,
        minDistance,
      });
      return;
    }

    const startPos = new THREE.Vector2(
      centerStartPos.x + offsetDistance * direction.x,
      centerStartPos.y + offsetDistance * direction.y
    );
    const endPos = new THREE.Vector2(
      centerEndPos.x - offsetDistance * direction.x,
      centerEndPos.y - offsetDistance * direction.y
    );

    const lineLength = Math.sqrt(
      Math.pow(endPos.x - startPos.x, 2) + Math.pow(endPos.y - startPos.y, 2)
    );

    const geometry = createLineGeometry(startPos, endPos);
    const material = new LineMaterial({
      color: 0xff0000,
      linewidth: 5,
      resolution: new THREE.Vector2(size.x, size.y),
      transparent: false,
      depthTest: true,
    });

    const lineMesh = new Line2(geometry, material);
    lineMesh.userData = {
      startPointId: startPoint.idx,
      endPointId: endPoint.idx,
      uuid,
      bidirectional,
      nid,
    };
    lineMesh.layers.set(0);
    scene.add(lineMesh);
    linesRef.current.push(lineMesh);

    setEdges((prev) => {
      const filteredPrev = prev.filter(
        (edge) =>
          !(
            edge.source === startPoint.idx &&
            edge.target === endPoint.idx &&
            edge.uuid !== uuid
          )
      );
      const newEdge = {
        uuid,
        source: startPoint.idx,
        target: endPoint.idx,
        bidirectional,
        name: `${startPoint.name || startPoint.idx}->${endPoint.name || endPoint.idx}`,
        weight: 1.0,
        nid,
      };
      console.log("Adding edge:", { ...newEdge, nid: `E${newEdge.nid}` });
      return [...filteredPrev, newEdge];
    });

    console.log("Line created:", {
      uuid: lineMesh.userData.uuid,
      nid: `E${nid}`,
      startPointId: startPoint.idx,
      endPointId: endPoint.idx,
      inScene: scene.children.includes(lineMesh),
      startPos,
      endPos,
      pointDistance,
      lineLength,
      bidirectional,
      edgeCount: existingEdges.length + 1,
    });

    if (!bidirectional) {
      const arrowDirection = new THREE.Vector3()
        .subVectors(
          new THREE.Vector3(endPos.x, endPos.y, 0),
          new THREE.Vector3(startPos.x, startPos.y, 0)
        )
        .normalize();
      const arrowPos = new THREE.Vector2(
        endPos.x - pointRadius * 1.0 * arrowDirection.x,
        endPos.y - pointRadius * 1.0 * arrowDirection.y
      );
      const arrowToPointDistance = Math.sqrt(
        Math.pow(arrowPos.x - centerEndPos.x, 2) +
          Math.pow(arrowPos.y - centerEndPos.y, 2)
      );
      const lineArrow = createArrow(arrowPos, arrowDirection);
      lineMesh.userData.arrow = lineArrow;
      console.log("Arrow position debug:", {
        arrowPos,
        centerEndPos,
        arrowToPointDistance,
        pointRadius,
      });
    }

    onComplete(lineMesh);
  };

  // 점 이동 시 선 및 화살표 업데이트
  useEffect(() => {
    let rafId: number | null = null;
    const handleMouseMove = (event: MouseEvent) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const position = getMousePosition(event);
        if (!isDragging.current || !selectedPointRef.current) return;

        setPoints((prev) =>
          prev.map((point) =>
            point.idx === selectedPointRef.current.idx
              ? {
                  ...point,
                  position: { x: position.x, y: position.y, z: 1 },
                }
              : point
          )
        );

        const selectedMesh = scene.children.find(
          (child) => child.uuid === selectedPointRef.current.idx
        );
        const selectedArrow = scene.children.find(
          (child) => child.uuid === selectedMesh?.userData.arrow?.uuid
        );

        if (selectedMesh) {
          selectedMesh.position.set(position.x, position.y, 1);
          if (selectedArrow) {
            selectedArrow.position.set(position.x, position.y, 1.1);
          }
          if (selectionRef.current.ring) {
            selectionRef.current.ring.position.set(
              position.x,
              position.y,
              1.02
            );
          }

          linesRef.current.forEach((line) => {
            const startId = line.userData.startPointId;
            const endId = line.userData.endPointId;
            const startMesh = scene.children.find(
              (child) => child.uuid === startId
            );
            const endMesh = scene.children.find(
              (child) => child.uuid === endId
            );
            if (!startMesh || !endMesh) return;

            const pointRadius = 0.5;
            const offsetDistance = pointRadius * 1.5;
            const centerStartPos = new THREE.Vector2(
              startMesh.position.x,
              startMesh.position.y
            );
            const centerEndPos = new THREE.Vector2(
              endMesh.position.x,
              endMesh.position.y
            );
            const direction = new THREE.Vector2()
              .subVectors(centerEndPos, centerStartPos)
              .normalize();

            const pointDistance = Math.sqrt(
              Math.pow(centerEndPos.x - centerStartPos.x, 2) +
                Math.pow(centerEndPos.y - centerEndPos.y, 2)
            );
            const minDistance = offsetDistance * 2;
            if (pointDistance < minDistance) {
              console.warn("Points too close to update line:", {
                pointDistance,
                minDistance,
              });
              return;
            }

            const startPos = new THREE.Vector2(
              centerStartPos.x + offsetDistance * direction.x,
              centerStartPos.y + offsetDistance * direction.y
            );
            const endPos = new THREE.Vector2(
              centerEndPos.x - offsetDistance * direction.x,
              centerEndPos.y - offsetDistance * direction.y
            );

            const lineLength = Math.sqrt(
              Math.pow(endPos.x - startPos.x, 2) +
                Math.pow(endPos.y - startPos.y, 2)
            );

            if (isNaN(startPos.x) || isNaN(endPos.x)) {
              console.warn("Invalid positions:", { startPos, endPos });
              return;
            }

            line.geometry.dispose();
            const newGeometry = new LineGeometry();
            newGeometry.setPositions([
              startPos.x,
              startPos.y,
              1.01,
              endPos.x,
              endPos.y,
              1.01,
            ]);
            line.geometry = newGeometry;
            line.geometry.attributes.position.needsUpdate = true;
            line.material.needsUpdate = true;

            const lineArrow = line.userData.arrow;
            if (lineArrow && !line.userData.bidirectional) {
              scene.remove(lineArrow);
              arrowsRef.current = arrowsRef.current.filter(
                (arrow) => arrow !== lineArrow
              );
              const arrowDirection = new THREE.Vector3()
                .subVectors(
                  new THREE.Vector3(endPos.x, endPos.y, 0),
                  new THREE.Vector3(startPos.x, startPos.y, 0)
                )
                .normalize();
              const arrowPos = new THREE.Vector2(
                endPos.x - pointRadius * 1.0 * arrowDirection.x,
                endPos.y - pointRadius * 1.0 * arrowDirection.y
              );
              const arrowToPointDistance = Math.sqrt(
                Math.pow(arrowPos.x - centerEndPos.x, 2) +
                  Math.pow(arrowPos.y - centerEndPos.y, 2)
              );
              const newArrow = createArrow(arrowPos, arrowDirection);
              line.userData.arrow = newArrow;
              console.log("Line arrow updated:", {
                lineUuid: line.userData.uuid,
                lineNid: `E${line.userData.nid}`,
                arrowUuid: newArrow.uuid,
                arrowPos,
                arrowToPointDistance,
                pointRadius,
                pointDistance,
                lineLength,
              });
            }
          });

          saveToLocalStorage();
        }
      });
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [points, setPoints, setEdges, scene, camera, gl]);

  // 점 삭제
  useEffect(() => {
    if (deletePoint) {
      console.log(
        "Attempting to delete point:",
        deletePoint.idx,
        `NID: P${deletePoint.nid}`
      );
      const deleteScene = scene.children.find(
        (dot) => dot.uuid === deletePoint.idx
      );
      if (deleteScene) {
        const pointArrow = deletePoint.mesh.userData.arrow;
        if (pointArrow) {
          scene.remove(pointArrow);
          arrowsRef.current = arrowsRef.current.filter(
            (arrow) => arrow !== pointArrow
          );
        }
        scene.remove(deleteScene);
        if (selectionRef.current.ring) {
          scene.remove(selectionRef.current.ring);
          selectionRef.current.ring.geometry.dispose();
          selectionRef.current.ring.material.dispose();
          selectionRef.current.ring = null;
          console.log("Selection ring removed after point deletion");
        }
        deleteScene.material.dispose();
        deleteScene.geometry.dispose();
        pathPointsRef.current = pathPointsRef.current.filter(
          (m) => m.uuid !== deletePoint.idx
        );

        linesRef.current = linesRef.current.filter((line) => {
          if (
            line.userData.startPointId === deletePoint.idx ||
            line.userData.endPointId === deletePoint.idx
          ) {
            const lineArrow = line.userData.arrow;
            if (lineArrow) {
              scene.remove(lineArrow);
              arrowsRef.current = arrowsRef.current.filter(
                (arrow) => arrow !== lineArrow
              );
            }
            scene.remove(line);
            line.geometry.dispose();
            line.material.dispose();
            console.log("Line deleted due to point removal:", {
              uuid: line.userData.uuid,
              nid: `E${line.userData.nid}`,
              source: line.userData.startPointId,
              target: line.userData.endPointId,
            });
            return false;
          }
          return true;
        });

        setEdges((prev) =>
          prev.filter(
            (edge) =>
              edge.source !== deletePoint.idx && edge.target !== deletePoint.idx
          )
        );

        setSelectedPoint(null);
        console.log(
          "Point deleted:",
          deletePoint.idx,
          `NID: P${deletePoint.nid}`
        );
        saveToLocalStorage();
        sendDataToServer();
      } else {
        console.warn(
          "Point not found in scene:",
          deletePoint.idx,
          `NID: P${deletePoint.nid}`
        );
      }
    }
  }, [deletePoint, scene, setEdges, setSelectedPoint]);

  // 선 삭제
  useEffect(() => {
    if (selectedLine && mode === "select") {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Delete") {
          console.log(
            "Attempting to delete line:",
            selectedLine.userData.uuid,
            `NID: E${selectedLine.userData.nid}`
          );
          const lineArrow = selectedLine.userData.arrow;
          if (lineArrow) {
            scene.remove(lineArrow);
            arrowsRef.current = arrowsRef.current.filter(
              (arrow) => arrow !== lineArrow
            );
          }
          scene.remove(selectedLine);
          linesRef.current = linesRef.current.filter(
            (line) => line.userData.uuid !== selectedLine.userData.uuid
          );
          setEdges((prev) =>
            prev.filter((edge) => edge.uuid !== selectedLine.userData.uuid)
          );
          console.log("Line deleted:", {
            uuid: selectedLine.userData.uuid,
            nid: `E${selectedLine.userData.nid}`,
            source: selectedLine.userData.startPointId,
            target: selectedLine.userData.endPointId,
          });
          linesRef.current.forEach((line) => {
            const material = line.material as LineMaterial;
            if (material.dashed) {
              material.dashed = false;
              material.needsUpdate = true;
            }
          });
          setSelectedLine(null);
          if (selectionRef.current.ring) {
            scene.remove(selectionRef.current.ring);
            selectionRef.current.ring.geometry.dispose();
            selectionRef.current.ring.material.dispose();
            selectionRef.current.ring = null;
            console.log("Selection ring removed after line deletion");
          }
          saveToLocalStorage();
          sendDataToServer();
        }
      };

      document.addEventListener("keydown", handleKeyDown);
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        if (selectedLine) {
          const material = selectedLine.material as LineMaterial;
          if (material.dashed) {
            material.dashed = false;
            material.needsUpdate = true;
          }
        }
      };
    } else if (selectedLine) {
      const material = selectedLine.material as LineMaterial;
      if (material.dashed) {
        material.dashed = false;
        material.needsUpdate = true;
      }
      setSelectedLine(null);
    }
  }, [selectedLine, mode, scene, setEdges, setSelectedLine]);

  // 점 생성
  const drawLineFromPoint = (
    startPoint: THREE.Vector2,
    scene: THREE.Scene,
    gl: THREE.WebGLRenderer,
    camera: THREE.Camera,
    onComplete?: (result: {
      points: THREE.Vector2[];
      angle: number;
      angleRad: number;
    }) => void
  ) => {
    const size = gl.getSize(new THREE.Vector2());
    const lineGeometry = new LineGeometry();
    const lineMaterial = new LineMaterial({
      color: 0xff0000,
      linewidth: 0.01,
      resolution: size,
      visible: true,
      transparent: false,
      alphaToCoverage: true,
      depthTest: false,
    });
    const line = new Line2(lineGeometry, lineMaterial);
    line.userData = { isLine: true, uuid: v4() };
    line.layers.enableAll();
    scene.add(line);

    const circleGeometry = new THREE.CircleGeometry(0.5, 32);
    const circleMaterial = new THREE.MeshBasicMaterial({
      color: cc.aim_dot,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });

    let circle = new THREE.Mesh(circleGeometry, circleMaterial);
    circle.position.set(startPoint.x, startPoint.y, 1);
    circle.userData = { isCircle: true };
    scene.add(circle);

    const points: THREE.Vector2[] = [startPoint.clone()];
    const fixedLength = 0.5;
    const positions = new Float32Array([
      startPoint.x,
      startPoint.y,
      1,
      startPoint.x,
      startPoint.y,
      1,
    ]);

    lineGeometry.setPositions(positions);
    lineGeometry.attributes.position.needsUpdate = true;

    const getMousePosition = (event: MouseEvent) => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const intersect = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        return new THREE.Vector2(intersect.x, intersect.y);
      }
      console.warn("Mouse position calculation failed:", { event });
      return startPoint;
    };

    const handleMouseMove = (event: MouseEvent) => {
      const mousePos = getMousePosition(event);
      const direction = new THREE.Vector2()
        .subVectors(mousePos, startPoint)
        .normalize();
      const endPoint = new THREE.Vector2().addVectors(
        startPoint,
        direction.multiplyScalar(fixedLength)
      );
      points[1] = endPoint;
      const newPositions = new Float32Array([
        startPoint.x,
        startPoint.y,
        1,
        endPoint.x,
        endPoint.y,
        1,
      ]);
      lineGeometry.setPositions(newPositions);
      lineGeometry.attributes.position.needsUpdate = true;
      lineMaterial.needsUpdate = true;
      console.log("Preview line updated:", line, {
        color: lineMaterial.color.getHex(),
        linewidth: lineMaterial.linewidth,
        visible: lineMaterial.visible,
      });
    };

    const handleMouseUp = () => {
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
      if (onComplete && points.length === 2) {
        const deltaX = points[1].x - points[0].x;
        const deltaY = points[1].y - points[0].y;
        let angleRad = Math.atan2(deltaY, deltaX);
        let angleDeg = (angleRad * 180) / Math.PI;
        if (angleDeg < 0) angleDeg += 360;
        const angle = angleDeg.toFixed(3);
        console.log("Point created with angle:", angle);
        onComplete({ points, angle, angleRad });
      }

      scene.remove(circle);
      scene.remove(line);
      lineGeometry.dispose();
      lineMaterial.dispose();
      circleGeometry.dispose();
      console.log("Preview line removed");
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);
  };

  // 마우스 이벤트 (점/선 선택 및 그리기)
  useEffect(() => {
    gl.domElement.tabIndex = 0;
    gl.domElement.style.cursor = "default";

    const handleMouseDown = (event: MouseEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      const position = getMousePosition(event);
      const mouse = new THREE.Vector2(
        ((event.clientX - gl.domElement.getBoundingClientRect().left) /
          gl.domElement.clientWidth) *
          2 -
          1,
        -(
          (event.clientY - gl.domElement.getBoundingClientRect().top) /
          gl.domElement.clientHeight
        ) *
          2 +
          1
      );

      console.log("Mouse down:", {
        mode,
        position: { x: position.x, y: position.y },
        mouse,
        points: points.length,
        pointIds: points.map((p) => ({ uuid: p.idx, nid: `P${p.nid}` })),
      });

      if (mode === "select" && event.button === 2) {
        const selectedLine = selectLine(mouse);
        if (selectedLine) {
          setSelectedLine(selectedLine);
          setSelectedPoint(null);
          const positions = selectedLine.geometry.attributes.position.array;
          const midPoint = new THREE.Vector3(
            (positions[0] + positions[3]) / 2,
            (positions[1] + positions[4]) / 2,
            1.02
          );
          selectedDrawRing(midPoint);
          console.log("Line selected:", {
            uuid: selectedLine.userData.uuid,
            nid: `E${selectedLine.userData.nid}`,
            source: selectedLine.userData.startPointId,
            target: selectedLine.userData.endPointId,
          });
          return;
        }

        const selectedPointInfo = selectPoint(mouse);
        if (selectedPointInfo) {
          const point = points.find((p) => p.idx === selectedPointInfo.idx);
          if (point) {
            selectedDrawRing(selectedPointInfo.mesh.position);
            setSelectedPoint(point);
            setSelectedLine(null);
            setMousePosition({
              x: event.clientX,
              y: event.clientY,
              idx: selectedPointInfo.idx,
            });
            console.log("Point selected in select mode:", {
              uuid: selectedPointInfo.idx,
              nid: `P${point.nid}`,
            });
          } else {
            console.warn(
              "Selected point not found in points state:",
              selectedPointInfo.idx
            );
          }
          return;
        }

        setSelectedPoint(null);
        setSelectedLine(null);
        linesRef.current.forEach((line) => {
          const material = line.material as LineMaterial;
          if (material.dashed) {
            material.dashed = false;
            material.needsUpdate = true;
          }
        });
        if (selectionRef.current.ring) {
          scene.remove(selectionRef.current.ring);
          selectionRef.current.ring.geometry.dispose();
          selectionRef.current.ring.material.dispose();
          selectionRef.current.ring = null;
          console.log("Selection ring cleared");
        }
        return;
      }

      if (event.button === 0) {
        const selectedPointInfo = selectPoint(mouse);
        if (mode === "point") {
          if (!selectedPointInfo) {
            console.log("Drawing new point at:", position);
            drawLineFromPoint(position, scene, gl, camera, (result) => {
              const { points: linePoints, angle, angleRad } = result;
              const mesh = createPointMesh(linePoints[0]);
              const uuid = v4();
              mesh.uuid = uuid;
              scene.add(mesh);
              pathPointsRef.current.push(mesh);

              const direction = new THREE.Vector3(
                Math.cos(angleRad),
                Math.sin(angleRad),
                0
              ).normalize();
              const arrow = createArrow(linePoints[0], direction, uuid);
              mesh.userData.arrow = arrow;

              const nid = pointNidCounter.current + 1;
              pointNidCounter.current = nid;

              const newPoint: Ipp = {
                position: linePoints[0],
                idx: uuid,
                angle,
                color: "",
                name: `Node_${uuid}`,
                children: [arrow.uuid as string],
                params: [{ key: "", val: "" }],
                mesh,
                nid,
              };

              setPoints((prev) => [...prev, newPoint]);
              console.log("New point added:", {
                uuid,
                nid: `P${nid}`,
                position: linePoints[0],
              });
            });
          } else {
            console.log(
              "Clicked on existing point in point mode:",
              selectedPointInfo.idx
            );
          }
        } else if (mode === "line") {
          if (selectedPointInfo) {
            if (!startPointRef.current) {
              const startPoint = points.find(
                (point) => point.idx === selectedPointInfo.idx
              );
              if (startPoint) {
                startPointRef.current = startPoint;
                selectedDrawRing(startPointRef.current.mesh.position);
                console.log("Line start point selected:", {
                  uuid: selectedPointInfo.idx,
                  nid: `P${startPoint.nid}`,
                  position: startPointRef.current.mesh.position,
                });
              } else {
                console.warn(
                  "Start point not found in points state:",
                  selectedPointInfo.idx
                );
              }
            } else if (
              startPointRef.current &&
              startPointRef.current.idx !== selectedPointInfo.idx
            ) {
              const endPoint = points.find(
                (point) => point.idx === selectedPointInfo.idx
              );
              if (endPoint) {
                drawLineBetweenPointsDynamic(
                  startPointRef.current,
                  endPoint,
                  (line) => {
                    console.log("Line completed:", {
                      uuid: line.userData.uuid,
                      nid: `E${line.userData.nid}`,
                      source: line.userData.startPointId,
                      target: line.userData.endPointId,
                    });
                  },
                  false
                );
                startPointRef.current = null;
                if (selectionRef.current.ring) {
                  scene.remove(selectionRef.current.ring);
                  selectionRef.current.ring.geometry.dispose();
                  selectionRef.current.ring.material.dispose();
                  selectionRef.current.ring = null;
                  console.log("Selection ring removed after line creation");
                }
              } else {
                console.warn(
                  "End point not found in points state:",
                  selectedPointInfo.idx,
                  {
                    points: points.map((p) => ({
                      uuid: p.idx,
                      nid: `P${p.nid}`,
                    })),
                    pathPointsRef: pathPointsRef.current.map((p) => p.uuid),
                  }
                );
              }
            }
          } else {
            console.log("No point selected in line mode:", { mouse, position });
          }
        } else if (mode === "select") {
          if (selectedPointInfo) {
            const point = points.find((p) => p.idx === selectedPointInfo.idx);
            if (point) {
              isDragging.current = true;
              gl.domElement.style.cursor = "grabbing";
              console.log("Dragging started for point:", {
                uuid: selectedPointInfo.idx,
                nid: `P${point.nid}`,
              });
              selectedPointRef.current = point;
              selectedDrawRing(selectedPointInfo.mesh.position);
            } else {
              console.warn(
                "Selected point not found in points state:",
                selectedPointInfo.idx
              );
            }
          } else {
            console.log("No point selected in select mode:", {
              mouse,
              position,
            });
          }
        }
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isDragging.current && event.button === 0) {
        gl.domElement.style.cursor = "default";
        console.log("Dragging ended");
        saveToLocalStorage();
        sendDataToServer();
      }
      isDragging.current = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" && mode === "select") {
        if (selectedLine) {
          console.log(
            "Attempting to delete line:",
            selectedLine.userData.uuid,
            `NID: E${selectedLine.userData.nid}`
          );
          const lineArrow = selectedLine.userData.arrow;
          if (lineArrow) {
            scene.remove(lineArrow);
            arrowsRef.current = arrowsRef.current.filter(
              (arrow) => arrow !== lineArrow
            );
          }
          scene.remove(selectedLine);
          linesRef.current = linesRef.current.filter(
            (line) => line.userData.uuid !== selectedLine.userData.uuid
          );
          setEdges((prev) =>
            prev.filter((edge) => edge.uuid !== selectedLine.userData.uuid)
          );
          console.log("Line deleted:", {
            uuid: selectedLine.userData.uuid,
            nid: `E${selectedLine.userData.nid}`,
            source: selectedLine.userData.startPointId,
            target: selectedLine.userData.endPointId,
          });
          linesRef.current.forEach((line) => {
            const material = line.material as LineMaterial;
            if (material.dashed) {
              material.dashed = false;
              material.needsUpdate = true;
            }
          });
          setSelectedLine(null);
          if (selectionRef.current.ring) {
            scene.remove(selectionRef.current.ring);
            selectionRef.current.ring.geometry.dispose();
            selectionRef.current.ring.material.dispose();
            selectionRef.current.ring = null;
            console.log("Selection ring removed after line deletion");
          }

          saveToLocalStorage();

          return;
        }

        if (selectedPoint?.idx) {
          console.log(
            "Attempting to delete point:",
            selectedPoint.idx,
            `NID: P${selectedPoint.nid}`
          );
          const deleteScene = scene.children.find(
            (dot) => dot.uuid === selectedPoint.idx
          );
          if (deleteScene) {
            const pointArrow = deleteScene.userData.arrow;
            if (pointArrow) {
              scene.remove(pointArrow);
              arrowsRef.current = arrowsRef.current.filter(
                (arrow) => arrow !== pointArrow
              );
            }
            scene.remove(deleteScene);
            if (selectionRef.current.ring) {
              scene.remove(selectionRef.current.ring);
              selectionRef.current.ring.geometry.dispose();
              selectionRef.current.ring.material.dispose();
              selectionRef.current.ring = null;
              console.log("Selection ring removed after point deletion");
            }
            deleteScene.material.dispose();
            deleteScene.geometry.dispose();
            pathPointsRef.current = pathPointsRef.current.filter(
              (m) => m.uuid !== selectedPoint.idx
            );

            linesRef.current = linesRef.current.filter((line) => {
              if (
                line.userData.startPointId === selectedPoint.idx ||
                line.userData.endPointId === selectedPoint.idx
              ) {
                const lineArrow = line.userData.arrow;
                if (lineArrow) {
                  scene.remove(lineArrow);
                  arrowsRef.current = arrowsRef.current.filter(
                    (arrow) => arrow !== lineArrow
                  );
                }
                scene.remove(line);
                line.geometry.dispose();
                line.material.dispose();
                console.log("Line deleted due to point removal:", {
                  uuid: line.userData.uuid,
                  nid: `E${line.userData.nid}`,
                  source: line.userData.startPointId,
                  target: line.userData.endPointId,
                });
                return false;
              }
              return true;
            });

            setEdges((prev) =>
              prev.filter(
                (edge) =>
                  edge.source !== selectedPoint.idx &&
                  edge.target !== selectedPoint.idx
              )
            );

            setSelectedPoint(null);
            console.log(
              "Point deleted:",
              selectedPoint.idx,
              `NID: P${selectedPoint.nid}`
            );
            saveToLocalStorage();
            sendDataToServer();
          } else {
            console.warn(
              "Point not found in scene:",
              selectedPoint.idx,
              `NID: P${selectedPoint.nid}`
            );
          }
        }
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);
      linesRef.current.forEach((line) => {
        const material = line.material as LineMaterial;
        if (material.dashed) {
          material.dashed = false;
          material.needsUpdate = true;
        }
      });
    };
  }, [
    points,
    setPoints,
    setEdges,
    setSelectedPoint,
    setSelectedLine,
    setMousePosition,
    scene,
    camera,
    gl,
    cc,
    mode,
  ]);

  useEffect(() => {
    selectedPointRef.current = selectedPoint;
  }, [selectedPoint]);

  useEffect(() => {
    if (currentAngle) {
      const cag = scene.children.find(
        (circle) => circle.uuid === currentAngle.mesh.userData.arrow?.uuid
      );
      if (cag) {
        cag.rotation.z = (((currentAngle.angle - 90) % 360) * Math.PI) / 180;
      }
    }
  }, [currentAngle, scene]);

  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({
      color: cc.dot || 0x0000ff,
      side: THREE.DoubleSide,
      transparent: false,
      depthTest: true,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 0);
    mesh.userData = { position, idx: v4() };
    mesh.layers.set(0);
    console.log("Point mesh created:", { uuid: mesh.uuid, position });
    return mesh;
  };

  const createSelectionRing = (position: THREE.Vector2) => {
    const radius = 0.8;
    const thickness = 0.1;
    const segments = 128;
    const geometry = new THREE.RingGeometry(
      radius - thickness / 2,
      radius + thickness / 2,
      segments
    );

    const uvAttribute = geometry.attributes.uv;
    const uvArray = uvAttribute.array;
    for (let i = 0; i < uvArray.length; i += 2) {
      const vertexIndex = Math.floor(i / 2);
      const theta = ((vertexIndex % segments) / segments) * Math.PI * 2;
      uvArray[i] = theta / (Math.PI * 2);
      uvArray[i + 1] = vertexIndex < segments ? 0 : 1;
    }
    uvAttribute.needsUpdate = true;

    const material = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      side: THREE.DoubleSide,
      transparent: true,
      map: createDashedTexture(),
      alphaTest: 0.5,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 1.02);
    mesh.layers.set(0);
    mesh.visible = true;
    scene.add(mesh);
    console.log("Mesh dashed ring created:", {
      uuid: mesh.uuid,
      position: { x: position.x, y: position.y },
      visible: mesh.visible,
      inScene: scene.children.includes(mesh),
      thickness,
    });
    return mesh;
  };

  const createDashedTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 16;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";

    const segments = 32;
    const dashFraction = 0.5;
    for (let i = 0; i < segments; i += 2) {
      const startX = (i / segments) * canvas.width;
      const endX = ((i + dashFraction) / segments) * canvas.width;
      ctx.fillRect(startX, 0, endX - startX, canvas.height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1, 1);
    texture.needsUpdate = true;
    return texture;
  };

  const selectedDrawRing = (position: THREE.Vector3) => {
    if (selectionRef.current.ring) {
      scene.remove(selectionRef.current.ring);
      selectionRef.current.ring.geometry.dispose();
      selectionRef.current.ring.material.dispose();
      selectionRef.current.ring = null;
      console.log("Previous selection ring removed");
    }

    const ring = createSelectionRing(new THREE.Vector2(position.x, position.y));
    scene.add(ring);
    selectionRef.current.ring = ring;
  };

  useFrame((state, delta) => {
    if (selectionRef.current.ring) {
      selectionRef.current.ring.rotation.z += delta * 2;
      const material = selectionRef.current.ring
        .material as THREE.MeshBasicMaterial;
      material.needsUpdate = true;
      selectionRef.current.ring.geometry.attributes.position.needsUpdate = true;
    }
  });

  return null;
};

export default PathDrawing;
