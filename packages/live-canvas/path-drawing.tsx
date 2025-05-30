import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import {
  PathMenuAtom,
  PathMenuToggle,
  PathListAtom,
  SelectedPath,
} from "./state/path-persist";
import { useAtom } from "jotai";
import { v4 } from "uuid";

const PathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const selectionRef = useRef<{
    ring: THREE.Mesh | null;
    border: THREE.Mesh | null;
  }>({
    ring: null,
    border: null,
  });
  const [points, setPoints] = useAtom<THREE.Vector2[]>(PathListAtom);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false);
  const leftMouseStatus = useRef(false);
  const selectedPointIndexRef = useRef(selectedPointIndex);
  const [isDrawLine, setIsDrawLine] = useState(false);
  const lineDrawRef = useRef(false);
  const [selectedPoint, setSelectedPoint] = useAtom(SelectedPath);
  const [pathMenuInfo, setPathMenuInfo] = useAtom(PathMenuAtom);
  const [pathToggle, setPathToggle] = useAtom(PathMenuToggle);

  // 선 그리기 함수 정의
  const drawLineFromPoint = (
    startPoint: THREE.Vector2,
    scene: THREE.Scene,
    gl: THREE.WebGLRenderer,
    camera: THREE.Camera,
    onComplete?: (result: { points: THREE.Vector2[]; angle: number }) => void
  ) => {
    setIsDrawLine(true);
    lineDrawRef.current = true;
    const lineGeometry = new THREE.BufferGeometry();
    const lineMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 }); // 빨간색 선
    const line = new THREE.Line(lineGeometry, lineMaterial);
    line.userData = { isLine: true }; // 고유 식별자 추가
    scene.add(line);

    const points: THREE.Vector2[] = [startPoint.clone()];
    const positions = new Float32Array([startPoint.x, 0.02, startPoint.y]);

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
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const intersect = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        return new THREE.Vector2(intersect.x, intersect.z);
      }
      return new THREE.Vector2(0, 0);
    };

    const handleMouseMove = (event: MouseEvent) => {
      const position = getMousePosition(event);
      points[1] = position; // 끝점 업데이트
      const newPositions = new Float32Array([
        points[0].x,
        0.02,
        points[0].y,
        points[1].x,
        0.02,
        points[1].y,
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
        // 각도 계산
        const deltaX = points[1].x - points[0].x;
        const deltaY = points[1].y - points[0].y;
        let angleRad = Math.atan2(deltaY, deltaX);
        let angleDeg = (angleRad * 180) / Math.PI;
        if (angleDeg < 0) angleDeg += 360; // 0~360 범위
        const angle = Math.floor(angleDeg); // 소수점 버림

        onComplete({ points, angle }); // 점 배열과 각도 반환
      }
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
  // selectedPointIndexRef 업데이트
  useEffect(() => {
    selectedPointIndexRef.current = selectedPointIndex;

    setSelectedPoint(
      selectedPointIndex !== null && {
        idx: selectedPointIndex,
        ...points[selectedPointIndex],
      }
    );
  }, [selectedPointIndex]);

  useEffect(() => {
    const resizeRenderer = () => {
      const canvas = gl.domElement;
      const container = canvas.parentElement;
      if (!container) return;

      const width = container.clientWidth;
      const height = container.clientHeight;
      gl.setSize(width, height, false);
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      if (camera instanceof THREE.PerspectiveCamera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      } else if (camera instanceof THREE.OrthographicCamera) {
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

  // 포인트 생성
  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(1.0, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ff00,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.01, position.y);
    mesh.rotation.x = -Math.PI / 2;
    mesh.userData = { position };
    mesh.layers.set(4);
    return mesh;
  };

  // 반투명 선택 원 생성
  const createSelectionRing = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(2, 32);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, -0.1, position.y);
    mesh.rotation.x = -Math.PI / 2;
    return mesh;
  };

  const getMousePosition = (event: MouseEvent) => {
    const canvas = gl.domElement;
    const rect = canvas.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersect = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, intersect)) {
      return new THREE.Vector2(intersect.x, intersect.z);
    }
    return new THREE.Vector2(0, 0);
  };

  // 포인트 선택
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.set(4);
    raycaster.params.Mesh.threshold = 0.5;
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const index = pathPointsRef.current.indexOf(mesh);
      if (index >= 0) {
        return { index, mesh };
      }
    }
    return null;
  };

  // 선택 원 렌더링
  useEffect(() => {
    if (selectionRef.current.ring) {
      scene.remove(selectionRef.current.ring);
      selectionRef.current.ring.geometry.dispose();
      if (Array.isArray(selectionRef.current.ring.material)) {
        selectionRef.current.ring.material.forEach((mat) => mat.dispose());
      } else {
        selectionRef.current.ring.material.dispose();
      }
    }
    if (selectionRef.current.border) {
      scene.remove(selectionRef.current.border);
      selectionRef.current.border.geometry.dispose();
      if (Array.isArray(selectionRef.current.border.material)) {
        selectionRef.current.border.material.forEach((mat) => mat.dispose());
      } else {
        selectionRef.current.border.material.dispose();
      }
    }
    selectionRef.current = { ring: null, border: null };

    if (
      selectedPointIndex !== null &&
      pathPointsRef.current[selectedPointIndex]
    ) {
      const selectedMesh = pathPointsRef.current[selectedPointIndex];
      const position = selectedMesh.userData.position as THREE.Vector2;
      const ring = createSelectionRing(position);
      scene.add(ring);
      selectionRef.current = { ring, border: null };
    }
  }, [selectedPointIndex, scene]);

  // 포인트 렌더링
  useEffect(() => {
    pathPointsRef.current.forEach((mesh) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((mat) => mat.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    pathPointsRef.current = [];

    points.forEach((point) => {
      const mesh = createPointMesh(point);
      scene.add(mesh);
      pathPointsRef.current.push(mesh);
    });
  }, [points, scene]);

  useEffect(() => {
    console.log("idl", lineDrawRef);
  }, [lineDrawRef]);

  // 클릭 및 키보드 이벤트
  useEffect(() => {
    gl.domElement.tabIndex = 0;
    gl.domElement.focus();
    gl.domElement.style.cursor = "default";

    const handleMouseDown = (event: MouseEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }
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
        // 우클릭: 점 선택
        const selectedPoint = selectPoint(mouse);
        setSelectedPointIndex(selectedPoint ? selectedPoint.index : null);
        return;
      }

      if (event.button === 0) {
        // if (lineDrawRef.current === false) {
        const startPoint = new THREE.Vector2(position.x, position.y); // 원하는 시작점

        // 좌클릭: 드래그 또는 새 점 추가
        const clickedPoint = selectPoint(mouse);
        if (
          clickedPoint &&
          clickedPoint.index === selectedPointIndexRef.current
        ) {
          setIsDragging(true);
          gl.domElement.style.cursor = "grabbing";
          setPoints(
            points.map((_, idx) => {
              if (idx === selectedPointIndexRef.current) {
                return { ...position, idx: v4() };
              }
              return _;
            })
          );
        } else {
          drawLineFromPoint(startPoint, scene, gl, camera, (linePoints) => {
            lineDrawRef.current = false;
            console.log(linePoints);
            setPoints((prev) => [
              ...prev,
              { ...position, idx: v4(), angle: linePoints.angle },
            ]);
          });
          setSelectedPointIndex(null);
        }
      }
      // }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isDragging === false) return;

      if (selectedPointIndexRef.current === null) {
        return;
      }

      const position = getMousePosition(event);

      setPoints((prev) =>
        prev.map((point, i) =>
          i === selectedPointIndexRef.current ? position : point
        )
      );

      if (pathPointsRef.current[selectedPointIndexRef.current]) {
        pathPointsRef.current[selectedPointIndexRef.current].position.set(
          position.x,
          0.01,
          position.y
        );
        pathPointsRef.current[selectedPointIndexRef.current].userData.position =
          position;
        if (selectionRef.current.ring) {
          selectionRef.current.ring.position.set(position.x, -0.1, position.y);
        }
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isDragging && event.button === 0) {
        gl.domElement.style.cursor = "default";
        console.log("Drag ended"); // 디버깅
      }

      if (event.button === 0) {
      }

      if (event.button !== 2) {
        setSelectedPointIndex(null);
        selectedPointIndexRef.current = null;
      }
      setIsDragging(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Delete" && selectedPointIndexRef.current !== null) {
        setPoints((prev) =>
          prev.filter((_, i) => i !== selectedPointIndexRef.current)
        );
        setSelectedPointIndex(null);
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
    document.addEventListener("mousemove", handleMouseMove); // document로 변경
    document.addEventListener("mouseup", handleMouseUp); // document로 변경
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
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => mat.dispose());
        } else {
          mesh.material.dispose();
        }
      });
      if (selectionRef.current.ring) {
        scene.remove(selectionRef.current.ring);
        selectionRef.current.ring.geometry.dispose();
        if (Array.isArray(selectionRef.current.ring.material)) {
          selectionRef.current.ring.material.forEach((mat) => mat.dispose());
        } else {
          selectionRef.current.ring.material.dispose();
        }
      }
      if (selectionRef.current.border) {
        scene.remove(selectionRef.current.border);
        selectionRef.current.border.geometry.dispose();
        if (Array.isArray(selectionRef.current.border.material)) {
          selectionRef.current.border.material.forEach((mat) => mat.dispose());
        } else {
          selectionRef.current.border.material.dispose();
        }
      }
      pathPointsRef.current = [];
      selectionRef.current = { ring: null, border: null };
    };
  }, [camera, gl, scene, points]);

  return null;
};

export default PathDrawing;
