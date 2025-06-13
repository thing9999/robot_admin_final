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
import { MeshLine, MeshLineMaterial } from "three.meshline";
import { ccc } from "../state/color-config";

const PathDrawing = ({ isToggle }: { isToggle: boolean }) => {
  const { scene, camera, gl } = useThree();
  const pathPointsRef = useRef<THREE.Mesh[]>([]);
  const linesRef = useRef<THREE.Line[]>([]);
  const arrowsRef = useRef<THREE.ArrowHelper[]>([]); // 화살표 참조 추가
  const selectionRef = useRef<{
    ring: THREE.Mesh | null;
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
  const currentLineRef = useRef({});
  const lineMeshRef = useRef<THREE.Mesh>({});
  const drawLineBetweenPointsDynamic = (
    startPoint: THREE.Vector2,
    onComplete: (line) => void
  ) => {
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
      return new THREE.Vector2(startPoint.x, startPoint.y);
    };

    const positions = new Float32Array([startPoint.x, startPoint.y, 0.2]);
    // BufferGeometry 생성
    currentLineRef.current = new THREE.BufferGeometry().setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );
    const line = new MeshLine();
    line.setGeometry(currentLineRef.current);
    const lineMaterial = new MeshLineMaterial({
      color: 0xff0000,
      lineWidth: 0.05, // 적절한 두께 (0.01 ~ 0.1 추천)
      resolution: new THREE.Vector2(
        gl.domElement.clientWidth,
        gl.domElement.clientHeight
      ), // 클라이언트 크기 사용
      transparent: false, // 투명성 제거
    });

    // const positions = new Float32Array([startPoint.x, startPoint.y, 0.02]);

    lineMeshRef.current = new THREE.Mesh(line.geometry, lineMaterial);
    // MeshLineMaterial 설정
    scene.add(lineMeshRef.current);

    const handleMouseMove = (event: MouseEvent) => {
      if (lineModeRef.current) {
        const endPoint = getMousePosition(event);
        const positions = new Float32Array([
          startPoint.x,
          startPoint.y,
          0.2, // startPoint가 정의되어 있다고 가정
          endPoint.x,
          endPoint.y,
          0.2,
        ]);

        currentLineRef.current.setAttribute(
          "position",
          new THREE.BufferAttribute(positions, 3)
        );

        currentLineRef.current.attributes.position.needsUpdate = true;
        line.setGeometry(currentLineRef.current);
        // 새로운 선의 위치 설정
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      scene.remove(lineMeshRef.current);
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

          const positions = new Float32Array([
            selectedPointInfo.mesh.position.x,
            selectedPointInfo.mesh.position.y,
            -0.2, // startPoint가 정의되어 있다고 가정
            selectedPointRef.current.mesh.position.x,
            selectedPointRef.current.mesh.position.y,
            -0.2,
          ]);

          const reallineGeometry = new THREE.BufferGeometry().setAttribute(
            "position",
            new THREE.BufferAttribute(positions, 3)
          );

          const realline = new MeshLine();
          realline.setGeometry(reallineGeometry);
          const reallineMaterial = new MeshLineMaterial({
            color: 0xff0000,
            lineWidth: 0.12, // 적절한 두께 (0.01 ~ 0.1 추천)
            resolution: new THREE.Vector2(
              gl.domElement.clientWidth,
              gl.domElement.clientHeight
            ), // 클라이언트 크기 사용
            transparent: false, // 투명성 제거
          });

          const reallineMesh = new THREE.Mesh(
            realline.geometry,
            reallineMaterial
          );
          scene.add(reallineMesh);
        }
      }
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);

    return () => {
      gl.domElement.removeEventListener("mousemove", handleMouseMove);
      gl.domElement.removeEventListener("mouseup", handleMouseUp);
    };
  };

  //async state
  useEffect(() => {
    selectedPointRef.current = selectedPoint;
  }, [selectedPoint]);

  //button event listener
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

    const handleUp = (event) => {
      if (lineModeRef.current === true) {
        console.log("mouseUP");
        lineModeRef.current = false;
      }
    };

    const mouseMove = (event) => {
      if (lineModeRef.current === true) {
        console.log(event);
      }
    };

    document.addEventListener("mousedown", handleDown);
    document.addEventListener("mouseup", handleUp);
    document.addEventListener("mousemove", mouseMove);
    return () => {
      document.removeEventListener("mousedown", handleDown);
      document.removeEventListener("mouseup", handleUp);
    };
  }, []);

  //async atom
  useEffect(() => {
    console.log(currentAngle);
    const getRotationZ = (degree) => {
      const normalizedDegree = ((degree % 360) + 360) % 360; // 0~360도 정규화
      return normalizedDegree * (Math.PI / 180); // 라디안 변환
    };
    if (currentAngle) {
      const cag = scene.children.find(
        (circle) => currentAngle.mesh.userData.arrow.uuid === circle.uuid
      );
      if (cag) {
        cag.rotation.z = getRotationZ(currentAngle.angle - 90);
      }
    }
  }, [currentAngle]);

  //점삭제
  useEffect(() => {
    if (deletePoint) {
      const deleteScene = scene.children.find((dot) => {
        return dot.uuid === deletePoint.idx;
      });
      console.log(deletePoint.mesh.userData);
      if (deleteScene) {
        scene.remove(deletePoint.mesh.userData.arrow);
        scene.remove(deletePoint.mesh);
        scene.remove(selectionRef.current.ring);
        deletePoint.mesh.material.dispose();
        deletePoint.mesh.geometry.dispose();
        pathPointsRef.current = pathPointsRef.current.filter(
          (m) => m.userData.idx !== deletePoint.idx
        );
      }
    }
  }, [deletePoint]);

  // 점 메쉬 생성
  const createPointMesh = (position: THREE.Vector2) => {
    const geometry = new THREE.CircleGeometry(0.5, 32);
    const material = new THREE.MeshBasicMaterial({
      color: cc.dot,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(position.x, position.y, 0.01);
    mesh.userData = { position, idx: v4() };
    mesh.layers.set(4);
    return mesh;
  };

  // 화살표 생성
  const createArrow = (position: THREE.Vector2, angleRad: number) => {
    const direction = new THREE.Vector3(
      Math.cos(angleRad),
      Math.sin(angleRad),
      0
    ).normalize();
    const origin = new THREE.Vector3(position.x, position.y, 0.03); // 점 위
    const length = 0.5; // 점 크기와 조화
    const arrow = new THREE.ArrowHelper(
      direction,
      origin,
      length,
      cc.arrow,
      0.2,
      0.1
    );
    arrow.userData = { pointIdx: position.idx }; // 점과 연결
    return arrow;
  };

  // 점선 원 느린 회전 애니메이션
  useFrame(() => {
    if (selectionRef.current.ring) {
      selectionRef.current.ring.rotation.z += 0.02;
    }
  });

  // 굵은 점선 원 생성 (MeshLine)
  const createSelectionRing = (position: THREE.Vector2) => {
    const radius = 0.8;
    const segments = 32;
    const pointList: THREE.Vector3 = [];
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pointList.push(
        new THREE.Vector3(
          Math.cos(theta) * radius,
          Math.sin(theta) * radius,
          -0.1
        )
      );
    }

    const geometry = new THREE.BufferGeometry().setFromPoints(pointList);
    const line = new MeshLine();
    line.setGeometry(geometry);
    const material = new MeshLineMaterial({
      color: cc.dot,
      lineWidth: 0.12, // 굵기 증가
      dashArray: 0.1, // 점선 패턴 길이 증가
      dashRatio: 0.4, // 점선 비율 증가
      transparent: true,
    });
    const mesh = new THREE.Mesh(line.geometry, material);
    mesh.position.set(position.x, position.y, -0.1);
    return mesh;
  };

  // 선택 원 그리기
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

  // 마우스 위치 계산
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

  // 점 선택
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

  // 초기 점 그리기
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

    // 원 생성
    const circleGeometry = new THREE.CircleGeometry(0.5, 32); // 반지름 0.5
    const circleMaterial = new THREE.MeshBasicMaterial({
      color: cc.aim_dot, // 파랑
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
    });

    let circle = new THREE.Mesh(circleGeometry, circleMaterial);
    circle.position.set(startPoint.x, startPoint.y, 0.015); // Z=0.015
    circle.userData = { isCircle: true };
    scene.add(circle);

    const points: THREE.Vector2[] = [startPoint.clone()];
    const fixedLength = 0.5; // 고정 길이
    const positions = new Float32Array([startPoint.x, startPoint.y, 0.02]);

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
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const intersect = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, intersect)) {
        return new THREE.Vector2(intersect.x, intersect.y);
      }
      return new THREE.Vector2(0, 0);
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
        0.02,
        endPoint.x,
        endPoint.y,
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
        const angle = angleDeg.toFixed(3);
        console.log(angle);
        onComplete({ points, angle, angleRad });
      }

      scene.remove(circle);
      scene.remove(line);
      lineGeometry.dispose();
      circleGeometry.dispose(); // 기존 지오메트리 정리
    };

    gl.domElement.addEventListener("mousemove", handleMouseMove);
    gl.domElement.addEventListener("mouseup", handleMouseUp);
  };

  // 렌더러 크기 조정
  // useEffect(() => {
  //   const resizeRenderer = () => {
  //     const canvas = gl.domElement;
  //     const container = canvas.parentElement;
  //     if (!container) return;

  //     const width = container.clientWidth;
  //     const height = container.clientHeight;
  //     gl.setSize(width, height, false);
  //     gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  //   };

  //   resizeRenderer();
  //   window.addEventListener("resize", resizeRenderer);
  //   return () => window.removeEventListener("resize", resizeRenderer);
  // }, [gl]);

  // 클릭 및 키보드 이벤트
  useEffect(() => {
    gl.domElement.tabIndex = 0;
    // gl.domElement.focus();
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
        console.log(selectedPointInfo);
        if (selectedPointInfo) {
          selectedDrawRing(selectedPointInfo.mesh.position);
          setSelectedPoint({
            ...points.find((point) => {
              return point.idx === selectedPointInfo.idx;
            }),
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
        } else {
          drawLineFromPoint(position, scene, gl, camera, (result) => {
            const { points: linePoints, angle, angleRad } = result;
            const mesh = createPointMesh(linePoints[0]);

            scene.add(mesh);
            pathPointsRef.current.push(mesh);

            // console.log(mesh);
            // 화살표 추가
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

    const handleMouseMove = (event: MouseEvent) => {
      const position = getMousePosition(event);

      if (!isDragging.current) return;
      if (selectedPointRef.current === null) return;

      console.log(selectedPoint);
      console.log(position);
      setPoints((prev) =>
        prev.map((point) =>
          point.idx === selectedPointRef.current.idx
            ? {
                ...point,
                position: { x: position.x, y: position.y, z: position.z },
              }
            : point
        )
      );

      const selectedMesh = scene.children.find(
        (child) => child.uuid === selectedPointRef.current.idx
      );
      const selectedArrow = scene.children.find(
        (child) => child.uuid === selectedMesh.userData.arrow.uuid
      );

      if (selectedMesh) {
        console.log(selectedMesh);
        selectedMesh.position.set(position.x, position.y, 0.01);
        selectedArrow.position.set(position.x, position.y, 0.01);
        selectionRef.current.ring.position.set(position.x, position.y, -0.1);
      }
    };

    const handleMouseUp = (event: MouseEvent) => {
      if (isDragging && event.button === 0) {
        gl.domElement.style.cursor = "default";
      }
      isDragging.current = false;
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
      }
    };

    gl.domElement.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      gl.domElement.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [points]);

  return null;
};

export default PathDrawing;
