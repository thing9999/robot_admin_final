import React, {
  useState,
  useCallback,
  useEffect,
  useRef,
  useMemo,
  memo,
} from "react";
import { Button, Input, Modal } from "antd";
import { DeleteOutlined, BarsOutlined } from "@ant-design/icons";
import { useAtom } from "jotai";
import {
  SelectedPoint,
  PathListAtom,
  CurrentAngleAtom,
  DeletePointAtom,
} from "../state/path-persist";
import { EdgesAtom, SelectedLineAtom } from "./path-drawing";
import { GlobalRobotPositionAtom } from "../state/display";

// InputAngle 컴포넌트
const InputAngle = memo(({ row, setPathListData }) => {
  // 로컬 상태로 입력 값 관리
  const [localAngle, setLocalAngle] = useState(row.angle);
  const [currentAngle, setCurrentAngle] = useAtom(CurrentAngleAtom);

  // 입력 변경 핸들러
  const handleChange = useCallback(
    (e) => {
      const inputValue = e.target.value;
      setCurrentAngle({ ...row, angle: inputValue });
      setLocalAngle(inputValue);
    },
    [row.idx, setPathListData]
  );

  // // 포커스 아웃 시 즉시 업데이트
  const handleBlur = () => {
    setPathListData((prev) =>
      prev.map((pld) =>
        pld.idx === row.idx ? { ...pld, angle: localAngle } : pld
      )
    );
  };

  return (
    <input
      type="number"
      id={`angle-input-${row.idx}`}
      name={`angle-${row.idx}`}
      key={`${row.idx}`}
      value={localAngle}
      onChange={handleChange}
      onClick={(e) => {
        e.preventDefault();
        e.target.select();
      }}
      onBlur={handleBlur}
      style={{ width: "60px", color: "#000" }}
    />
  );
});

// PathRow 컴포넌트
const PathRow = React.memo(
  ({
    row,
    idx,
    setPathListData,
    pathListData,
    setSelectedPathData,
    showModal,
  }) => {
    const [deletePointAtom, setDeletePointAtom] = useAtom(DeletePointAtom);

    const handleDeletePoint = (idx: string) => {
      const updatedList = pathListData.filter((point) => point.idx !== idx);

      setPathListData(updatedList);
      setDeletePointAtom(row);
      setSelectedPathData(null);
    };

    return (
      <tr key={row.idx} id={`tb_${row.idx}`}>
        <td>{idx + 1}</td>
        <td>{`${row.nid}`.padStart(4, "0")}</td>
        <td style={{ width: "40%" }}>
          <div style={{ display: "flex", justifyContent: "row" }}>
            <div style={{ width: "50%" }}>
              {row.position.x ? Number(row.position.x.toFixed(4)) : "N/A"}
            </div>
            <div></div>
            <div style={{ width: "50%" }}>
              {row.position.y ? Number(row.position.y.toFixed(4)) : "N/A"}
            </div>
          </div>
        </td>
        <td>
          <div style={{ padding: 0, margin: 0 }}>
            <Button
              type="text"
              danger
              icon={<BarsOutlined />}
              onClick={() => {
                showModal(row, idx);
              }}
            />
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              style={{ color: "#ff4d4f" }}
              onClick={(e) => {
                e.stopPropagation();
                handleDeletePoint(row.idx);
              }}
            />
          </div>
        </td>
      </tr>
    );
  }
);

// PathForm 컴포넌트 (기존 유지, 필요한 경우 추가 최적화)
const PathForm = () => {
  const [selectedPathData, setSelectedPathData] = useAtom(SelectedPoint);
  const [edges, setEdges] = useAtom(EdgesAtom);
  const [pathListData, setPathListData] = useAtom(PathListAtom);
  const pointListRef = useRef(null);
  const currentModalRow = useRef(null);
  const currentModalIdx = useRef(0);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRobotPosition, setCurrentRobotPosition] = useAtom(
    GlobalRobotPositionAtom
  );

  const showModal = (row, idx) => {
    currentModalRow.current = row;
    currentModalIdx.current = idx;
    setAttrListTemp([...pathListData[currentModalIdx.current].params]);
    setPositionTemp({ ...pathListData[currentModalIdx.current] });
    setIsModalOpen(true);
  };

  const handleSubmit = () => {
    const mergedPathList = pathListData[currentModalIdx.current];
    setPathListData();
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  useEffect(() => {
    if (pointListRef.current && selectedPathData?.idx) {
      const targetRow = pointListRef.current.querySelector(
        `#tb_${selectedPathData.idx}`
      );
      if (targetRow) {
        targetRow.scrollIntoView({ behavior: "smooth", block: "start" });
        pointListRef.current.querySelectorAll("tr").forEach((tr) => {
          tr.style.background = "";
        });
        targetRow.style.background = "#000000";
      }
    }
  }, [selectedPathData]);

  const [attrNew, setAttrNew] = useState({ key: "", val: "" });
  const [attrList, setAttrList] = useState();
  const insertKeyValHandle = useRef();
  const [attrListTemp, setAttrListTemp] = useState([]);
  const [positionTemp, setPositionTemp] = useState<any>(
    pathListData[currentModalIdx.current]
  );

  return (
    <>
      <Modal
        title="Path Attribute"
        // closable={{ "aria-label": "Custom Close Button" }}
        open={isModalOpen}
        // onOk={handleOk}

        onCancel={handleCancel}
        footer={[
          <Button
            onClick={() => {
              const insertData: any = pathListData.map((row, idx) => {
                console.log(row);
                if (idx === currentModalIdx.current) {
                  return {
                    ...row,
                    position: positionTemp.position,
                    angle: positionTemp.angle,
                    params: [...pathListData[idx].params, attrNew],
                  };
                }

                return row;
              });
              console.log(insertData);
              setPathListData(insertData);
              setPositionTemp(null);
              setIsModalOpen(false);
            }}
          >
            submit
          </Button>,
          <Button onClick={() => handleCancel()}>cancel</Button>,
        ]}
      >
        <h5>Position</h5>
        <div style={{ display: "flex", flexDirection: "row" }}>
          {positionTemp && (
            <Input
              value={positionTemp.position.x}
              placeholder="x"
              onChange={(e) => {
                setPositionTemp({
                  ...positionTemp,
                  position: {
                    x: parseFloat(e.target.value),
                    y: positionTemp.position.y,
                  },
                });
              }}
            />
          )}
          {positionTemp && (
            <Input
              value={positionTemp.position.y}
              placeholder="y"
              onChange={(e) => {
                setPositionTemp({
                  ...positionTemp,
                  position: {
                    y: parseFloat(e.target.value),
                    x: positionTemp.position.x,
                  },
                });
              }}
            />
          )}
          {positionTemp && (
            <Input
              value={positionTemp.angle}
              placeholder="yaw"
              onChange={(e) => {
                setPositionTemp({
                  ...positionTemp,
                  angle: parseFloat(e.target.value),
                });
              }}
            />
          )}

          <Button
            onClick={(e) => {
              console.log(currentRobotPosition);
              setPositionTemp({
                ...positionTemp,
                position: {
                  y: currentRobotPosition.x,
                  x: currentRobotPosition.y,
                },
                angle: currentRobotPosition.yaw,
              });
            }}
          >
            current
          </Button>
        </div>
        <h5>New attribute</h5>
        <div style={{ display: "flex", flexDirection: "row" }}>
          <Input
            value={attrNew.key}
            placeholder="key"
            onChange={(e) => setAttrNew({ ...attrNew, key: e.target.value })}
          />
          &nbsp;
          <Input
            value={attrNew.val}
            placeholder="value"
            onChange={(e) => setAttrNew({ ...attrNew, val: e.target.value })}
          />
          &nbsp;
          <Button
            onClick={() => {
              console.log(attrList);
              setAttrListTemp([...attrListTemp, attrNew]);
            }}
          >
            insert
          </Button>
        </div>
        &nbsp;
        <h5>Attribute list</h5>
        {pathListData[currentModalIdx.current] &&
          attrListTemp.map((param: any, pidx) => {
            return (
              <>
                <div style={{ display: "flex", flexDirection: "row" }}>
                  <AttributeListRow
                    key={pidx}
                    pkey={param.key}
                    pval={param.val}
                    ridx={pidx}
                    attrListTemp={attrListTemp}
                    setAttrListTemp={setAttrListTemp}
                  />
                  &nbsp; &nbsp;
                  <Button
                    onClick={() => {
                      const deleteDummy = [...pathListData];
                      deleteDummy[currentModalIdx.current].params.splice(
                        pidx,
                        1
                      );
                      setPathListData(deleteDummy);
                    }}
                  >
                    Del
                  </Button>
                </div>
              </>
            );
          })}
      </Modal>
      <div
        style={{
          display: location.href.includes("route")
            ? !selectedPathData && pathListData.length === 0
              ? "none"
              : "block"
            : "none",
          zIndex: "1",
          position: "fixed",
          top: "100px",
          right: "20px",
          margin: "0 auto",
          padding: "0px 14px 14px 14px",
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
          minHeight: "600px",
        }}
      >
        <h3 style={{ color: "#ffffff" }}>Path information</h3>

        <br />

        <div
          style={{
            overflow: "scroll",
            height: "500px",
          }}
          ref={pointListRef}
        >
          <table className="glass-table scale-in-center">
            <thead>
              <tr>
                <td>no</td>
                <td>uid</td>
                <td>position</td>
                <td align={"center"}>action</td>
              </tr>
            </thead>
            <tbody>
              {pathListData.map((row, idx) => {
                return (
                  <PathRow
                    row={row}
                    idx={idx}
                    setPathListData={setPathListData}
                    key={`${idx}`}
                    pathListData={pathListData}
                    setSelectedPathData={setSelectedPathData}
                    showModal={showModal}
                    currentModalIdx={currentModalIdx}
                  />
                );
              })}
              {pathListData.length > 10 &&
                pathListData.map((r, idx) => {
                  return (
                    <tr
                      key={idx}
                      style={{ minHeight: "50px", visibility: "hidden" }}
                    >
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                      <td>&nbsp;</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        {selectedPathData && (
          <EdgeList
            setEdges={setEdges}
            edges={edges}
            edge={edges.filter((ed) => {
              return ed.source === selectedPathData.idx && ed;
            })}
          />
        )}
      </div>
    </>
  );
};

export default React.memo(PathForm);

const AttributeListRow = ({
  pkey,
  pval,
  ridx,
  attrListTemp,
  setAttrListTemp,
}) => {
  return (
    <>
      <Input
        value={attrListTemp[ridx].key}
        onChange={(e) => {
          setAttrListTemp(
            attrListTemp.map((row, xidx) => {
              if (ridx === xidx) {
                return { key: e.target.value, val: row.val };
              } else {
                return row;
              }
            })
          );
        }}
      />

      <Input
        value={attrListTemp[ridx].val}
        onChange={(e) => {
          setAttrListTemp(
            attrListTemp.map((row, xidx) => {
              if (ridx === xidx) {
                return { key: row.key, val: e.target.value };
              } else {
                return row;
              }
            })
          );
        }}
      />
    </>
  );
};
const EdgeList = ({ edge, edges, setEdges }) => {
  const [selectedLine, setSelectedLine] = useAtom(SelectedLineAtom);
  return (
    <>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <table className="glass-table scale-in-center">
          <tbody>
            {edge.map((ed) => (
              <>
                <tr>
                  <td>
                    {ed.sid && `P${ed.sid.toString().padStart(4, "0")}`}▹
                    {ed.tid && `P${ed.tid.toString().padStart(4, "0")}`}
                  </td>
                  <td>
                    <Button
                      type="text"
                      danger
                      icon={<DeleteOutlined />}
                      style={{ color: "#ff4d4f" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEdges(edges.filter((edd) => edd.uuid !== ed.uuid));
                        setSelectedLine(ed.uuid);
                      }}
                    />
                  </td>
                </tr>
              </>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
};
