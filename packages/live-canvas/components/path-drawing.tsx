import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree, Vector2, useFrame, Vector3 } from "@react-three/fiber";
import {
  PathListAtom,
  SelectedPath,
  Ipp,
  CurrentAngleAtom,
  DeletePointAtom,
  MousePositionAtom,
} from "../state/path-persist";
import { useAtom } from "jotai";
import { v4 } from "uuid";
import { ccc } from "../state/color-config";

const PathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const linesRef = useRef<THREE.Mesh[]>([]);
  const arrowsRef = useRef<THREE.ArrowHelper[]>([]);
  const selectionRef = useRef<{
    ring: THREE.Line | null; // Line으로 변경
    border: THREE.Mesh | null;
  }>({
    ring: null,
    border: null,
  });

  const [points, setPoints] = useAtom(PathListAtom);
  const isDragging = useRef(false);
  const selectedPointRef = useRef<Ipp | null>(null);
  const [selectedPoint, setSelectedPoint] = useAtom<Ipp | null>(SelectedPath);
  const [currentAngle, setCurrentAngle] = useAtom(CurrentAngleAtom);
  const [cc] = useAtom(ccc);
  const [deletePoint] = useAtom(DeletePointAtom);
  const [mousePosition, setMousePosition] = useAtom(MousePositionAtom);

  const lineModeRef = useRef(false);
  const currentLineRef = useRef<THREE.TubeGeometry | null>(null);
  const lineMeshRef = useRef<THREE.Mesh | null>(null);

  // 카메라 설정
  // useEffect(() => {
  //   camera.near = 0.1;
  //   camera.far = 1000;
  //   camera.updateProjectionMatrix();
  //   console.log("Camera initialized:", { near: camera.near, far: camera.far });
  // }, [camera]);

  const drawLineBetweenPointsDynamic = (
    startPoint: THREE.Vector2,
    onComplete: (line: THREE.Mesh) => void
  ) => {
    const getMousePosition = (event: MouseEvent) => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.01);
      const intersect = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        return new THREE.Vector2(intersect.x, intersect.y);
      }
      return new THREE.Vector2(startPoint.x, startPoint.y);
    };

    const createTubeGeometry = (start: THREE.Vector2, end: THREE.Vector2) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(start.x, start.y, 0.02),
        new THREE.Vector3(end.x, end.y, 0.02),
      ]);
      return new THREE.TubeGeometry(curve, 20, 0.05, 8, false);
    };

    let geometry = createTubeGeometry(startPoint, startPoint);
    const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
    lineMeshRef.current = new THREE.Mesh(geometry, material);
    currentLineRef.current = geometry;
    scene.add(lineMeshRef.current);
    console.log("Dynamic line mesh added:", lineMeshRef.current);

    const handleMouseMove = (event: MouseEvent) => {
      if (
        lineModeRef.current &&
        lineMeshRef.current &&
        currentLineRef.current
      ) {
        const endPoint = getMousePosition(event);
        if (isNaN(endPoint.x) || isNaN(endPoint.y)) {
          console.warn("Invalid endpoint:", { ...endPoint });
          return;
        }
        currentLineRef.current.dispose();
        const newGeometry = createTubeGeometry(startPoint, {
          ...endPoint,
          z: 0.02,
        });
        lineMeshRef.current.geometry = newGeometry;
        currentLineRef.current = newGeometry;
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
          console.log("Dropped on point:", selectedPointInfo.mesh);
          console.log(selectedPointRef.current);

          const geometry = createTubeGeometry(
            new THREE.Vector3(
              selectedPointRef.current.mesh.position.x,
              selectedPointRef.current.mesh.position.y,
              0.02
            ),
            new THREE.Vector3(
              selectedPointInfo.mesh.position.x,
              selectedPointInfo.mesh.position.y,
              0.02
            )
          );
          const material = new THREE.MeshBasicMaterial({ color: 0xff0000 });
          const reallineMesh = new THREE.Mesh(geometry, material);
          reallineMesh.userData = {
            startPointId: selectedPointRef.current.idx,
            endPointId: selectedPointInfo.mesh.uuid,
          };
          scene.add(reallineMesh);
          linesRef.current.push(reallineMesh);

          onComplete(reallineMesh);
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
  };

  // 점 이동 시 선 업데이트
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
                  position: { x: position.x, y: position.y, z: 0.01 },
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
          selectedMesh.position.set(position.x, position.y, 0.02);
          if (selectedArrow) {
            selectedArrow.position.set(position.x, position.y, 0.02);
          }
          if (selectionRef.current.ring) {
            selectionRef.current.ring.position.set(
              position.x,
              position.y,
              0.02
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

            const startPos = new THREE.Vector3(
              startMesh.position.x,
              startMesh.position.y,
              -0.02
            );
            const endPos = new THREE.Vector3(
              endMesh.position.x,
              endMesh.position.y,
              -0.02
            );
            if (isNaN(startPos.x) || isNaN(endPos.x)) {
              console.warn("Invalid positions:", { startPos, endPos });
              return;
            }

            line.geometry.dispose();
            const newGeometry = new THREE.TubeGeometry(
              new THREE.CatmullRomCurve3([
                new THREE.Vector3(startPos.x, startPos.y, -0.02),
                new THREE.Vector3(endPos.x, endPos.y, -0.02),
              ]),
              20,
              0.05,
              8,
              false
            );
            line.geometry = newGeometry;
          });
        }
      });
    };

    document.addEventListener("mousemove", handleMouseMove);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [points, setPoints]);

  // 점 삭제 시 연결된 선 제거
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
  }, [deletePoint]);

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
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.userData = { isLine: true };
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

    lineGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const getMousePosition = (event: MouseEvent) => {
      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      const mouse = new THREE.Vector2();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(mouse, camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 2), 0.01);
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
      lineGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(newPositions, 3)
      );
      lineGeometry.attributes.position.needsUpdate = true;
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
      circleGeometry.dispose();
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);
  };

  const getMousePosition = (event: MouseEvent) => {
    const canvas = gl.domElement;
    const rect = canvas.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0.01);
    const intersect = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, intersect)) {
      return new THREE.Vector2(intersect.x, intersect.y);
    }
    return new THREE.Vector2(0, 0);
  };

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
      const selectedPointInfo = selectPoint(mouse);

      console.log("MouseDown:", { position, selectedPointInfo });

      if (event.button === 2) {
        console.log(selectedPointInfo);
        if (selectedPointInfo) {
          selectedDrawRing(selectedPointInfo.mesh.position);
          setSelectedPoint({
            ...points.find((point) => point.idx === selectedPointInfo.idx),
          });
          setMousePosition({
            x: event.clientX,
            y: event.clientY,
            idx: selectedPointInfo.idx,
          });
        } else {
          setSelectedPoint(null);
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
        if (selectedPointInfo) {
          isDragging.current = true;
          gl.domElement.style.cursor = "grabbing";
          console.log("Dragging started for point:", selectedPointInfo.idx);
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
      if (event.key === "Delete" && selectedPoint?.idx) {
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
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [points]);

  useEffect(() => {
    selectedPointRef.current = selectedPoint;
  }, [selectedPoint]);

  useEffect(() => {
    const handleDown = (event) => {
      if (event.target.id === "_i" || event.target.id === "_ii") {
        lineModeRef.current = true;
        console.log("spi");
        drawLineBetweenPointsDynamic(
          selectedPointRef.current?.position,
          (line) => {
            console.log(line);
          }
        );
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
  }, [currentAngle]);

  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({
      color: cc.dot,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 1);
    mesh.userData = { position, idx: v4() };
    mesh.layers.set(4);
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
    return arrow;
  };

  useFrame((state, delta) => {
    if (selectionRef.current.ring) {
      // 회전 애니메이션
      selectionRef.current.ring.rotation.z += delta * 2; // 속도 조절
      // 점선 이동 애니메이션
      const material = selectionRef.current.ring
        .material as THREE.LineDashedMaterial;
      material.dashOffset -= delta * 0.5; // 점선 이동 속도
      // 깜빡임 효과
      material.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 4) * 0.2; // 0.4 ~ 0.8
      // console.log("Selection ring animated:", material.dashOffset);
    }
  });

  const createSelectionRing = (position: THREE.Vector2) => {
    const radius = 0.8;
    const segments = 32;
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      points.push(
        new THREE.Vector3(
          Math.cos(theta) * radius,
          Math.sin(theta) * radius,
          -0.01
        )
      );
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineDashedMaterial({
      color: cc.dot,
      linewidth: 13,
      scale: 2,
      dashSize: 0.1,
      gapSize: 0.1,
      transparent: true,
      opacity: 0.6,
    });
    const mesh = new THREE.Line(geometry, material);
    mesh.computeLineDistances(); // 점선 계산
    mesh.position.set(position.x, position.y, -0.01);
    console.log("Selection ring created:", mesh);
    return mesh;
  };

  const selectedDrawRing = (position: Vector3) => {
    if (selectionRef.current.ring) {
      scene.remove(selectionRef.current.ring);
      selectionRef.current.ring.geometry.dispose();
      selectionRef.current.ring.material.dispose();
    }

    const ring = createSelectionRing(position);
    scene.add(ring);
    selectionRef.current.ring = ring;
  };

  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.set(4);
    raycaster.params.Mesh.threshold = 0.5;
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const idx = mesh.uuid as string;
      if (idx) {
        return { idx, mesh };
      }
    }
    return null;
  };

  return null;
};

export default PathDrawing;
