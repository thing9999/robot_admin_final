@startuml RobotSystem

' 스타일 설정
skinparam class {
BackgroundColor #f3f3f3
BorderColor #666
ArrowColor #222
}
skinparam monochrome false
skinparam padding 2
skinparam classAttributeIconSize 0
skinparam shadowing true

' 클래스 정의
class Robot {
-id: number
-name: string
+move(): void
+getStatus(): string
}

class CleaningRobot {
-batteryLevel: number
+clean(): void
+charge(): void
}

class DeliveryRobot {
-capacity: number
+deliver(): void
+load(): void
}

class Task {
-id: number
-description: string
+execute(): void
+cancel(): void
}

' 관계 정의
CleaningRobot --|> Robot : extends
DeliveryRobot --|> Robot : extends
Robot "1" --> "0..\*" Task : performs

' 노트 추가
note right of Robot
Base class for all robots.
end note

@enduml
