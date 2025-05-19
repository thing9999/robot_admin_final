import { useRef, useEffect, useState, useCallback } from "react";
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
  const [pathDrawingMode, setPathDrawingMode] = useState(false);

  console.log("PathDrawing: Component mounted");

  // 포인트 시각화 (평면 원, 크기 증가)
  const createPointMesh = (
    position: THREE.Vector2,
    index: number,
    totalPoints: number
  ) => {
    const geometry = new THREE.CircleGeometry(0.4, 32); // 반지름 0.4로 증가
    let color = 0x00ff00; // 시작점: 녹색
    if (index > 0 && index < totalPoints - 1)
      color = 0x0000ff; // 중간: 파란색
    else if (index === totalPoints - 1 && totalPoints > 1) color = 0xff0000; // 도착점: 빨간색
    const material = new THREE.MeshBasicMaterial({
      color,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, 0.01, position.y);
    mesh.layers.set(4);
    mesh.renderOrder = 12;
    console.log(
      `PathDrawing: Created point mesh (circle) at: ${position.x}, ${position.y}, index: ${index}`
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
      color: 0x00ffff,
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
    console.log(
      `PathDrawing: Mouse position: ${mouse.x}, ${mouse.y}, intersect: ${intersect.x}, ${intersect.z}`
    );
    return new THREE.Vector2(intersect.x, intersect.z);
  };

  // 포인트 선택 (드래그 시작)
  const selectPoint = (mouse: THREE.Vector2) => {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, camera);
    raycaster.layers.set(4);
    raycaster.params.Mesh.threshold = 0.1; // 드래그 감지 범위 확장
    const intersects = raycaster.intersectObjects(pathPointsRef.current);
    console.log(
      `PathDrawing: selectPoint called, intersects: ${intersects.length}`
    );
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh;
      const index = pathPointsRef.current.indexOf(mesh);
      if (index >= 0 && index < points.length) {
        console.log(
          `PathDrawing: Selected point for dragging: ${index}, position: ${mesh.position.x}, ${mesh.position.y}`
        );
        return { index, mesh };
      }
    }
    console.log("PathDrawing: No point selected");
    return null;
  };

  // 포인트 및 선 렌더링
  useEffect(() => {
    console.log(
      `PathDrawing: useEffect triggered with points: ${points.length}, mode: ${pathDrawingMode}, points:`,
      points.map((p) => `(${p.x}, ${p.y})`)
    );

    // 기존 포인트 및 선 제거
    pathPointsRef.current.forEach((mesh) => {
      console.log(
        `PathDrawing: Removing point mesh at: ${mesh.position.x}, ${mesh.position.y}`
      );
      scene.remove(mesh);
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((mat) => mat.dispose());
      } else {
        mesh.material.dispose();
      }
    });
    pathLinesRef.current.forEach((line) => {
      console.log(`PathDrawing: Removing line`);
      scene.remove(line);
      line.geometry.dispose();
      if (Array.isArray(line.material)) {
        line.material.forEach((mat) => mat.dispose());
      } else {
        line.material.dispose();
      }
    });
    pathPointsRef.current = [];
    pathLinesRef.current = [];

    // 포인트 항상 렌더링
    points.forEach((point, index) => {
      const mesh = createPointMesh(point, index, points.length);
      scene.add(mesh);
      pathPointsRef.current.push(mesh);
    });

    // 경로 선 렌더링
    for (let i = 0; i < points.length - 1; i++) {
      const line = createPathLine(points[i], points[i + 1]);
      scene.add(line);
      pathLinesRef.current.push(line);
    }

    console.log(
      `PathDrawing: Rendered ${points.length} points, ${pathLinesRef.current.length} lines, scene children: ${scene.children.length}`
    );

    return () => {
      pathPointsRef.current.forEach((mesh) => {
        console.log(
          `PathDrawing: Cleaning up point mesh at: ${mesh.position.x}, ${mesh.position.y}`
        );
        scene.remove(mesh);
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((mat) => mat.dispose());
        } else {
          mesh.material.dispose();
        }
      });
      pathLinesRef.current.forEach((line) => {
        console.log(`PathDrawing: Cleaning up line`);
        scene.remove(line);
        line.geometry.dispose();
        if (Array.isArray(line.material)) {
          line.material.forEach((mat) => mat.dispose());
        } else {
          line.material.dispose();
        }
      });
      pathPointsRef.current = [];
      pathLinesRef.current = [];
      console.log("PathDrawing: Cleaned up points and lines on unmount");
    };
  }, [points, scene]);

  // Delete 키 핸들러
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      console.log(
        `PathDrawing: Key pressed: ${event.key}, current points:`,
        points.map((p) => `(${p.x}, ${p.y})`)
      );
      if (event.key === "Delete" && points.length > 0) {
        setPoints((prev) => {
          const newPoints = prev.slice(0, -1);
          console.log(
            `PathDrawing: Deleted most recent path point, before: ${prev.length}, after: ${newPoints.length}, points:`,
            newPoints.map((p) => `(${p.x}, ${p.y})`)
          );
          return newPoints;
        });
      } else if (event.key === "Delete") {
        console.log(
          "PathDrawing: No points to delete, current points:",
          points.map((p) => `(${p.x}, ${p.y})`)
        );
      }
    },
    [points]
  );

  useEffect(() => {
    gl.domElement.tabIndex = 0;
    gl.domElement.focus();
    console.log("PathDrawing: Set canvas tabIndex and focused");

    const handleMouseDown = (event: MouseEvent) => {
      console.log(
        `PathDrawing: mousedown event received, mode: ${pathDrawingMode}, Ctrl: ${event.ctrlKey}, Alt: ${event.altKey}, Cmd: ${event.metaKey}`
      );
      if (event.ctrlKey || event.altKey || event.metaKey) {
        console.log(
          "PathDrawing: Ctrl/Alt/Cmd key detected, allowing OrbitControls event"
        );
        return;
      }
      if (!pathDrawingMode) {
        console.log(
          "PathDrawing: mousedown ignored, Path Drawing mode is disabled"
        );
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

      const selectedPoint = selectPoint(mouse);
      if (selectedPoint) {
        isDraggingPoint.current = selectedPoint;
        console.log(
          `PathDrawing: Selected point for dragging: ${selectedPoint.index}`
        );
        return;
      }

      const position = getMousePosition(event);
      setPoints((prev) => {
        const newPoints = [...prev, position];
        console.log(
          `PathDrawing: Added path point at: ${position.x}, ${position.y}, total points: ${newPoints.length}, points:`,
          newPoints.map((p) => `(${p.x}, ${p.y})`)
        );
        return newPoints;
      });
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (
        isDraggingPoint.current &&
        pathDrawingMode &&
        !event.altKey &&
        !event.metaKey
      ) {
        const position = getMousePosition(event);
        const { index, mesh } = isDraggingPoint.current;
        setPoints((prev) => {
          const newPoints = [...prev];
          newPoints[index] = position;
          console.log(
            `PathDrawing: Moved point ${index} to: ${position.x}, ${position.y}`
          );
          return newPoints;
        });
        mesh.position.set(position.x, 0.01, position.y);
      }
    };

    const handleMouseUp = () => {
      if (isDraggingPoint.current) {
        isDraggingPoint.current = null;
        console.log("PathDrawing: Stopped dragging point");
      }
    };

    console.log("PathDrawing: Registered mousedown event listener");
    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);
      console.log("PathDrawing: Removed event listeners");
    };
  }, [camera, gl, handleKeyDown, pathDrawingMode]);

  useEffect(() => {
    const toggleButton = document.createElement("button");
    toggleButton.textContent = pathDrawingMode
      ? "Disable Path Drawing Mode"
      : "Enable Path Drawing Mode";
    toggleButton.style.position = "fixed";
    toggleButton.style.top = "290px";
    toggleButton.style.left = "300px";
    toggleButton.style.zIndex = "9999";
    toggleButton.addEventListener("click", () => {
      setPathDrawingMode((prev) => {
        const newMode = !prev;
        console.log(`PathDrawing: Toggled mode to: ${newMode}`);
        toggleButton.textContent = newMode
          ? "Disable Path Drawing Mode"
          : "Enable Path Drawing Mode";
        return newMode;
      });
    });
    document.body.appendChild(toggleButton);

    return () => {
      document.body.removeChild(toggleButton);
    };
  }, [pathDrawingMode]);

  useEffect(() => {
    const handleAddButtonClick = () => {
      if (!pathDrawingMode) {
        console.log(
          "PathDrawing: Add point ignored, Path Drawing mode is disabled"
        );
        return;
      }
      const position = new THREE.Vector2(
        Math.random() * 10,
        Math.random() * 10
      );
      setPoints((prev) => {
        const newPoints = [...prev, position];
        console.log(
          `PathDrawing: Added test point at: ${position.x}, ${position.y}, total points: ${newPoints.length}`
        );
        return newPoints;
      });
    };
    const handleDeleteButtonClick = () => {
      if (points.length > 0) {
        setPoints((prev) => {
          const newPoints = prev.slice(0, -1);
          console.log(
            `PathDrawing: Deleted most recent path point via button, remaining: ${newPoints.length}`
          );
          return newPoints;
        });
      } else {
        console.log("PathDrawing: No points to delete via button");
      }
    };
    const addButton = document.createElement("button");
    addButton.textContent = "Add Test Point";
    addButton.style.position = "fixed";
    addButton.style.top = "230px";
    addButton.style.left = "300px";
    addButton.style.zIndex = "9999";
    addButton.addEventListener("click", handleAddButtonClick);
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete Last Point";
    deleteButton.style.position = "fixed";
    deleteButton.style.top = "260px";
    deleteButton.style.left = "300px";
    deleteButton.style.zIndex = "9999";
    deleteButton.addEventListener("click", handleDeleteButtonClick);
    document.body.appendChild(addButton);
    document.body.appendChild(deleteButton);

    return () => {
      document.body.removeChild(addButton);
      document.body.removeChild(deleteButton);
      addButton.removeEventListener("click", handleAddButtonClick);
      deleteButton.removeEventListener("click", handleDeleteButtonClick);
    };
  }, [points, pathDrawingMode]);

  return null;
};

export default PathDrawing;
