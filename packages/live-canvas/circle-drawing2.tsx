import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

const SimpleCircleDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const { scene, camera, gl } = useThree();
  const lineRef = useRef<THREE.LineLoop | null>(null);
  const centerSpriteRef = useRef<THREE.Sprite | null>(null);
  const cursorLineRef = useRef<THREE.Line | null>(null);
  const startPoint = useRef<THREE.Vector2 | null>(null);
  const isDragging = useRef(false);
  const lastUpdate = useRef(0);

  // const [circleDrawingMode, setCircleDrawingMode] = useState(false);

  const createCenterSprite = (text: string) => {
    const canvas = document.createElement("canvas");
    const size = 256;
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (!context) {
      console.error(
        "SimpleCircleDrawing: Failed to get 2D context for center sprite"
      );
      return null;
    }

    context.fillStyle = "rgba(0, 0, 0, 0.5)";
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
    console.log(`SimpleCircleDrawing: Created center sprite for text: ${text}`);
    return { sprite, texture };
  };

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

  const createCursorLine = (
    start: THREE.Vector2,
    direction: THREE.Vector2,
    radius: number
  ) => {
    const length = Math.sqrt(
      direction.x * direction.x + direction.y * direction.y
    );
    if (length === 0) return null;
    const normalized = new THREE.Vector2(
      direction.x / length,
      direction.y / length
    );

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
      color: 0xffffff,
      linewidth: 2,
    });
    const line = new THREE.Line(geometry, material);
    line.layers.set(4);
    line.renderOrder = 10;
    console.log(`SimpleCircleDrawing: Cursor line end: ${end.x}, ${end.y}`);
    return line;
  };

  const clearCirclesAndSprites = () => {
    if (lineRef.current) {
      console.log("SimpleCircleDrawing: Removing circle");
      scene.remove(lineRef.current);
      lineRef.current.geometry.dispose();
      if (Array.isArray(lineRef.current.material)) {
        lineRef.current.material.forEach((mat) => mat.dispose());
      } else {
        lineRef.current.material.dispose();
      }
      lineRef.current = null;
    }
    if (centerSpriteRef.current) {
      console.log("SimpleCircleDrawing: Removing center sprite");
      scene.remove(centerSpriteRef.current);
      centerSpriteRef.current.material.map?.dispose();
      if (Array.isArray(centerSpriteRef.current.material)) {
        centerSpriteRef.current.material.forEach((mat) => mat.dispose());
      } else {
        centerSpriteRef.current.material.dispose();
      }
      centerSpriteRef.current = null;
    }
    if (cursorLineRef.current) {
      console.log("SimpleCircleDrawing: Removing cursor line");
      scene.remove(cursorLineRef.current);
      cursorLineRef.current.geometry.dispose();
      if (Array.isArray(cursorLineRef.current.material)) {
        cursorLineRef.current.material.forEach((mat) => mat.dispose());
      } else {
        cursorLineRef.current.material.dispose();
      }
      cursorLineRef.current = null;
    }
    console.log(
      "SimpleCircleDrawing: Cleared circle, center sprite, and cursor line"
    );
  };

  const updateCircles = (endPoint: THREE.Vector2) => {
    const now = performance.now();
    if (now - lastUpdate.current < 50) return;
    lastUpdate.current = now;

    if (!startPoint.current) {
      console.log(
        "SimpleCircleDrawing: updateCircles skipped, startPoint is null"
      );
      return;
    }
    const maxRadius = startPoint.current.distanceTo(endPoint);
    if (maxRadius < 1) {
      console.log(
        "SimpleCircleDrawing: updateCircles skipped, radius too small"
      );
      return;
    }

    clearCirclesAndSprites();

    const radius = Math.round(maxRadius);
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
    console.log(
      `SimpleCircleDrawing: Added circle at: ${startPoint.current.x}, ${startPoint.current.y}, radius: ${radius}`
    );

    const direction = new THREE.Vector2(
      endPoint.x - startPoint.current.x,
      endPoint.y - startPoint.current.y
    );
    const cursorLine = createCursorLine(startPoint.current, direction, radius);
    if (cursorLine) {
      scene.add(cursorLine);
      cursorLineRef.current = cursorLine;
      console.log("SimpleCircleDrawing: Added cursor line");
    } else {
      console.log("SimpleCircleDrawing: Failed to create cursor line");
    }

    const dx = endPoint.x - startPoint.current.x;
    const dy = endPoint.y - startPoint.current.y;
    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;
    angle = Math.round(angle);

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
        `SimpleCircleDrawing: Added center sprite at: ${startPoint.current.x}, ${startPoint.current.y}, angle: ${angle}°`
      );
    } else {
      console.log("SimpleCircleDrawing: Failed to create center sprite");
    }

    console.log(
      `SimpleCircleDrawing: Scene children after update: ${scene.children.length}`
    );
  };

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
      `SimpleCircleDrawing: Mouse position: ${mouse.x}, ${mouse.y}, intersect: ${intersect.x}, ${intersect.z}`
    );
    return new THREE.Vector2(intersect.x, intersect.z);
  };

  useEffect(() => {
    console.log("SimpleCircleDrawing: Registering event listeners");
    const handleMouseDown = (event: MouseEvent) => {
      // console.log(
      //   `SimpleCircleDrawing: mousedown event received, mode: ${circleDrawingMode}, Ctrl: ${event.ctrlKey}`
      // );
      if (!isToggle) {
        console.log(
          "SimpleCircleDrawing: mousedown ignored, Circle Drawing mode is disabled"
        );
        return;
      }
      if (event.ctrlKey) {
        console.log(
          "SimpleCircleDrawing: Ctrl key pressed, allowing OrbitControls pan"
        );
        return;
      }
      console.log("SimpleCircleDrawing: handleMouseDown triggered");
      event.preventDefault();
      isDragging.current = true;
      startPoint.current = getMousePosition(event);
      clearCirclesAndSprites();
      const centerSpriteData = createCenterSprite("0°");
      if (centerSpriteData) {
        centerSpriteRef.current = centerSpriteData.sprite;
        centerSpriteRef.current.position.set(
          startPoint.current.x,
          0.02,
          startPoint.current.y
        );
        scene.add(centerSpriteRef.current);
        // console.log(
        //   `SimpleCircleDrawing: Added initial center sprite at: ${startPoint.current.x}, ${startPoint.current.y}`
        // );
      }
      // console.log(
      //   `SimpleCircleDrawing: Mouse down at: ${startPoint.current.x}, ${startPoint.current.y}`
      // );
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isDragging.current && isToggle) {
        const currentPoint = getMousePosition(event);
        updateCircles(currentPoint);
      }
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        console.log("SimpleCircleDrawing: Stopped dragging circle");
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
      clearCirclesAndSprites();
      console.log("SimpleCircleDrawing: Removed event listeners");
    };
  }, [scene, camera, gl, isToggle]);

  // useEffect(() => {
  //   const toggleButton = document.createElement("button");
  //   toggleButton.textContent = circleDrawingMode
  //     ? "Disable Circle Drawing Mode"
  //     : "Enable Circle Drawing Mode";
  //   toggleButton.style.position = "fixed";
  //   toggleButton.style.top = "320px";
  //   toggleButton.style.left = "300px";
  //   toggleButton.style.zIndex = "9999";
  //   toggleButton.addEventListener("click", () => {
  //     setCircleDrawingMode((prev) => {
  //       const newMode = !prev;
  //       console.log(`SimpleCircleDrawing: Toggled mode to: ${newMode}`);
  //       toggleButton.textContent = newMode
  //         ? "Disable Circle Drawing Mode"
  //         : "Enable Circle Drawing Mode";
  //       return newMode;
  //     });
  //   });
  //   document.body.appendChild(toggleButton);

  //   return () => {
  //     document.body.removeChild(toggleButton);
  //   };
  // }, [circleDrawingMode]);

  // useEffect(() => {
  //   const testButton = document.createElement("button");
  //   testButton.textContent = "Test Draw Circle";
  //   testButton.style.position = "fixed";
  //   testButton.style.top = "350px";
  //   testButton.style.left = "300px";
  //   testButton.style.zIndex = "9999";
  //   testButton.addEventListener("click", () => {
  //     if (!circleDrawingMode) {
  //       console.log(
  //         "SimpleCircleDrawing: Test draw ignored, Circle Drawing mode is disabled"
  //       );
  //       return;
  //     }
  //     startPoint.current = new THREE.Vector2(0, 0);
  //     const endPoint = new THREE.Vector2(5, 5);
  //     updateCircles(endPoint);
  //     console.log("SimpleCircleDrawing: Test draw circle triggered");
  //   });
  //   document.body.appendChild(testButton);

  //   return () => {
  //     document.body.removeChild(testButton);
  //   };
  // }, [circleDrawingMode]);

  return null;
};

export default SimpleCircleDrawing;
