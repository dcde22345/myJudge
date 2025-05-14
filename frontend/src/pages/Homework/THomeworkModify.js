import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_THomeworkModify_THomeworkModify.module.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import { useNavigate, useLocation } from "react-router-dom";
import api from '../../services/api';

const THomeworkModify = () => {
    const [homeworkName, setHomeworkName] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [pdfFile, setPdfFile] = useState(null);
    const [publicTestCaseFile, setPublicTestCaseFile] = useState(null);
    const [hiddenTestCaseFile, setHiddenTestCaseFile] = useState(null);
    // const [isContext, setIsContext] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const homeWork = location.state?.homeworkTitle || location.state;

    useEffect(() => {
        if (homeWork) {
            api.getHomeworkByHomeworkName(homeWork)
                .then(data => {
                    if (data) {
                        const formatDate = (date) => {
                            let d = new Date(date);
                            let month = '' + (d.getMonth() + 1);
                            let day = '' + d.getDate();
                            let year = d.getFullYear();
                            let hour = d.getHours();
                            let minute = d.getMinutes();

                            if (month.length < 2) month = '0' + month;
                            if (day.length < 2) day = '0' + day;
                            if (hour < 10) hour = '0' + hour;
                            if (minute < 10) minute = '0' + minute;

                            return [year, month, day].join('-') + 'T' + [hour, minute].join(':');
                        }

                        setHomeworkName(data.homeworkName);
                        setStartTime(formatDate(data.startTime));
                        setEndTime(formatDate(data.endTime));
                    } else {
                        console.log("Failed to fetch homework data for: ", homeWork);
                    }
                })
                .catch(error => {
                    console.error("Error fetching homework data: ", error);
                });
        }
    }, [homeWork]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!homeworkName) return alert("請輸入作業名稱！");
        if (!startTime || !endTime) return alert("請選擇時間");
        if (new Date(startTime) > new Date(endTime)) return alert("開始時間不能晚於結束時間！");

        // Update start and end times
        let startTimeSuccess = true;
        let endTimeSuccess = true;
        
        if (startTime) {
            startTimeSuccess = await api.updateHomeworkStartTime(homeWork, startTime);
            if (!startTimeSuccess) alert("更新開始時間失敗");
        }
        
        if (endTime) {
            endTimeSuccess = await api.updateHomeworkEndTime(homeWork, endTime);
            if (!endTimeSuccess) alert("更新結束時間失敗");
        }

        // Update PDF if provided
        let pdfSuccess = true;
        if (pdfFile) {
            pdfSuccess = await api.updateHomeworkPDF(homeWork, pdfFile);
            if (!pdfSuccess) alert("更新PDF失敗");
        }

        // Update test cases if provided
        let testCasesSuccess = true;
        
        if (publicTestCaseFile) {
            // First delete existing public test cases
            const deleteSuccess = await api.deleteTestCasesByType(homeWork, true);
            if (!deleteSuccess) {
                alert("刪除舊的公開測資失敗");
                testCasesSuccess = false;
            }
        }
        
        if (hiddenTestCaseFile) {
            // First delete existing hidden test cases
            const deleteSuccess = await api.deleteTestCasesByType(homeWork, false);
            if (!deleteSuccess) {
                alert("刪除舊的隱藏測資失敗");
                testCasesSuccess = false;
            }
        }
        
        // Only upload new test cases if deletion was successful
        if (testCasesSuccess && (publicTestCaseFile || hiddenTestCaseFile)) {
            testCasesSuccess = await api.uploadTestCaseFiles(homeWork, publicTestCaseFile, hiddenTestCaseFile);
            if (!testCasesSuccess) alert("更新測試案例失敗");
        }

        if (startTimeSuccess && endTimeSuccess && pdfSuccess && testCasesSuccess) {
            alert("作業更新成功。");
            navigate(-1);
        } else {
            alert("部分更新失敗，請查看錯誤訊息。");
        }
    };

    return (
        <Container className={styles.thomeworkPageContainer}>
            <AltNavbar />
            <Row>
                <Col className="text-center">
                    <h2 className="my-4">修改作業:{homeworkName}</h2>
                </Col>
            </Row>
            <Form className={`${styles.sectionContainer} p-4`} onSubmit={handleSubmit}>
                {[{
                    label: "作業名稱", control: (
                        <Form.Control type="text" value={homeworkName} disabled />
                    )
                }, {
                    label: "開始時間", control: (
                        <Form.Control type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                    )
                }, {
                    label: "結束時間", control: (
                        <Form.Control type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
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

                <Row>
                    <Col className="text-center">
                        <Button className={styles.btnDetail} variant="primary" type="submit">提交</Button>
                    </Col>
                </Row>
            </Form>
        </Container>
    );
};

export default THomeworkModify;
