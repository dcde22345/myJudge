import React, { useRef, useState } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import Navbar from '../../components/Navbar/Navbar';
import NavbarLogo from '../../components/Navbar/NavbarLogo';
import styles from '../../styles/pages/Course_TCourseInput_TCourseInput.module.css';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const TCourseInput = () => {
    const navigate = useNavigate();
    const [pdfFile, setPdfFile] = useState(null);
    const [courseName, setCourseName] = useState("");


    const handlePdfFileChange = async (e) => {
        const file = e.target.files[0];
        setPdfFile(file);
    };


    const submitCourse = async () => {
        if (!courseName) {
            alert("請輸入講義名稱！");
            return;
        }
        if (!pdfFile) {
            alert("請選擇PDF文件！");
            return;
        }

        // 使用FormData來準備上傳數據
        let formData = new FormData();
        formData.append("pdfFile", pdfFile);
        
        // 現在使用與作業上傳相同的API，但設置isHomework=false
        formData.append("homework", JSON.stringify({
            homeworkName: courseName, 
            startTime: new Date().toISOString(), 
            endTime: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString(), // 默認一年有效期
            publicTestCaseFile: null,
            hiddenTestCaseFile: null,
            average: 0.0,
            pdfUrl: "", 
            pdf: null,
            isHomework: false // 這表示這是講義材料，不是作業
        }));

        try {
            const success = await api.uploadHomework(formData);
            if (success) {
                alert("講義上傳成功。");
                navigate('/tcourse');
            } else {
                alert("講義上傳失敗，請重試。");
            }
        } catch (error) {
            alert(`講義上傳失敗，錯誤: ${error.message}`);
        }
    };



    return (
        <Container className={styles.courseContainer}>
            <Row >
                <NavbarLogo />
            </Row>
            <Row>
                <Form className={styles.sectionContainer}>
                    <Form.Group className="mb-3" controlId="formLectureName" as={Row}>
                        <Form.Label column sm={7}>
                            講義名稱
                        </Form.Label>
                        <Col sm={3}>
                            <Form.Control type="text" onChange={(e) => setCourseName(e.target.value)} />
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
                </Form>
            </Row>

            <Row  >
                <Col className={`${styles.sectionContainer} d-flex justify-content-end align-items-end`}>
                    <Button variant="primary" onClick={submitCourse}>
                        完成
                    </Button>
                </Col>
            </Row>


        </Container >
    );
};

export default TCourseInput;
