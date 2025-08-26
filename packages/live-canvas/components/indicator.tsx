import * as THREE from "three";

/**
 * 3D 좌표축 표시기 함수
 * X, Y, Z 축을 시각적으로 표시하는 함수입니다.
 * @param {THREE.Scene} scene - Three.js 씬 객체
 * @param {number} [length=5] - 축의 길이
 * @param {number} [radius=0.1] - 축의 반지름
 * @returns {Function} 정리 함수 (씬에서 축들을 제거)
 */
export function Indicator(scene, length = 5, radius = 0.1) {
  // X축 선 (빨강)
  const xGeometry = new THREE.CylinderGeometry(radius, radius, length, 8);
  const xMaterial = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  const xLine = new THREE.Mesh(xGeometry, xMaterial);
  xLine.position.set(length / 2, 0, 0); // 중심을 선 중간으로
  xLine.rotation.z = Math.PI / 2; // X축에 맞게 회전
  scene.add(xLine);

  // Y축 선 (초록)
  const yGeometry = new THREE.CylinderGeometry(radius, radius, length, 8);
  const yMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
  const yLine = new THREE.Mesh(yGeometry, yMaterial);
  yLine.position.set(0, length / 2, 0); // Y축에 맞게 위치
  // Y축은 기본 방향이 맞으므로 회전 불필요
  scene.add(yLine);

  // Z축 선 (파랑)
  const zGeometry = new THREE.CylinderGeometry(radius, radius, length, 8);
  const zMaterial = new THREE.MeshBasicMaterial({ color: 0x0000ff });
  const zLine = new THREE.Mesh(zGeometry, zMaterial);
  zLine.position.set(0, 0, length / 2); // Z축에 맞게 위치
  zLine.rotation.x = Math.PI / 2; // Z축에 맞게 회전
  scene.add(zLine);

  /**
   * 정리 함수
   * 씬에서 모든 축을 제거하고 메모리를 해제합니다.
   */
  return () => {
    scene.remove(xLine, yLine, zLine);
    xGeometry.dispose();
    yGeometry.dispose();
    zGeometry.dispose();
    xMaterial.dispose();
    yMaterial.dispose();
    zMaterial.dispose();
  };
}
