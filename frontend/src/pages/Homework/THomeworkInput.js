// 改良後的 THomeworkInput.js
// 美化了版面配置，讓標籤與輸入欄對齊，並減少偏右偏下的不平衡感

import React, { useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_THomeworkInput_THomeworkInput.module.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import { useNavigate } from "react-router-dom";
import api from '../../services/api';

const THomeworkInput = () => {
    const [homeworkName, setHomeworkName] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [pdfFile, setPdfFile] = useState(null);
    const [publicTestCaseFile, setPublicTestCaseFile] = useState(null);
    const [hiddenTestCaseFile, setHiddenTestCaseFile] = useState(null);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!homeworkName) return alert("請輸入作業名稱！");
        if (!startTime || !endTime) return alert("請選擇時間");
        if (new Date(startTime) > new Date(endTime)) return alert("開始時間不能晚於結束時間！");
        if (!pdfFile) return alert("請選擇PDF文件！");
        if (!publicTestCaseFile && !hiddenTestCaseFile) return alert("請至少上傳一個測試案例文件！");

        let formData = new FormData();
        formData.append("pdfFile", pdfFile);
        if (publicTestCaseFile) formData.append("publicTestCaseFile", publicTestCaseFile);
        if (hiddenTestCaseFile) formData.append("hiddenTestCaseFile", hiddenTestCaseFile);
        formData.append("homework", JSON.stringify({
            homeworkName, 
            startTime, 
            endTime,
            publicTestCaseFile: null,
            hiddenTestCaseFile: null,
            testCase: [], 
            testCaseAnswer: [], 
            average: 0.0,
            pdfUrl: "", 
            pdf: null, 
            contestOrNot: false
        }));

        try {
            const success = await api.uploadHomework(formData);
            if (success) {
                alert("作業上傳成功。");
                navigate(-1);
            } else {
                alert("作業上傳失敗，請重試。");
            }
        } catch (error) {
            alert(`作業上傳失敗，錯誤: ${error.message}`);
        }
    };

    return (
        <Container className={styles.thomeworkPageContainer}>
            <AltNavbar />
            <Row>
                <Col className="text-center">
                    <h2 className="my-4">上傳新作業</h2>
                </Col>
            </Row>
            <Form className={`${styles.sectionContainer} p-4`} onSubmit={handleSubmit}>
                {[{
                    label: "作業名稱", control: (
                        <Form.Control type="text" onChange={(e) => setHomeworkName(e.target.value)} />
                    )
                }, {
                    label: "開始時間", control: (
                        <Form.Control type="datetime-local" onChange={(e) => setStartTime(e.target.value)} />
                    )
                }, {
                    label: "結束時間", control: (
                        <Form.Control type="datetime-local" onChange={(e) => setEndTime(e.target.value)} />
                    )
                }, {
                    label: "PDF匯入處", control: (
                        <Form.Control type="file" accept=".pdf" onChange={(e) => setPdfFile(e.target.files[0])} />
                    )
                }, {
                    label: "公開測資上傳 (.txt檔)", control: (
                        <Form.Control type="file" accept=".txt" onChange={(e) => setPublicTestCaseFile(e.target.files[0])} />
                    )
                }, {
                    label: "隱藏測資上傳 (.txt檔)", control: (
                        <Form.Control type="file" accept=".txt" onChange={(e) => setHiddenTestCaseFile(e.target.files[0])} />
                    )
                }].map((field, index) => (
                    <Form.Group as={Row} className="mb-3" key={index}>
                        <Form.Label column sm={4} className="text-end fw-bold">
                            {field.label}
                        </Form.Label>
                        <Col sm={8}>{field.control}</Col>
                    </Form.Group>
                ))}

                <Form.Text className="text-muted mb-4 d-block ms-2">
                    範例格式：每行交替包含輸入和輸出，例如：<br />
                    1 3<br />
                    4<br />
                    555 5<br />
                    560
                </Form.Text>

                <Row>
                    <Col className="text-center">
                        <Button className={styles.btnDetail} variant="primary" type="submit">提交</Button>
                    </Col>
                </Row>

            </Form>
        </Container>
    );
};

export default THomeworkInput;