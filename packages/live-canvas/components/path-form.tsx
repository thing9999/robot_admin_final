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
import { EdgesAtom } from "./path-drawing";

const radianToDegree = (radian: number) => {
  return radian * (180 / Math.PI);
};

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
      <tr
        key={row.idx}
        id={`tb_${row.idx}`}
        // onClick={() => setSelectedPathData(row)}
      >
        <td>{idx + 1}</td>
        <td>{`${row.nid}`.padStart(4, "0")}</td>
        <td>
          {row.position.x ? Number(row.position.x.toFixed(4)) : "N/A"}
          <br />
          {row.position.y ? Number(row.position.y.toFixed(4)) : "N/A"}
        </td>
        <td>
          <InputAngle setPathListData={setPathListData} row={row} />°
        </td>
        <td>
          <Button
            type="text"
            danger
            icon={<BarsOutlined />}
            onClick={() => showModal(row.uuid)}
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
  const currentModalData = useRef(null);
  const currentModalIdx = useRef(0);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const showModal = (row: any, idx: number) => {
    currentModalData.current = row;
    currentModalIdx.current = idx;
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };

  const memoPathListData = useMemo(() => pathListData, [pathListData]);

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

  return (
    <>
      <Modal
        title="Path Attribute"
        closable={{ "aria-label": "Custom Close Button" }}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
      >
        <h5>New attribute</h5>
        <div style={{ display: "flex", flexDirection: "row" }}>
          <Input
            placeholder="key"
            onChange={(e) => setAttrNew({ ...attrNew, key: e.target.value })}
          />
          &nbsp;
          <Input
            placeholder="value"
            onChange={(e) => setAttrNew({ ...attrNew, val: e.target.value })}
          />
          &nbsp;
          <Button
            onClick={() => {
              // setPathListData()
              console.log(pathListData);
              setPathListData({ ...pathListData });
            }}
          >
            Submit
          </Button>
        </div>
        &nbsp;
        <h5>Attribute list</h5>
        {currentModalData.current !== null &&
          currentModalData.current.params.map((param: any) => {
            return (
              <>
                <div style={{ display: "flex", flexDirection: "row" }}>
                  <Input placeholder="key" value={param.key} />
                  &nbsp;
                  <Input placeholder="value" value={param.value} />
                  &nbsp;
                  <Button> Edit</Button>
                  &nbsp;
                  <Button> Del</Button>
                </div>
              </>
            );
          })}
      </Modal>
      <div
        style={{
          display:
            !selectedPathData && pathListData.length === 0 ? "none" : "block",
          zIndex: "1",
          position: "fixed",
          top: "100px",
          right: "20px",
          maxWidth: "500px",
          margin: "0 auto",
          padding: "0px 14px 14px 14px",
          background: "rgba(255, 255, 255, 0.434)",
          borderRadius: "5px",
          backdropFilter: "blur(1px)",
          WebkitBackdropFilter: "blur(1px)",
        }}
      >
        <h3 style={{ color: "#ffffff" }}>Path information</h3>
        <div style={{ minHeight: "50px" }}>
          {selectedPathData && (
            <>
              <table className="glass-table scale-in-center">
                <thead>
                  <tr>
                    <td></td>
                    <td>
                      {selectedPathData.position.x
                        ? Number(selectedPathData.position.x.toFixed(3))
                        : "N/A"}
                    </td>
                    <td>
                      {selectedPathData.position.y
                        ? Number(selectedPathData.position.y.toFixed(3))
                        : "N/A"}
                    </td>
                    <td>{selectedPathData.angle ?? "N/A"}°</td>
                  </tr>
                  <tr>
                    <td></td>
                    <td>key</td>
                    <td>val</td>
                    <td></td>
                  </tr>
                </thead>
              </table>
            </>
          )}
        </div>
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
                <th>no</th>
                <th>uid</th>
                <th>position</th>
                <th>angle</th>
                <th>action</th>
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
                    showModal={() => showModal(row, idx)}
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
            edges={edges.filter((ed) => {
              return ed.source === selectedPathData.idx && ed;
            })}
          />
        )}
      </div>
    </>
  );
};

export default React.memo(PathForm);

const EdgeList = ({ edges }) => {
  useEffect(() => {
    console.log(edges);
  }, [edges]);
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
            <tr>
              <td>no</td>
              <td>uid</td>
              <td>position</td>
            </tr>
            {edges.map((ed) => (
              <>
                <tr>
                  <td>
                    {`P${ed.sid.toString().padStart(4, "0")}->P${ed.tid.toString().padStart(4, "0")}`}{" "}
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
