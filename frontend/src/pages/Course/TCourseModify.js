import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import styles from '../../styles/pages/Course_TCourseModify_TCourseModify.module.css';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../../services/api';

const TCourseModify = () => {
    const [homeWorkTitle, setHomeWorkTitle] = useState("");
    const [newHomeworkTitle, setNewHomeworkTitle] = useState("");
    const [pdfFile, setPdfFile] = useState(null);
    const [testCase, setTestCase] = useState("");
    const [testCaseAnswer, setTestCaseAnswer] = useState("");

    const navigate = useNavigate();
    const location = useLocation();
    // Check for both property names that might be used when navigating to this page
    const homeWork = location.state?.fileTitle || location.state?.homeworkTitle;
    
    // Add debug logging to help identify what's in location.state
    useEffect(() => {
        console.log("Location state received:", location.state);
        console.log("Using homework/material title:", homeWork);
        
        // If still undefined, show error message
        if (!homeWork) {
            console.error("No title found in navigation state - cannot update material");
        } else {
            // Initialize the new title with the current title
            setNewHomeworkTitle(homeWork);
        }
    }, [location.state, homeWork]);

    const handlePdfFileChange = async (e) => {
        const file = e.target.files[0];
        setPdfFile(file);
    };

    const readFileContent = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = event => resolve(event.target.result);
            reader.onerror = error => reject(error);
            reader.readAsText(file);
        });
    };

    const handleTitleUpdate = async () => {
        // Validate required data before making the API call
        if (!homeWork) {
            alert("錯誤：無法更新標題，講義或作業標題未定義。");
            return;
        }

        if (!newHomeworkTitle.trim()) {
            alert("請輸入新的標題。");
            return;
        }

        if (newHomeworkTitle.trim() === homeWork) {
            alert("新標題與原標題相同，無需更新。");
            return;
        }

        console.log(`Updating title from: ${homeWork} to: ${newHomeworkTitle}`);
        
        try {
            const success = await api.updateHomeworkName(homeWork, newHomeworkTitle.trim());
            if (success) {
                alert('標題更新成功！');
                // Navigate back or refresh the page
                navigate(-1);
            } else {
                alert('標題更新失敗，請重試。');
            }
        } catch (error) {
            console.error("Title update error:", error);
            alert(`標題更新錯誤: ${error.message || error}`);
        }
    };

    const handlePDFUpdate = () => {
        // Validate required data before making the API call
        if (!homeWork) {
            alert("錯誤：無法更新PDF，講義或作業標題未定義。");
            return;
        }

        if (!pdfFile) {
            alert("請先選擇要上傳的PDF文件。");
            return;
        }

        console.log(`Updating PDF for: ${homeWork}`);
        
        api.updateHomeworkPDF(homeWork, pdfFile)
            .then(success => {
                if (success) {
                    alert('PDF更新成功！');
                } else {
                    alert('PDF更新失敗，請重試。');
                }
            })
            .catch(error => {
                console.error("PDF update error:", error);
                alert(`PDF更新錯誤: ${error.message || error}`);
            });
    }

    return (
        <Container className={styles.courseContainer}>
            <AltNavbar />
            <Row>
                <Col className={styles.sectionContainer}>
                    <h2>{homeWork}</h2>
                </Col>
            </Row>

            <Row>
                <Form className={styles.sectionContainer}>
                    <Form.Group className="mb-3" controlId="formPDFUpload" as={Row}>
                        <Form.Label column md={4}>
                            PDF匯入處
                        </Form.Label>
                        <Col md={4}>
                            <Form.Control type="file" accept=".pdf" onChange={handlePdfFileChange} />
                        </Col>
                        <Col md={4}>
                            <Button variant="primary" type="button" onClick={handlePDFUpdate}>更改PDF</Button>
                        </Col>
                    </Form.Group>

                </Form>
            </Row>

            <Row>
                <Col className={`${styles.sectionContainer} d-flex justify-content-end align-items-end`}>
                    <Button onClick={() => navigate(-1)}>返回</Button>
                </Col>
            </Row>

        </Container>
    );
};

export default TCourseModify;
