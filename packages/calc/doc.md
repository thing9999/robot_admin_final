#### Calc

좌표 계산 , 변환 , 이동등에 필요한 함수 모음

<details>
  <summary>getPosition <code>func</code></summary>
  - Lidar 센서의 range 데이터를 x,y 좌표로 변환한다
##### - params

```
interface ILidar
{
  ranges: number;
  rangesIdx: number;
  angleMin: number;
  angleIncrement: number;
}
```

| name           | type     | data type | description |
| -------------- | -------- | --------- | ----------- |
| ranges         | required | Number    | N/A         |
| rangesIdx      | required | Number    | N/A         |
| angleMin       | required | Number    | N/A         |
| angleIncrement | required | Number    | N/A         |

##### - return

```
  { x : number , y : number }
```

| name | type | data type | description         |
| ---- | ---- | --------- | ------------------- |
| x    |      | Number    | ranges ->position x |
| y    |      | Number    | ranges ->position y |

</details>
