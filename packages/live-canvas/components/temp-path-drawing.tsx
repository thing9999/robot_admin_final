import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import {
  useThree,
  Vector2,
  useFrame,
  Vector3,
  extend,
} from "@react-three/fiber";
import { atom, useAtom } from "jotai";
import { v4 } from "uuid";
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
} from "../state/path-persist"; // Line2 관련 모듈 확장 (JSX 대비)
extend({ Line2, LineMaterial, LineGeometry }); // 선택된 선을 위한 Jotai atom
export const SelectedLineAtom = atom<THREE.Line2 | null>(null);

/**
 * 임시 경로 그리기 컴포넌트
 * 경로 그리기의 임시 버전으로, 실험적인 기능들을 포함합니다.
 * @param {Object} props - 컴포넌트 props
 * @param {boolean} props.isToggle - 토글 상태
 * @returns {JSX.Element} 임시 경로 그리기 컴포넌트
 */
const PathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const [mode, setMode] = useAtom(DrawingModeAtom);
  const { scene, camera, gl, viewport } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const linesRef = useRef<THREE.Line2[]>([]);
  const arrowsRef = useRef<THREE.ArrowHelper[]>([]);
  const selectionRef = useRef<{
    ring: THREE.Line2 | null;
    border: THREE.Mesh | null;
  }>({
    ring: null,
    border: null,
  });
  const [points, setPoints] = useAtom(PathListAtom);
  const [selectedPoint, setSelectedPoint] = useAtom<Ipp | null>(SelectedPoint);
  const [selectedLine, setSelectedLine] = useAtom(SelectedLineAtom);
  const [currentAngle, setCurrentAngle] = useAtom(CurrentAngleAtom);
  const [cc] = useAtom(ccc);
  const [deletePoint] = useAtom(DeletePointAtom);
  const [mousePosition, setMousePosition] = useAtom(MousePositionAtom);
  const isDragging = useRef(false);
  const selectedPointRef = useRef<Ipp | null>(null);
  const lineModeRef = useRef(false);
  const currentLineRef = useRef<LineGeometry | null>(null);
  const lineMeshRef = useRef<THREE.Line2 | null>(null); // // 카메라 설정
  // const [mode, setMode] = useAtom(DrawingModeAtom);

  /**
   * 포인트 선택 함수
   * 마우스 위치에서 가장 가까운 포인트를 선택합니다.
   * @param {THREE.Vector2} mouse - 마우스 위치
   * @returns {Object|null} 선택된 포인트 정보 또는 null
   */
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.enableAll();
    raycaster.params.Mesh.threshold = 0.5;
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const idx = mesh.uuid as string;
      console.log("Point intersected:", idx);
      return { idx, mesh };
    }
    return null;
  }; // 선 선택 함수

  /**
   * 선 선택 함수
   * 마우스 위치에서 가장 가까운 선을 선택합니다.
   * @param {THREE.Vector2} mouse - 마우스 위치
   * @returns {THREE.Line2|null} 선택된 선 또는 null
   */
  const selectLine = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.enableAll();
    raycaster.params.Line2 = { threshold: 0.1 };
    const intersects = raycaster.intersectObjects(linesRef.current);
    if (intersects.length > 0) {
      const line = intersects[0].object as THREE.Line2;
      console.log("Line intersected:", line.userData.uuid);
      return line;
    }
    return null;
  }; // 마우스 위치 계산

  /**
   * 마우스 위치를 월드 좌표로 변환하는 함수
   * @param {MouseEvent} event - 마우스 이벤트
   * @returns {THREE.Vector2} 월드 좌표
   */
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
    return new THREE.Vector2(0, 0);
  }; // 동적 선 그리기 (Line2 사용)

  /**
   * 두 점 사이에 동적으로 선을 그리는 함수
   * @param {THREE.Vector2} startPoint - 시작점
   * @param {Function} onComplete - 완료 시 호출될 콜백 함수
   */
  const drawLineBetweenPointsDynamic = (
    startPoint: THREE.Vector2,
    onComplete: (line: THREE.Line2) => void
  ) => {
    console.log("asdasd");
    const createLineGeometry = (start: THREE.Vector2, end: THREE.Vector2) => {
      const geometry = new LineGeometry();
      geometry.setPositions([start.x, start.y, 0, end.x, end.y, 0]); // z를 0으로 설정
      return geometry;
    };
    const size = gl.getSize(new THREE.Vector2());
    const material = new LineMaterial({
      color: 0xff0000, // 빨간색
      linewidth: 5, // 더 두꺼운 선으로 테스트 (단위: 픽셀)
      resolution: new THREE.Vector2(size.x, size.y), // 정확한 해상도
      transparent: false,
      depthTest: true, // 기본적으로 depthTest 활성화
      depthWrite: true,
    });

    let geometry = createLineGeometry(startPoint, startPoint);
    lineMeshRef.current = new Line2(geometry, material);
    lineMeshRef.current.layers.set(0); // 기본 레이어로 설정
    scene.add(lineMeshRef.current);
    currentLineRef.current = geometry;

    const handleMouseMove = (event: MouseEvent) => {
      if (
        lineModeRef.current &&
        lineMeshRef.current &&
        currentLineRef.current
      ) {
        const endPoint = getMousePosition(event);
        if (isNaN(endPoint.x) || isNaN(endPoint.y)) return;

        geometry = createLineGeometry(startPoint, endPoint);
        lineMeshRef.current.geometry = geometry;
        currentLineRef.current = geometry;
        geometry.attributes.position.needsUpdate = true;
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (lineMeshRef.current) {
        scene.remove(lineMeshRef.current);
        lineMeshRef.current.geometry.dispose();
        lineMeshRef.current.material.dispose();
        lineMeshRef.current = null;
      }
      lineModeRef.current = false;

      const endPoint = getMousePosition(event);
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

      const selectedPointInfo = selectPoint(mouse);
      if (selectedPointInfo && selectedPointRef.current) {
        if (selectedPointRef.current.idx !== selectedPointInfo.mesh.uuid) {
          const geometry = createLineGeometry(
            new THREE.Vector2(
              selectedPointRef.current.mesh.position.x,
              selectedPointRef.current.mesh.position.y
            ),
            new THREE.Vector2(
              selectedPointInfo.mesh.position.x,
              selectedPointInfo.mesh.position.y
            )
          );
          const material = new LineMaterial({
            color: 0xff0000,
            linewidth: 5, // 두꺼운 선
            resolution: new THREE.Vector2(size.x, size.y),
            transparent: false,
            depthTest: true,
          });
          const realLineMesh = new Line2(geometry, material);
          realLineMesh.userData = {
            startPointId: selectedPointRef.current.idx,
            endPointId: selectedPointInfo.mesh.uuid,
            uuid: v4(),
          };
          realLineMesh.layers.set(0);
          scene.add(realLineMesh);
          linesRef.current.push(realLineMesh);
          onComplete(realLineMesh);
        }
      }

      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  }; // 점 이동 시 선 업데이트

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

            const startPos = new THREE.Vector2(
              startMesh.position.x,
              startMesh.position.y
            );
            const endPos = new THREE.Vector2(
              endMesh.position.x,
              endMesh.position.y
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
          });
        }
      });
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [points, setPoints, scene, camera, gl]); // 점/선 삭제

  useEffect(() => {
    if (deletePoint) {
      const deleteScene = scene.children.find(
        (dot) => dot.uuid === deletePoint.idx
      );
      if (deleteScene) {
        scene.remove(deletePoint.mesh.userData.arrow);
        scene.remove(deletePoint.mesh);
        if (selectionRef.current.ring) {
          scene.remove(selectionRef.current.ring);
          selectionRef.current.ring.geometry.dispose();
          selectionRef.current.ring.material.dispose();
          selectionRef.current.ring = null;
        }
        deletePoint.mesh.material.dispose();
        deletePoint.mesh.geometry.dispose();
        pathPointsRef.current = pathPointsRef.current.filter(
          (m) => m.userData.idx !== deletePoint.idx
        );
        linesRef.current = linesRef.current.filter((line) => {
          if (
            line.userData.startPointId === deletePoint.idx ||
            line.userData.endPointId === deletePoint.idx
          ) {
            scene.remove(line);
            line.geometry.dispose();
            line.material.dispose();
            return false;
          }
          return true;
        });
      }
    }
  }, [deletePoint, scene]); // 선 생성 (Line2 사용)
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
  }; // 마우스 이벤트 (점/선 선택)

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

      if (event.button === 2) {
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
          console.log("Line selected:", selectedLine.userData.uuid);
          return;
        }

        const selectedPointInfo = selectPoint(mouse);
        if (selectedPointInfo) {
          selectedDrawRing(selectedPointInfo.mesh.position);
          setSelectedPoint({
            ...points.find((point) => point.idx === selectedPointInfo.idx),
          } as Ipp);
          setSelectedLine(null);
          setMousePosition({
            x: event.clientX,
            y: event.clientY,
            idx: selectedPointInfo.idx,
          });
          console.log("Point selected:", selectedPointInfo.idx);
        } else {
          setSelectedPoint(null);
          setSelectedLine(null);
          if (selectionRef.current.ring) {
            scene.remove(selectionRef.current.ring);
            selectionRef.current.ring.geometry.dispose();
            selectionRef.current.ring.material.dispose();
            selectionRef.current.ring = null;
          }
        }
        return;
      }

      if (event.button === 0) {
        const selectedPointInfo = selectPoint(mouse);
        if (selectedPointInfo) {
          isDragging.current = true;
          gl.domElement.style.cursor = "grabbing";
          console.log("Dragging started for point:", selectedPointInfo.idx);
          selectedPointRef.current =
            points.find((point) => point.idx === selectedPointInfo.idx) || null;
        } else {
          console.log("Drawing new point at:", position);
          drawLineFromPoint(position, scene, gl, camera, (result) => {
            const { points: linePoints, angle, angleRad } = result;
            const mesh = createPointMesh(linePoints[0]);

            scene.add(mesh);
            pathPointsRef.current.push(mesh);

            const arrow = createArrow(linePoints[0], angleRad);
            scene.add(arrow);
            arrowsRef.current.push(arrow);
            mesh.userData.arrow = arrow;

            setPoints([
              ...points,
              {
                position: linePoints[0],
                idx: mesh.uuid,
                angle: angle,
                color: "",
                name: "",
                children: [arrow.uuid as string],
                params: [{ key: "", val: "" }],
                mesh: mesh,
              },
            ]);
          });
        }
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isDragging.current && event.button === 0) {
        gl.domElement.style.cursor = "default";
        console.log("Dragging ended");
      }
      isDragging.current = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete") {
        if (selectedLine) {
          scene.remove(selectedLine);
          linesRef.current = linesRef.current.filter(
            (line) => line.userData.uuid !== selectedLine.userData.uuid
          );
          setSelectedLine(null);
          if (selectionRef.current.ring) {
            scene.remove(selectionRef.current.ring);
            selectionRef.current.ring.geometry.dispose();
            selectionRef.current.ring.material.dispose();
            selectionRef.current.ring = null;
          }
          console.log("Line deleted:", selectedLine.userData.uuid);
          return;
        }

        if (selectedPoint?.idx) {
          setPoints((prev) =>
            prev.filter((point) => point.idx !== selectedPoint.idx)
          );
          const mesh = pathPointsRef.current.find(
            (m) => m.userData.idx === selectedPoint.idx
          );
          if (mesh) {
            scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
            pathPointsRef.current = pathPointsRef.current.filter(
              (m) => m.userData.idx !== selectedPoint.idx
            );
          }
          const arrow = arrowsRef.current.find(
            (a) => a.userData.pointIdx === selectedPoint.idx
          );
          if (arrow) {
            scene.remove(arrow);
            arrow.geometry?.dispose();
            arrow.material?.dispose();
            arrowsRef.current = arrowsRef.current.filter((a) => a !== arrow);
          }
          if (selectionRef.current.ring) {
            scene.remove(selectionRef.current.ring);
            selectionRef.current.ring.geometry.dispose();
            selectionRef.current.ring.material.dispose();
            selectionRef.current.ring = null;
          }

          linesRef.current = linesRef.current.filter((line) => {
            if (
              line.userData.startPointId === selectedPoint.idx ||
              line.userData.endPointId === selectedPoint.idx
            ) {
              scene.remove(line);
              line.geometry.dispose();
              line.material.dispose();
              return false;
            }
            return true;
          });
          setSelectedPoint(null);
        }
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.addEventListener("keydown", handleKeyDown);
    };
  }, [points, setPoints, setSelectedPoint, setSelectedLine, setMousePosition]);

  useEffect(() => {
    selectedPointRef.current = selectedPoint;
  }, [selectedPoint]);
  // 선그리기
  useEffect(() => {
    const handleDown = (event: MouseEvent) => {
      if (mode === "line") {
        if (
          event.target instanceof HTMLElement &&
          (event.target.id === "_i" || event.target.id === "_ii")
        ) {
          lineModeRef.current = true;
          console.log(mode);
          if (mode === "point") {
            drawLineBetweenPointsDynamic(
              selectedPointRef.current?.position,
              (line) => {
                console.log("Line completed:", line.userData.uuid);
              }
            );
          }
        }
      }
    };
    const handleUp = () => {
      lineModeRef.current = false;
    };
    document.addEventListener("mousedown", handleDown);
    document.addEventListener("mouseup", handleUp);

    return () => {
      document.removeEventListener("mousedown", handleDown);
      document.removeEventListener("mouseup", handleUp);
    };
  }, []);
  useEffect(() => {
    if (currentAngle) {
      const cag = scene.children.find(
        (circle) => currentAngle.mesh.userData.arrow.uuid === circle.uuid
      );
      if (cag) {
        cag.rotation.z = (((currentAngle.angle - 90) % 360) * Math.PI) / 180;
      }
    }
  }, [currentAngle, scene]);

  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({
      color: cc.dot || 0x0000ff, // 기본값으로 파란색
      side: THREE.DoubleSide,
      transparent: false, // 투명 비활성화
      depthTest: true,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 0); // z=0
    mesh.userData = { position, idx: v4() };
    mesh.layers.set(0); // 기본 레이어
    console.log("Point mesh created:", mesh);
    return mesh;
  };

  const createArrow = (position: THREE.Vector2, angleRad: number) => {
    const direction = new THREE.Vector3(
      Math.cos(angleRad),
      Math.sin(angleRad),
      0
    ).normalize();
    const origin = new THREE.Vector3(position.x, position.y, 1.1);
    const length = 0.5;
    const arrow = new THREE.ArrowHelper(
      direction,
      origin,
      length,
      cc.arrow,
      0.2,
      0.1
    );
    arrow.userData = { pointIdx: position.idx };
    arrow.layers.enableAll();
    return arrow;
  };
  const createSelectionRing = (position: THREE.Vector2) => {
    const radius = 0.8;
    const thickness = 0.1; // 굵기 조절 (0.05~0.2)
    const segments = 128; // 부드러운 원
    const geometry = new THREE.RingGeometry(
      radius - thickness / 2,
      radius + thickness / 2,
      segments
    ); // UV 좌표 조정: 원주 방향(각도)을 따라 점선 매핑
    const uvAttribute = geometry.attributes.uv;
    const uvArray = uvAttribute.array;
    for (let i = 0; i < uvArray.length; i += 2) {
      const vertexIndex = Math.floor(i / 2);
      const theta = ((vertexIndex % segments) / segments) * Math.PI * 2;
      uvArray[i] = theta / (Math.PI * 2); // 원주 방향 (0~1)
      uvArray[i + 1] = vertexIndex < segments ? 0 : 1; // 내/외곽 반지름
    }
    uvAttribute.needsUpdate = true;

    const material = new THREE.MeshBasicMaterial({
      color: 0xffff00,
      side: THREE.DoubleSide,
      transparent: true,
      map: createDashedTexture(),
      alphaTest: 0.5, // 투명 부분 제거
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 1.0);
    mesh.layers.set(0);
    mesh.visible = true;
    scene.add(mesh);
    console.log("Mesh dashed ring created:", {
      uuid: mesh.uuid,
      visible: mesh.visible,
      inScene: scene.children.includes(mesh),
      thickness: thickness,
    });
    return mesh;
  };
  const createDashedTexture = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 256; // 고해상도
    canvas.height = 16;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "white";
    const segments = 32; // 점선 개수
    const dashFraction = 0.5; // 점선 비율
    for (let i = 0; i < segments; i += 2) {
      const startX = (i / segments) * canvas.width;
      const endX = ((i + dashFraction) / segments) * canvas.width;
      ctx.fillRect(startX, 0, endX - startX, canvas.height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping; // 원주 방향 반복
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.repeat.set(1, 1); // 단일 반복
    texture.needsUpdate = true;
    return texture;
  };
  const selectedDrawRing = (position: THREE.Vector3) => {
    if (selectionRef.current.ring) {
      scene.remove(selectionRef.current.ring);
      selectionRef.current.ring.geometry.dispose();
      selectionRef.current.ring.material.dispose();
    }
    const ring = createSelectionRing(new THREE.Vector2(position.x, position.y));
    scene.add(ring);
    selectionRef.current.ring = ring;
  };
  useFrame((state, delta) => {
    if (selectionRef.current.ring) {
      selectionRef.current.ring.rotation.z += delta * 2;
      const material = selectionRef.current.ring.material as LineMaterial;
      material.dashOffset -= delta * 0.5;
      // material.opacity = 1.0;
      material.needsUpdate = true;
      selectionRef.current.ring.geometry.attributes.position.needsUpdate = true;
    }
    console.log(
      "Scene lines:",
      linesRef.current.length,
      "Scene objects:",
      scene.children.length
    );
  });
  return null;
};
export default PathDrawing;
