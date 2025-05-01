// THomeworkPage.js

import React, { useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_THomeworkInput_THomeworkInput.module.css';
import Navbar from '../../components/Navbar/Navbar';
import NavbarLogo from '../../components/Navbar/NavbarLogo';
import { useNavigate } from "react-router-dom";

import api from '../../services/api';

const THomeworkInput = () => {
    const [homeworkName, setHomeworkName] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [pdfFile, setPdfFile] = useState(null);
    const [testCases, setTestCases] = useState([{ testCase: "", testCaseAnswer: "" }]);
    const [publicTestCaseFile, setPublicTestCaseFile] = useState(null); // 公開測試案例檔案
    const [hiddenTestCaseFile, setHiddenTestCaseFile] = useState(null); // 隱藏測試案例檔案
    
    const navigate = useNavigate();
     // 當用戶選擇 PDF 檔案時觸發
    const handlePdfFileChange = async (e) => {
        const file = e.target.files[0];
        setPdfFile(file);
    };

    const handleTestCaseFileChange = async (e, index) => {
        const file = e.target.files[0];
        const content = await readFileContent(file);

        const newTestCases = [...testCases];
        newTestCases[index].testCase = content;
        setTestCases(newTestCases);
    };

    const handleTestCaseAnsFileChange = async (e, index) => {
        const file = e.target.files[0];
        const content = await readFileContent(file);

        const newTestCases = [...testCases];
        newTestCases[index].testCaseAnswer = content;
        setTestCases(newTestCases);
    };

    const handleFileChange = (e) => {
        setPdfFile(e.target.files[0]);
    };


    const handleSubmit = async (e) => {
        e.preventDefault();

        // Check if files have been selected
        if (!startTime || !endTime) {
            alert("請選擇時間");
            return;
        }

        // Check if the start time is later than the end time
        if (new Date(startTime) > new Date(endTime)) {
            alert("開始時間不能晚於結束時間！");
            return; // Stop execution
        }

        // Check if files have been selected
        if (!pdfFile) {
            alert("請選擇PDF文件！");
            return;
        }


        if (!testCases[0].testCase || !testCases[0].testCaseAnswer) {
            alert(`請為隱藏測資 ${1} 選擇文件！`);
            return;
        }

        const allTestCases = testCases.map(tc => tc.testCase);
        const allTestCaseAnswers = testCases.map(tc => tc.testCaseAnswer);

        let formData = new FormData();
        formData.append("pdfFile", pdfFile);

         // 如果有公開測資，添加到表單數據
         if (publicTestCaseFile) {
            console.log("正在添加公開測資到 FormData");
            formData.append("publicTestCaseFile", publicTestCaseFile);
        }   

        // 如果有隱藏測資，添加到表單數據
        if (hiddenTestCaseFile) {
            console.log("正在添加隱藏測資到 FormData");
            formData.append("hiddenTestCaseFile", hiddenTestCaseFile);
        }     

        // 添加作業信息 JSON
        formData.append("homework", JSON.stringify({
            homeworkName,
            startTime,
            endTime,
            // 保持欄位名稱與後端 HomeworkBO 類一致
            publicTestCaseFile: null,  // 這裡設置 null，實際內容會從 MultipartFile 中獲取
            hiddenTestCaseFile: null,  // 這裡設置 null，實際內容會從 MultipartFile 中獲取
            testCase: [],
            testCaseAnswer: [],
            average: 0.0,
            pdfUrl: "",
            pdf: null,
            contestOrNot: false
        }));

        try {
            // 發送 POST 請求到後端
            console.log("正在發送請求到 /homework/add");
            console.log("FormData 內容:", Object.fromEntries(formData.entries()));
            const response = await api.post("/homework/add", formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                }
            });

            if (response.status === 201) {
                console.log("File uploaded successfully.");
                alert("File uploaded successfully."); // Show a success message
                navigate(-1); // Go back to the previous page
            } else {
                console.error('File upload failed: ', response);
            }
        } catch (error) {
            // 處理異常
            console.error('作業上傳失敗: ', error);
            console.error('錯誤詳情:', error.response ? error.response.data : '無詳細錯誤信息');
            console.error('錯誤狀態:', error.response ? error.response.status : '無狀態碼');
            alert(`作業上傳失敗，錯誤: ${error.message}。請重試。`);
        }
    };


    return (
        <Container className={styles.thomeworkPageContainer}>
            <Row>
                <NavbarLogo />
            </Row>
            <Row className="navigation-row">
                <Col className="navigation-container">
                    <Navbar />
                </Col>
            </Row>

            <Row>
                <Col className={styles.sectionContainer}>
                    <h2>上傳新作業</h2>
                </Col>
            </Row>
            <Row>


                <Form className={styles.sectionContainer} onSubmit={handleSubmit}>
                    <Form.Group className="mb-3" controlId="formHomeworkName" as={Row}>
                        <Form.Label column sm={7}>
                            作業名稱
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="text" onChange={(e) => setHomeworkName(e.target.value)} />
                        </Col>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="formStartTime" as={Row}>
                        <Form.Label column sm={7} >
                            開始時間
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="datetime-local" onChange={(e) => setStartTime(e.target.value)} />
                        </Col>
                    </Form.Group>

                    <Form.Group className="mb-3" controlId="formEndTime" as={Row}>
                        <Form.Label column sm={7}>
                            結束時間
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="datetime-local" onChange={(e) => setEndTime(e.target.value)} />
                        </Col>

                    </Form.Group>

                    <Form.Group className="mb-3" controlId="formPDFUpload" as={Row}>
                        <Form.Label column sm={7}>
                            PDF匯入處
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="file" accept=".pdf" onChange={handlePdfFileChange} />
                        </Col>
                    </Form.Group>
                    <Form.Group className="mb-3" controlId="formPublicTestCaseUpload" as={Row}>
                        <Form.Label column sm={7}>
                            公開測資上傳 (.txt檔，格式為一行輸入一行輸出)
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="file" accept=".txt" onChange={handlePublicTestCaseFileChange} />
                        </Col>
                    </Form.Group>

                    <Form.Group className="mb-4" controlId="formPublicTestCaseHint" as={Row}>
                        <Form.Text muted className="ms-3">
                            範例格式: 每行交替包含輸入和輸出，例如:<br/>
                            1 3<br/>
                            4<br/>
                            555 5<br/>
                            560
                        </Form.Text>
                    </Form.Group>

                    {testCases.map((item, index) => (
                        <>
                            <Form.Group className="mb-3" controlId={`formTestDataUpload${index}`} as={Row}>
                                <Form.Label column sm={7}>
                                    隱藏測資 {index + 1}
                                </Form.Label>
                                <Col sm={3}>
                                    <Form.Control type="file" accept=".txt" onChange={(e) => handleTestCaseFileChange(e, index)} />
                                </Col>
                            </Form.Group>
                            <Form.Group className="mb-3" controlId={`formTestAnswerUpload${index}`} as={Row}>
                                <Form.Label column sm={7}>
                                    隱藏測資答案 {index + 1}
                                </Form.Label>
                                <Col sm={3}>
                                    <Form.Control type="file" accept=".txt" onChange={(e) => handleTestCaseAnsFileChange(e, index)} />
                                </Col>
                            </Form.Group>
                        </>
                    ))}
                    <Button onClick={() => setTestCases([...testCases, { testCase: "", testCaseAnswer: "" }])}>+</Button>

                    <Row>
                        <Col className="d-flex justify-content-end align-items-end ">
                            <Button className="mt-5 mb-5" variant="primary" type="submit">
                                提交
                            </Button>
                        </Col>
                    </Row>

                </Form>
            </Row>
        </Container >
    );
};

export default THomeworkInput;
