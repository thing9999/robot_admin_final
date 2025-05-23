import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const PathDrawing = () => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const selectionRef = useRef<{
    ring: THREE.Mesh | null;
    border: THREE.Mesh | null;
  }>({
    ring: null,
    border: null,
  });
  const [points, setPoints] = useState<THREE.Vector2[]>([]);
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(
    null
  );
  const [isDragging, setIsDragging] = useState(false); // 드래그 상태 추가
  const selectedPointIndexRef = useRef(selectedPointIndex);

  // selectedPointIndexRef 업데이트
  useEffect(() => {
    selectedPointIndexRef.current = selectedPointIndex;
  }, [selectedPointIndex]);

  // 렌더러와 카메라 크기 동기화
  useEffect(() => {
    const resizeRenderer = () => {
      const width = gl.domElement.clientWidth;
      const height = gl.domElement.clientHeight;
      gl.setSize(width, height, false);
      gl.setPixelRatio(window.devicePixelRatio);
      if (camera instanceof THREE.PerspectiveCamera) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      } else if (camera instanceof THREE.OrthographicCamera) {
        const aspect = width / height;
        const frustumSize = 10;
        camera.left = -frustumSize * aspect;
        camera.right = frustumSize * aspect;
        camera.top = frustumSize;
        camera.bottom = -frustumSize;
        camera.updateProjectionMatrix();
      }
    };
    resizeRenderer();
    window.addEventListener("resize", resizeRenderer);
    return () => window.removeEventListener("resize", resizeRenderer);
  }, [gl, camera]);

  // 포인트 생성 (평면 원)
  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(1.0, 32); // 반지름 1.0
    const material = new THREE.MeshBasicMaterial({
      color: 0x00ff00, // 녹색
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.01, position.y);
    mesh.rotation.x = -Math.PI / 2; // 카메라를 향하도록 (xz 평면)
    mesh.userData = { position }; // 위치 정보 저장
    mesh.layers.set(4);
    return mesh;
  };

  // 반투명 선택 원 생성
  const createSelectionRing = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(2, 32); // 반지름 2.0
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff, // 흰색
      transparent: true,
      opacity: 0.6, // 반투명
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.02, position.y); // 점 위에 약간 띄움
    mesh.rotation.x = -Math.PI / 2; // 카메라를 향하도록
    return mesh;
  };

  // 선택 원 보더 생성 (RingGeometry, 정면 원형)
  const createSelectionBorder = (position: THREE.Vector2) => {
    const geometry = new THREE.RingGeometry(3, 3.1, 32); // 내부 3.0, 외부 3.1
    const material = new THREE.MeshBasicMaterial({
      color: 0x000000, // 검은색
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.03, position.y); // 반투명 원 위에 띄움
    mesh.rotation.x = -Math.PI / 2; // 카메라를 향하도록
    return mesh;
  };

  // 마우스 위치 계산
  const getMousePosition = (event: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    const mouse = new THREE.Vector2();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersect = new THREE.Vector3();
    raycaster.ray.intersectPlane(plane, intersect);
    return new THREE.Vector2(intersect.x, intersect.z);
  };

  // 포인트 선택
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.set(4);
    raycaster.params.Mesh.threshold = 0.5; // 클릭 영역 여유롭게
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const index = pathPointsRef.current.indexOf(mesh);
      if (index >= 0) {
        console.log(`Selecting point ${index}`); // 디버깅
        return { index, mesh };
      }
    }
    console.log("No point selected"); // 디버깅
    return null;
  };

  // 선택 원과 보더 렌더링
  useEffect(() => {
    // 기존 선택 원과 보더 제거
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

    // 선택된 점에 반투명 원과 보더 추가
    if (
      selectedPointIndex !== null &&
      pathPointsRef.current[selectedPointIndex]
    ) {
      const selectedMesh = pathPointsRef.current[selectedPointIndex];
      const position = selectedMesh.userData.position as THREE.Vector2;
      const ring = createSelectionRing(position);
      const border = createSelectionBorder(position);
      scene.add(ring);
      scene.add(border);
      selectionRef.current = { ring, border };
    }
  }, [selectedPointIndex, scene]);

  // 포인트 렌더링
  useEffect(() => {
    console.log("Rendering points, count:", points.length); // 디버깅
    // 기존 점 제거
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

    // 점 렌더링
    points.forEach((point) => {
      const mesh = createPointMesh(point);
      scene.add(mesh);
      pathPointsRef.current.push(mesh);
    });
  }, [points, scene]);

  useEffect(() => {
    selectedPointIndexRef.current = selectedPointIndex;
  }, [selectedPointIndex]);

  // 클릭 및 키보드 이벤트
  useEffect(() => {
    gl.domElement.tabIndex = 0;
    gl.domElement.focus();

    const handleMouseDown = (event: MouseEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        console.log("Modifier key detected, ignoring click"); // 디버깅
        return;
      }
      event.preventDefault();
      console.log(`Mouse button: ${event.button}`); // 디버깅
      const mouse = new THREE.Vector2(
        ((event.clientX - gl.domElement.getBoundingClientRect().left) /
          gl.domElement.width) *
          2 -
          1,
        -(
          (event.clientY - gl.domElement.getBoundingClientRect().top) /
          gl.domElement.height
        ) *
          2 +
          1
      );

      if (event.button === 2) {
        // 우클릭: 점 선택
        console.log("Right-click detected"); // 디버깅
        const selectedPoint = selectPoint(mouse);
        console.log(
          "Points before right-click:",
          points.length,
          "Selected index:",
          selectedPoint?.index
        ); // 디버깅
        if (selectedPoint) {
          setSelectedPointIndex(selectedPoint.index);
          console.log(
            `Selected point ${selectedPoint.index} at position: (${(
              selectedPoint.mesh.userData.position as THREE.Vector2
            ).x.toFixed(
              2
            )}, ${(selectedPoint.mesh.userData.position as THREE.Vector2).y.toFixed(2)})`
          );
        } else {
          setSelectedPointIndex(null); // 선택 해제
        }
        console.log("Points after right-click:", points.length); // 디버깅
        return;
      }

      if (event.button === 0) {
        // 좌클릭: 드래그 시작 또는 새 점 추가
        console.log("Left-click detected"); // 디버깅
        const clickedPoint = selectPoint(mouse);
        if (
          clickedPoint &&
          clickedPoint.index === selectedPointIndexRef.current
        ) {
          // 선택된 점 클릭 시 드래그 시작
          setIsDragging(true);
        } else {
          // 선택되지 않은 점 또는 빈 공간 클릭 시 새 점 추가
          const position = getMousePosition(event);
          setPoints((prev) => [...prev, position]);
        }
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging || selectedPointIndexRef.current === null) {
        return;
      }
      const position = getMousePosition(event);
      setPoints((prev) =>
        prev.map((point, i) =>
          i === selectedPointIndexRef.current ? position : point
        )
      );
      // 선택된 점의 메쉬 위치 업데이트
      if (pathPointsRef.current[selectedPointIndexRef.current]) {
        pathPointsRef.current[selectedPointIndexRef.current].position.set(
          position.x,
          0.01,
          position.y
        );
        pathPointsRef.current[selectedPointIndexRef.current].userData.position =
          position;
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      //   console.log(`Key pressed: ${event.key}, selected: ${selectedPointIndex}`); // 디버깅
      //   console.log(selectedPointIndexRef);
      if (event.key === "Delete" && selectedPointIndexRef.current !== null) {
        console.log(`Deleting point ${selectedPointIndexRef.current}`); // 디버깅
        setPoints((prev) => {
          const newPoints = prev.filter(
            (_, i) => i !== selectedPointIndexRef.current
          );
          console.log("Points after deletion:", newPoints.length); // 디버깅
          return newPoints;
        });
        setSelectedPointIndex(null); // 선택 해제
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("contextmenu", (e) => e.preventDefault());
    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("contextmenu", (e) =>
        e.preventDefault()
      );
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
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
          selectionRef.current.ring.material.forEach((mat) => mat.dispose());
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
