import json
import sys
from ruamel.yaml import YAML

# JSON 데이터 (문자열 또는 파일에서 로드 가능)
json_data = '''
{
  "name": "John Doe",
  "age": 30,
  "hobbies": ["reading", "hiking", "coding"],
  "address": {
    "street": "123 Main St",
    "city": "New York",
    "country": "USA"
  }
}
'''

# JSON 데이터를 Python 객체로 파싱
data = json.loads(json_data)

# ruamel.yaml 객체 생성
yaml = YAML()

# YAML 설정 (선택 사항)
yaml.indent(mapping=2, sequence=4, offset=2)  # 들여쓰기 설정
yaml.explicit_start = True  # 문서 시작 표시(---) 추가

# YAML로 변환 및 출력
yaml.dump(data, sys.stdout)

# 파일로 저장 (선택)
with open('output.yaml', 'w') as file:
    yaml.dump(data, file)