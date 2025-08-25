Robot admin

프로젝트 구성
프로젝트 구성은 pnpm 의 모노레포 구조입니다
참조 : https://pnpm.io/workspaces

Pull message 는 모두 websocket 프로토콜을 사용합니다.
Push message 는 모두 http 프로토콜을 사용합니다.

- Background 백그라운드앱입니다

Nestjs frame work
참조 : https://nestjs.com
모든 폴더당 1서비스
Gateway 에서는 socket message 만 관리
Submap 의 “save” api 에서만 post 메서드 사용
(그외 Get 방식)

/valkey 서비스
참조 : https://valkey.io/
메세지 , 스토리지 사용관련
/file-system 파일 시스템 관련
파일 읽고 쓰기 폴더안에 있는 파일 목록 열람등의 기능
/submap 서브맵 관련
서브맵의 데이터의 읽고 쓰기 초기화에대한 api
/msg 메세지 게이트웨이

- Bir
  ui 의 프레임 메뉴 라우팅등

- bridge (브라우저와 통신용)
  http 프로토콜 설정 , 파일 다운로드등

- Webview
  puppeteer kiosk

- packages
  dot map 의 canvas 컴포넌트
