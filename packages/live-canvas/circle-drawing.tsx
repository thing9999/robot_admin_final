import { useRef, useEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const SimpleCircleDrawing = () => {
  const { scene, camera, gl } = useThree();
  const lineRefs = useRef<THREE.LineLoop[]>([]);
  const spriteRefs = useRef<{ sprite: THREE.Sprite; text: string }[]>([]);
  const centerSpriteRef = useRef<THREE.Sprite | null>(null);
  const startPoint = useRef<THREE.Vector2 | null>(null);
  const isDragging = useRef(false);
  const lastUpdate = useRef(0);

  // 스프라이트 텍스트 생성
  const createTextSprite = (text: string) => {
    const canvas = document.createElement("canvas");
    const size = 256;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) {
      console.error("Failed to get 2D context for text sprite");
      return null;
    }

    context.fillStyle = "rgba(0, 0, 0, 0.2)"; // 디버깅용 배경
    context.fillRect(0, 0, size, size);

    context.font = "32px Arial, sans-serif";
    context.fillStyle = "yellow";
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
    sprite.scale.set(20, 20, 10);
    sprite.layers.set(4);
    sprite.renderOrder = 11;
    console.log(`Created sprite for text: ${text}`);
    return { sprite, texture };
  };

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

    context.fillStyle = "rgba(0, 0, 0, 0.2)";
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
    sprite.scale.set(50, 50, 50);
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

  // 기존 원과 스프라이트 제거
  const clearCirclesAndSprites = () => {
    lineRefs.current.forEach((line) => {
      scene.remove(line);
      line.geometry.dispose();
      line.material.dispose();
    });
    spriteRefs.current.forEach(({ sprite }) => {
      scene.remove(sprite);
      sprite.material.map?.dispose();
      sprite.material.dispose();
    });
    lineRefs.current = [];
    spriteRefs.current = [];
    console.log("Cleared circles and sprites");
  };

  // 원과 텍스트 업데이트
  const updateCircles = (endPoint: THREE.Vector2) => {
    const now = performance.now();
    if (now - lastUpdate.current < 50) return;
    lastUpdate.current = now;

    if (!startPoint.current) return;
    const maxRadius = startPoint.current.distanceTo(endPoint);
    if (maxRadius < 1) return;

    clearCirclesAndSprites();

    const material = new THREE.LineBasicMaterial({
      color: 0xffff00,
      linewidth: 2,
    });
    const step = 10;
    const numCircles = Math.floor(maxRadius / step) + 1;

    for (let i = 1; i <= numCircles; i++) {
      const radius = i * step;
      const geometry = createCircleGeometry(radius);
      const line = new THREE.LineLoop(geometry, material);
      line.layers.set(4);
      line.renderOrder = 10;
      line.position.set(startPoint.current.x, 0.01, startPoint.current.y);
      scene.add(line);
      lineRefs.current.push(line);

      const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
      angles.forEach((theta) => {
        const spriteData = createTextSprite(`${radius}m`);
        if (spriteData) {
          const { sprite } = spriteData;
          sprite.position.set(
            startPoint.current.x + radius * Math.cos(theta),
            0.02,
            startPoint.current.y + radius * Math.sin(theta)
          );
          scene.add(sprite);
          spriteRefs.current.push({ sprite, text: `${radius}m` });
        }
      });
    }

    // 커서 기준 각도 계산
    const dx = endPoint.x - startPoint.current.x;
    const dy = endPoint.y - startPoint.current.y;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI); // 라디안 -> 디그리
    if (angle < 0) angle += 360; // 0~360° 범위로 정규화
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
      const centerSpriteData = createCenterSprite("0°"); // 초기 각도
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
      if (centerSpriteRef.current) {
        scene.remove(centerSpriteRef.current);
        centerSpriteRef.current.material.map?.dispose();
        centerSpriteRef.current.material.dispose();
      }
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  }, [scene, camera, gl]);

  return null;
};

export default SimpleCircleDrawing;
