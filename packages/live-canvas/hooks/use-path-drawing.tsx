import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { PathListAtom, SelectedPath, Ipp } from "../state/path-persist";
import { useAtom } from "jotai";
import { v4 } from "uuid";

/**
 * 경로 그리기 훅
 * 3D 공간에서 경로를 그리고 관리하는 기능을 제공합니다.
 * @param {Object} params - 훅 매개변수
 * @param {boolean} params.isToggle - 경로 그리기 활성화 상태
 * @returns {Object} 경로 그리기 관련 상태와 함수들
 * @returns {Ipp[]} returns.points - 경로 점들
 * @returns {Ipp} returns.selectedPoint - 선택된 점
 * @returns {boolean} returns.isDragging - 드래그 상태
 * @returns {React.RefObject<THREE.Mesh[]>} returns.pathPointsRef - 경로 점 메시 참조
 * @returns {React.RefObject<{ring: THREE.Mesh | null}>} returns.selectionRef - 선택 링 참조
 * @returns {Function} returns.selectPoint - 점 선택 함수
 * @returns {Function} returns.selectedDrawRing - 선택 링 그리기 함수
 * @returns {Function} returns.handleMouseDown - 마우스 다운 핸들러
 */
export const usePathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const selectionRef = useRef<{ ring: THREE.Mesh | null }>({ ring: null });
  const [points, setPoints] = useAtom(PathListAtom);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPoint, setSelectedPoint] = useAtom<Ipp>(SelectedPath);

  const createPointMesh = (position: THREE.Vector2, idx: string) => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 0.01);
    mesh.userData = { position, idx };
    mesh.layers.set(4);
    return mesh;
  };

  const createSelectionRing = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(0.8, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, -0.1);
    return mesh;
  };

  const selectedDrawRing = (position: THREE.Vector2) => {
    if (selectionRef.current.ring) {
      scene.remove(selectionRef.current.ring);
      selectionRef.current.ring.geometry.dispose();
      selectionRef.current.ring.material.dispose();
    }
    const ring = createSelectionRing(position);
    scene.add(ring);
    selectionRef.current.ring = ring;
  };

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
  };

  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.set(4);
    raycaster.params.Mesh.threshold = 0.5;
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const idx = mesh.userData.idx as string;
      if (idx) {
        return { idx, mesh };
      }
    }
    return null;
  };

  const drawLineFromPoint = (
    startPoint: THREE.Vector2,
    onComplete?: (result: { points: THREE.Vector2[]; angle: number }) => void
  ) => {
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.userData = { isLine: true };
    scene.add(line);

    const points: THREE.Vector2[] = [startPoint.clone()];
    const positions = new Float32Array([startPoint.x, startPoint.y, 0.02]);
    lineGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const handleMouseMove = (event: MouseEvent) => {
      const position = getMousePosition(event);
      points[1] = position;
      const newPositions = new Float32Array([
        points[0].x,
        points[0].y,
        0.02,
        points[1].x,
        points[1].y,
        0.02,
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
        const angle = Math.floor(angleDeg);
        onComplete({ points, angle });
      }
      scene.remove(line);
      lineGeometry.dispose();
      lineMaterial.dispose();
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
      scene.remove(line);
      lineGeometry.dispose();
      lineMaterial.dispose();
    };
  };

  useEffect(() => {
    const resizeRenderer = () => {
      const canvas = gl.domElement;
      const container = canvas.parentElement;
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      gl.setSize(width, height, false);
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      if (camera instanceof THREE.OrthographicCamera) {
        const aspect = width / height;
        const frustumSize = 10;
        camera.left = (-frustumSize * aspect) / 2;
        camera.right = (frustumSize * aspect) / 2;
        camera.top = frustumSize / 2;
        camera.bottom = -frustumSize / 2;
        camera.updateProjectionMatrix();
      }
    };

    resizeRenderer();
    window.addEventListener("resize", resizeRenderer);
    return () => window.removeEventListener("resize", resizeRenderer);
  }, [gl, camera]);

  useEffect(() => {
    gl.domElement.tabIndex = 0;
    gl.domElement.focus();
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

      if (event.button === 2) {
        if (selectedPointInfo) {
          selectedDrawRing(selectedPointInfo.mesh.position);
          setSelectedPoint({
            ...selectedPoint,
            idx: selectedPointInfo.idx,
            x: selectedPointInfo.mesh.position.x,
            y: selectedPointInfo.mesh.position.y,
          });
        } else {
          setSelectedPoint({ idx: "", x: 0, y: 0 }); // 선택 해제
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
        if (selectedPointInfo && selectedPointInfo.idx === selectedPoint.idx) {
          setIsDragging(true);
          gl.domElement.style.cursor = "grabbing";
        } else {
          drawLineFromPoint(position, (linePoints) => {
            const idx = v4();
            const mesh = createPointMesh(linePoints.points[0], idx);
            const distance = linePoints.points[0].distanceTo(
              linePoints.points[1]
            );
            scene.add(mesh);
            pathPointsRef.current.push(mesh);
            setPoints((prev) => [
              ...prev,
              {
                x: position.x,
                y: position.y,
                idx,
                angle: linePoints.angle,
                velocity: distance,
              },
            ]);
            // 새 점 추가 시 선택 상태 초기화
            setSelectedPoint({ idx: "", x: 0, y: 0 });
          });
        }
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging) return;
      const position = getMousePosition(event);
      setPoints((prev) =>
        prev.map((point) =>
          point.idx === selectedPoint.idx
            ? { ...point, x: position.x, y: position.y }
            : point
        )
      );
      const selectedMesh = pathPointsRef.current.find(
        (mesh) => mesh.userData.idx === selectedPoint.idx
      );
      if (selectedMesh) {
        selectedMesh.position.set(position.x, position.y, 0.01);
        selectedMesh.userData.position = position;
        if (selectionRef.current.ring) {
          selectionRef.current.ring.position.set(position.x, position.y, -0.1);
        }
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isDragging && event.button === 0) {
        gl.domElement.style.cursor = "default";
      }
      setIsDragging(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" && selectedPoint.idx) {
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
        setSelectedPoint({ idx: "", x: 0, y: 0 });
        if (selectionRef.current.ring) {
          scene.remove(selectionRef.current.ring);
          selectionRef.current.ring.geometry.dispose();
          selectionRef.current.ring.material.dispose();
          selectionRef.current.ring = null;
        }
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("contextmenu", (e) =>
        e.preventDefault()
      );
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);
      pathPointsRef.current.forEach((mesh) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      if (selectionRef.current.ring) {
        scene.remove(selectionRef.current.ring);
        selectionRef.current.ring.geometry.dispose();
        selectionRef.current.ring.material.dispose();
      }
      pathPointsRef.current = [];
      selectionRef.current.ring = null;
    };
  }, [camera, gl, scene, points]);

  useEffect(() => {
    pathPointsRef.current.forEach((mesh) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    pathPointsRef.current = [];

    points.forEach((point) => {
      const mesh = createPointMesh(
        new THREE.Vector2(point.x, point.y),
        point.idx
      );
      scene.add(mesh);
      pathPointsRef.current.push(mesh);
    });
  }, [points, scene]);

  return {
    points,
    selectedPoint,
    isDragging,
    pathPointsRef,
    selectionRef,
    selectPoint,
    selectedDrawRing,
    handleMouseDown,
  };
};
