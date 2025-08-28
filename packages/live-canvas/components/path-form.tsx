import React, { useState, useEffect, useRef } from "react";
import { Button, Input, Modal } from "antd";
import { DeleteOutlined, BarsOutlined } from "@ant-design/icons";
import { useAtom } from "jotai";
import {
  SelectedPoint,
  PathListAtom,
  DeletePointAtom,
} from "../state/path-persist";
import { EdgesAtom, SelectedLineAtom } from "./path-drawing";
import { GlobalRobotPositionAtom } from "../state/display";

/**
 * @function PathForm
 * @returns {JSX.Element} 사용자 정보를 표시하는 div 요소
 */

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

  /**
   * 모달을 표시하는 함수
   * @param {Object} row - 모달에 표시할 행 데이터
   * @param {number} idx - 행 인덱스
   */
  const showModal = (row, idx) => {
    currentModalRow.current = row;
    currentModalIdx.current = idx;
    setAttrListTemp([...pathListData[currentModalIdx.current].params]);
    setPositionTemp({ ...pathListData[currentModalIdx.current] });
    setIsModalOpen(true);
  };

  /**
   * 모달 제출 핸들러
   */
  const handleSubmit = () => {
    const mergedPathList = pathListData[currentModalIdx.current];
    setPathListData();
  };

  /**
   * 모달 취소 핸들러
   */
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

/**
 * @type {React.FC<{}>}
 */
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
                    &nbsp;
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

const PathRow = React.memo(function PathRow({
  row,
  idx,
  setPathListData,
  pathListData,
  setSelectedPathData,
  showModal,
}) {
  const [deletePointAtom, setDeletePointAtom] = useAtom(DeletePointAtom);

  /**
   * 포인트 삭제 핸들러
   * @param {string} idx - 삭제할 포인트의 인덱스
   */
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
});
