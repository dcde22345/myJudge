import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_THomeworkModify_THomeworkModify.module.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import { useNavigate, useLocation  } from "react-router-dom";
import api from '../../services/api';

const THomeworkModify = () => {
    const [homeworkName, setHomeworkName] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [pdfFile, setPdfFile] = useState(null);
    const [publicTestCases, setPublicTestCases] = useState([]);
    const [hiddenTestCases, setHiddenTestCases] = useState([]);

    const [isContext, setIsContext] = useState(true);

    const readFileContent = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = event => resolve(event.target.result);
            reader.onerror = error => reject(error);
            reader.readAsText(file);
        });
    };

    const handlePublicTestCaseChange = async (index, e) => {
        const file = e.target.files[0];
        const content = await readFileContent(file);
        setPublicTestCases(prev => {
            const updated = [...prev];
            updated[index] = { index, content };
            return updated;
        });
    };

    const handleHiddenTestCaseChange = async (index, e) => {
        const file = e.target.files[0];
        const content = await readFileContent(file);
        setHiddenTestCases(prev => {
            const updated = [...prev];
            updated[index] = { index, content };
            return updated;
        });
    };

    const handlePublicTestCaseUpdate = (index) => {
        if (!publicTestCases[index] || !publicTestCases[index].content) {
            alert('請先選擇測資文件');
            return;
        }
        
        // Update public test case using the new API method that deletes first
        api.updatePublicTestCase(homeWork, publicTestCases[index].content, index)
            .then(success => alert(success ? '公開測資更新成功' : '公開測資更新失敗'))
            .catch(error => alert('更新公開測資時發生錯誤: ' + error));
    };

    const handleHiddenTestCaseUpdate = (index) => {
        if (!hiddenTestCases[index] || !hiddenTestCases[index].content) {
            alert('請先選擇測資文件');
            return;
        }
        
        // Update hidden test case using the new API method that deletes first
        api.updateHiddenTestCase(homeWork, hiddenTestCases[index].content, index)
            .then(success => alert(success ? '隱藏測資更新成功' : '隱藏測資更新失敗'))
            .catch(error => alert('更新隱藏測資時發生錯誤: ' + error));
    };

    const handleStartTimeUpdate = () => {
        if (new Date(startTime) > new Date(endTime)) {
            alert("開始時間不能晚於結束時間！");
            return;
        }
        api.updateHomeworkStartTime(homeWork, startTime)
            .then(success => alert(success ? 'Start time updated successfully' : 'Start time update failed'))
            .catch(error => alert('Error updating start time: ' + error));
    };

    const handleEndTimeUpdate = () => {
        if (new Date(startTime) > new Date(endTime)) {
            alert("開始時間不能晚於結束時間！");
            return;
        }
        api.updateHomeworkEndTime(homeWork, endTime)
            .then(success => alert(success ? 'End time updated successfully' : 'End time update failed'))
            .catch(error => alert('Error updating end time: ' + error));
    };
    // Add missing handler for PDF file change
    const handlePdfFileChange = (e) => {
        setPdfFile(e.target.files[0]);
    };
    const handlePDFUpdate = () => {
        api.updateHomeworkPDF(homeWork, pdfFile)
            .then(success => alert(success ? 'PDF updated successfully' : 'PDF update failed'))
            .catch(error => alert('Error updating PDF: ' + error));
    }

    const navigate = useNavigate();
    const location = useLocation();
    const homeWork = location.state;

    useEffect(() => {
        if (homeWork) {
            setHomeworkName(homeWork);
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

                        setStartTime(formatDate(data.startTime));
                        setEndTime(formatDate(data.endTime));
                        setPublicTestCases(data.testCase);
                        setHiddenTestCases(data.testCaseAnswer);
                        setIsContext(data.contestOrNot);
                    } else {
                        console.log("Failed to fetch homework data for: ", homeWork);
                    }
                })
                .catch(error => {
                    console.error("Error fetching homework data: ", error);
                });
        }
    }, [homeWork]);

    

    return (
        <Container className={styles.thomeworkPageContainer}>
            <AltNavbar />
            <Row>
                <Col className="text-center">
                    <h2 className="my-4">修改作業:</h2>
                </Col>
                <Col className={styles.sectionContainer}>
                    <h2>{homeworkName}</h2>
                </Col>
            </Row>

            <Form className={styles.sectionContainer}>
                {isContext === false && (
                    <>
                        <Form.Group className="mb-3 align-items-center" as={Row}>
                            <Form.Label column sm={5} className="d-flex align-items-center justify-content-end">開始時間</Form.Label>
                            <Col sm={4} className="d-flex align-items-center">
                                <Form.Control type="datetime-local" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                            </Col>
                            <Col sm={3} className="d-flex align-items-center justify-content-center">
                                <Button className={styles.btnDetail} onClick={handleStartTimeUpdate}>更改</Button>
                            </Col>
                        </Form.Group>
                        <Form.Group className="mb-3 align-items-center" as={Row}>
                            <Form.Label column sm={5} className="d-flex align-items-center justify-content-end">結束時間</Form.Label>
                            <Col sm={4} className="d-flex align-items-center">
                                <Form.Control type="datetime-local" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                            </Col>
                            <Col sm={3} className="d-flex align-items-center justify-content-center">
                                <Button className={styles.btnDetail} onClick={handleEndTimeUpdate}>更改</Button>
                            </Col>
                        </Form.Group>
                    </>
                )}
                <Form.Group className="mb-3 align-items-center" as={Row}>
                    <Form.Label column sm={5} className="d-flex align-items-center justify-content-end">PDF匯入處</Form.Label>
                    <Col sm={4} className="d-flex align-items-center">
                        <Form.Control type="file" accept=".pdf" onChange={handlePdfFileChange} />
                    </Col>
                    <Col sm={3} className="d-flex align-items-center justify-content-center">
                        <Button className={styles.btnDetail} onClick={handlePDFUpdate}>更改</Button>
                    </Col>
                </Form.Group>

                {publicTestCases.map((testCase, index) => (
                    <Form.Group key={`public-${index}`} className="mb-3 align-items-center" as={Row}>
                        <Form.Label column sm={5} className="d-flex align-items-center justify-content-end">公開測資 {index + 1}</Form.Label>
                        <Col>
                            <Form.Control type="file" accept=".txt" onChange={(e) => handlePublicTestCaseChange(index, e)} />
                        </Col>
                        <Col>
                            <Button className={styles.btnDetail} onClick={() => handlePublicTestCaseUpdate(index)}>更改</Button>
                        </Col>
                    </Form.Group>
                ))}

                {hiddenTestCases.map((testCase, index) => (
                    <Form.Group key={`hidden-${index}`} className="mb-3 align-items-center" as={Row}>
                        <Form.Label column sm={5} className="d-flex align-items-center justify-content-end">隱藏測資 {index + 1}</Form.Label>
                        <Col sm={4} className="d-flex align-items-center">
                            <Form.Control type="file" accept=".txt" onChange={(e) => handleHiddenTestCaseChange(index, e)} />
                        </Col>
                        <Col sm={3} className="d-flex align-items-center justify-content-center">
                            <Button className={styles.btnDetail} onClick={() => handleHiddenTestCaseUpdate(index)}>更改</Button>
                        </Col>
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
