import { ReactNode, CSSProperties } from "react";

/**
 * 카드 컴포넌트
 * 반투명 배경과 블러 효과를 가진 카드 UI 컴포넌트입니다.
 * @param {Object} props - 컴포넌트 props
 * @param {ReactNode} props.children - 카드 내부에 렌더링할 자식 요소들
 * @param {CSSProperties} props.style - 추가 스타일 속성
 * @returns {JSX.Element} 카드 컴포넌트
 */
export const Card: React.FC<{ children: ReactNode; style: CSSProperties }> = ({
  children,
  style,
}) => {
  return (
    <div
      style={{
        padding: "20px",
        background: "rgba(255, 255, 255, 0.74)",
        borderRadius: "5px",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
