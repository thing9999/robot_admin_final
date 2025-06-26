# built in robot

각 로봇에대한 웹 대쉬보드

react typescript 로 작성 되었으며 로봇과 통신하여 gui 를 제공해줍니다.

- pnpm run dev
  로컬 환경에서 일반적으로 개발환경에 실행되도록 되어있습니다
- pnpm run dev:nuc1
  nuc pc 187 번
- pnpm run dev:unc2
  nuc pc2 246 번
- pnpm run dev:robot
  실기에서 실행할떄

pm2 실행시

- pm2 start --name='bir' pnpm -- run dev:robot
  혹은 npm 실행시
- pm2 start --name='bir' npm -- run dev:robot
