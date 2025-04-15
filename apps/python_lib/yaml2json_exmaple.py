import sys
from ruamel.yaml import YAML # type: ignore
import json

yaml = YAML(typ='safe')
with open('example.yaml', 'r') as file:
    yaml_data = yaml.load(file)
json_data = json.dumps(yaml_data, indent=2)
print(json_data)