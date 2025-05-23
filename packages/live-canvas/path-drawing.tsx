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
  const [isDragging, setIsDragging] = useState(false);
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
        const selectedPoint = selectPoint(mouse);
        console.log(selectedPoint);
        setSelectedPointIndex(selectedPoint ? selectedPoint.index : null);
        return;
      }

      if (event.button === 0) {
        // 좌클릭: 드래그 또는 새 점 추가
        const clickedPoint = selectPoint(mouse);
        console.log(
          "Left click: clickedPoint=",
          clickedPoint,
          "selectedIndex=",
          selectedPointIndexRef.current
        ); // 디버깅
        if (
          clickedPoint &&
          clickedPoint.index === selectedPointIndexRef.current
        ) {
          setIsDragging(true);
          gl.domElement.style.cursor = "grabbing";
          console.log("Drag started"); // 디버깅
          console.log(selectedPointIndexRef.current);
          const position = getMousePosition(event);
          setPoints(
            points.map((_, idx) => {
              if (idx === selectedPointIndexRef.current) {
                return position;
              }
              return _;
            })
          );
        } else {
          const position = getMousePosition(event);
          setPoints((prev) => [...prev, position]);
          setSelectedPointIndex(null);
        }
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (!isDragging || selectedPointIndexRef.current === null) {
        return;
      }
      console.log("Dragging: selectedIndex=", selectedPointIndexRef.current); // 디버깅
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
        setIsDragging(false);
        gl.domElement.style.cursor = "default";
        console.log("Drag ended"); // 디버깅

        setSelectedPointIndex(null);
        selectedPointIndexRef.current = null;
      }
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
