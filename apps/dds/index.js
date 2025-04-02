const rti = require("rticonnextdds-connector"); // RTI Connext DDS JavaScript 모듈 (가정)

// DDS 커넥터 초기화
const connector = new rti.Connector({
  configName: "MyParticipantLibrary::ShapeParticipant",
  url: "./dds_config.xml", // QoS 및 도메인 설정 파일
});

// 입력 데이터 리더 생성
const input = connector.getInput("ShapeSubscriber::ShapeReader");

// 데이터 수신
input.on("data", (sample) => {
  if (sample) {
    const data = sample.get();
    console.log(
      `Received: color=${data.color}, x=${data.x}, y=${data.y}, size=${data.size}`
    );
  }
});

// 커넥터 시작
connector.start();

// 종료 처리
process.on("SIGINT", () => {
  connector.close();
  process.exit();
});
