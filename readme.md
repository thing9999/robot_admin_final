## 프로젝트 폴더 구조 설명

- apps (프로젝트 폴더)

  - bir (내부 웹 로봇에 직접탑재되어 웹에 개제) react(ts)
  - external (외부 웹 에서 드로잉툴만 사용하려는 목적) react(ts)
  - webview (웹파일을 게시할 런타임) nodejs(ts) with puppeteer
    - 웹뷰를 따로 만든이유는 로봇에 탑재 되는것 이므로
      nginx 혹은 apache 를 사용하여 리소스를 낭비 할필요가 없다고 생각함.
      해서 xwindow 에서 실행할수있는 브라우저 실행.
    - 자식프로세스로 실행된 웹뷰와 간단한 통신
    - 브라우저의 일부의 기능을 옵션으로 조절할수있는 거의 모든기능을 제공
    - 심지어 javascript 에 injection 관여할수있음 결과 밖으로 리턴가능

- packages ( 패키지 관리 폴더 )

  - canvas ( 드로잉툴에 대한 공통 컴포넌트 )
  - core ( 그밖에 컴포넌트 )

- pnpm 으로 실행

  - pnpm 명령어 글로벌 설치 ( 초기 1회 )
    `npm i -g pnpm`

  - 초기설치
    `pnpm i`

- pm2 명령어 참조

  https://pm2.keymetrics.io/docs/usage/quick-start/
