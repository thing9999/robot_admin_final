import { useEffect } from "react";
import "./global.css";
import Main from "./main";
import { App as AntdApp } from "antd";

/**
 * SLAM 애플리케이션의 메인 컴포넌트
 * 전체 애플리케이션의 진입점 역할을 합니다.
 * 
 * @param {Object} props - 컴포넌트 props
 * @param {string} props.mode - 애플리케이션 모드
 * @returns {JSX.Element} SLAM 애플리케이션 컴포넌트
 * 
 * @example
 * ```tsx
 * <Slam mode="navigation" />
 * ```
 */
function Slam({ mode }: { mode: string }) {
  useEffect(() => {
    /**
     * 우클릭 컨텍스트 메뉴를 비활성화하는 이벤트 리스너
     */
    const preventContextMenu = (e: Event) => e.preventDefault();
    
    window.addEventListener("contextmenu", preventContextMenu);
    return () => window.removeEventListener("contextmenu", preventContextMenu);
  }, []);
  
  return (
    <>
      <AntdApp>
        <Main mode={mode} />
      </AntdApp>
    </>
  );
}

export default Slam;
