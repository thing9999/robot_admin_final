import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const SimpleCircleDrawing = () => {
  const { scene, camera, gl } = useThree();
  const lineRef = useRef<THREE.LineLoop | null>(null); // 단일 원
  const centerSpriteRef = useRef<THREE.Sprite | null>(null);
  const cursorLineRef = useRef<THREE.Line | null>(null);
  const startPoint = useRef<THREE.Vector2 | null>(null);
  const isDragging = useRef(false);
  const lastUpdate = useRef(0);

  // 중심 각도 스프라이트 생성
  const createCenterSprite = (text: string) => {
    const canvas = document.createElement("canvas");
    const size = 256;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) {
      console.error("Failed to get 2D context for center sprite");
      return null;
    }

    context.fillStyle = "rgba(0, 0, 0, 0.5)"; // 디버깅용 배경
    context.fillRect(0, 0, size, size);

    context.font = "56px Arial, sans-serif";
    context.fillStyle = "white";
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(text, size / 2, size / 2);

    const texture = new THREE.CanvasTexture(canvas);
    texture.needsUpdate = true;
    const material = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      depthTest: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.scale.set(5, 5, 1);
    sprite.layers.set(4);
    sprite.renderOrder = 11;
    console.log(`Created center sprite for text: ${text}`);
    return { sprite, texture };
  };

  // 원의 테두리 점 생성
  const createCircleGeometry = (radius: number) => {
    const segments = 64;
    const geometry = new THREE.BufferGeometry();
    const vertices = [];

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      vertices.push(Math.cos(theta) * radius, 0, Math.sin(theta) * radius);
    }

    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(vertices, 3)
    );
    return geometry;
  };

  // 중심에서 원 테두리로의 선 생성
  const createCursorLine = (
    start: THREE.Vector2,
    direction: THREE.Vector2,
    radius: number
  ) => {
    const length = Math.sqrt(
      direction.x * direction.x + direction.y * direction.y
    );
    if (length === 0) return null; // 방향 벡터가 0이면 선 생성 안 함
    const normalized = new THREE.Vector2(
      direction.x / length,
      direction.y / length
    );

    // 원 테두리 끝점 계산
    const end = new THREE.Vector2(
      start.x + normalized.x * radius,
      start.y + normalized.y * radius
    );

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
      color: 0xffffff, // 흰색 선
      linewidth: 2,
    });
    const line = new THREE.Line(geometry, material);
    line.layers.set(4);
    line.renderOrder = 10;
    console.log(`Cursor line end: ${end.x}, ${end.y}`);
    return line;
  };

  // 기존 원, 스프라이트, 선 제거
  const clearCirclesAndSprites = () => {
    if (lineRef.current) {
      scene.remove(lineRef.current);
      lineRef.current.geometry.dispose();
      lineRef.current.material.dispose();
      lineRef.current = null;
    }
    if (centerSpriteRef.current) {
      scene.remove(centerSpriteRef.current);
      centerSpriteRef.current.material.map?.dispose();
      centerSpriteRef.current.material.dispose();
      centerSpriteRef.current = null;
    }
    if (cursorLineRef.current) {
      scene.remove(cursorLineRef.current);
      cursorLineRef.current.geometry.dispose();
      cursorLineRef.current.material.dispose();
      cursorLineRef.current = null;
    }
    console.log("Cleared circle, center sprite, and cursor line");
  };

  // 원, 중심 각도, 선 업데이트
  const updateCircles = (endPoint: THREE.Vector2) => {
    const now = performance.now();
    if (now - lastUpdate.current < 50) return;
    lastUpdate.current = now;

    if (!startPoint.current) return;
    const maxRadius = startPoint.current.distanceTo(endPoint);
    if (maxRadius < 1) return;

    clearCirclesAndSprites();

    // 단일 원 (1미터 단위, 반올림)
    const radius = Math.round(maxRadius); // 1미터 단위로 반올림
    const material = new THREE.LineBasicMaterial({
      color: 0xffff00,
      linewidth: 2,
    });
    const geometry = createCircleGeometry(radius);
    const line = new THREE.LineLoop(geometry, material);
    line.layers.set(4);
    line.renderOrder = 10;
    line.position.set(startPoint.current.x, 0.01, startPoint.current.y);
    scene.add(line);
    lineRef.current = line;

    // 커서 방향 선 추가 (원 테두리 끝점)
    const direction = new THREE.Vector2(
      endPoint.x - startPoint.current.x,
      endPoint.y - startPoint.current.y
    );
    const cursorLine = createCursorLine(startPoint.current, direction, radius);
    if (cursorLine) {
      scene.add(cursorLine);
      cursorLineRef.current = cursorLine;
    }

    // 커서 기준 각도 계산
    const dx = endPoint.x - startPoint.current.x;
    const dy = endPoint.y - startPoint.current.y;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;
    angle = Math.round(angle);

    if (centerSpriteRef.current) {
      scene.remove(centerSpriteRef.current);
      centerSpriteRef.current.material.map?.dispose();
      centerSpriteRef.current.material.dispose();
    }
    const centerSpriteData = createCenterSprite(`${angle}°`);
    if (centerSpriteData) {
      centerSpriteRef.current = centerSpriteData.sprite;
      centerSpriteRef.current.position.set(
        startPoint.current.x,
        0.02,
        startPoint.current.y
      );
      scene.add(centerSpriteRef.current);
      console.log(
        `Center sprite position: ${startPoint.current.x}, ${startPoint.current.y}, 0.02`
      );
    }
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

  useEffect(() => {
    const handleMouseDown = (event: MouseEvent) => {
      isDragging.current = true;
      startPoint.current = getMousePosition(event);
      if (centerSpriteRef.current) {
        scene.remove(centerSpriteRef.current);
        centerSpriteRef.current.material.map?.dispose();
        centerSpriteRef.current.material.dispose();
      }
      const centerSpriteData = createCenterSprite("0°");
      if (centerSpriteData) {
        centerSpriteRef.current = centerSpriteData.sprite;
        centerSpriteRef.current.position.set(
          startPoint.current.x,
          0.02,
          startPoint.current.y
        );
        scene.add(centerSpriteRef.current);
      }
      console.log(
        `Mouse down at: ${startPoint.current.x}, ${startPoint.current.y}`
      );
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isDragging.current) {
        const currentPoint = getMousePosition(event);
        updateCircles(currentPoint);
      }
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      clearCirclesAndSprites();
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  }, [scene, camera, gl]);

  return null;
};

export default SimpleCircleDrawing;
