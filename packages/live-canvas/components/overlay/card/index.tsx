import { ReactNode, CSSProperties } from "react";

export const Card: React.FC<{ children: ReactNode; style: CSSProperties }> = ({
  children,
  style,
}) => {
  return (
    <div
      style={{
        position: "fixed",
        background: "rgba(255, 255, 255, 0.434)",
        borderRadius: "5px",
        backdropFilter: "blur(1px)",
        WebkitBackdropFilter: "blur(1px)",
        border: "1px solid rgba(255, 255, 255, 0.3)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};
