import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const PathDrawing = () => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const pathLinesRef = useRef<THREE.Line[]>([]);
  const isDraggingPoint = useRef<{ index: number; mesh: THREE.Mesh } | null>(
    null
  );
  const [points, setPoints] = useState<THREE.Vector2[]>([]);

  // 포인트 시각화 (Mesh)
  const createPointMesh = (
    position: THREE.Vector2,
    index: number,
    totalPoints: number
  ) => {
    const geometry = new THREE.SphereGeometry(0.2, 16, 16);
    let color = 0x00ff00; // 시작점: 녹색
    if (index > 0 && index < totalPoints - 1)
      color = 0x0000ff; // 중간: 파란색
    else if (index === totalPoints - 1 && totalPoints > 1) color = 0xff0000; // 도착점: 빨간색
    const material = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.01, position.y);
    mesh.layers.set(4);
    mesh.renderOrder = 12;
    console.log(
      `Created point mesh at: ${position.x}, ${position.y}, index: ${index}`
    );
    return mesh;
  };

  // 경로 선 생성
  const createPathLine = (start: THREE.Vector2, end: THREE.Vector2) => {
    const geometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      start.x,
      0.01,
      start.y,
      end.x,
      0.01,
      end.y,
    ]);
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));
    const material = new THREE.LineBasicMaterial({
      color: 0x00ffff, // 청록색
      linewidth: 2,
    });
    const line = new THREE.Line(geometry, material);
    line.layers.set(4);
    line.renderOrder = 10;
    return line;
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

  // 포인트 선택 (드래그 시작)
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const index = pathPointsRef.current.indexOf(mesh);
      if (index > 0 && index < points.length - 1) {
        // 중간 포인트만 이동 가능
        return { index, mesh };
      }
    }
    return null;
  };

  // 포인트 및 선 렌더링
  useEffect(() => {
    pathPointsRef.current.forEach((mesh) => {
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    pathLinesRef.current.forEach((line) => {
      scene.remove(line);
      line.geometry.dispose();
      line.material.dispose();
    });
    pathPointsRef.current = [];
    pathLinesRef.current = [];

    points.forEach((point, index) => {
      const mesh = createPointMesh(point, index, points.length);
      scene.add(mesh);
      pathPointsRef.current.push(mesh);
    });

    for (let i = 0; i < points.length - 1; i++) {
      const line = createPathLine(points[i], points[i + 1]);
      scene.add(line);
      pathLinesRef.current.push(line);
    }

    return () => {
      pathPointsRef.current.forEach((mesh) => {
        scene.remove(mesh);
        mesh.geometry.dispose();
        mesh.material.dispose();
      });
      pathLinesRef.current.forEach((line) => {
        scene.remove(line);
        line.geometry.dispose();
        line.material.dispose();
      });
    };
  }, [points, scene]);

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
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

      const selectedPoint = selectPoint(mouse);
      if (selectedPoint) {
        isDraggingPoint.current = selectedPoint;
        return;
      }

      const position = getMousePosition(event);
      setPoints((prev) => [...prev, position]);
      console.log(`Added path point at: ${position.x}, ${position.y}`);
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isDraggingPoint.current) {
        const position = getMousePosition(event);
        const { index, mesh } = isDraggingPoint.current;
        setPoints((prev) => {
          const newPoints = [...prev];
          newPoints[index] = position;
          return newPoints;
        });
        mesh.position.set(position.x, 0.01, position.y);
      }
    };

    const handleMouseUp = () => {
      if (isDraggingPoint.current) {
        isDraggingPoint.current = null;
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  }, [camera, gl]);

  return null;
};

export default PathDrawing;
