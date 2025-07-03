import { ReactNode, CSSProperties } from "react";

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
