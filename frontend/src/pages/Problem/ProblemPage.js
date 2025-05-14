// ProblemPage.js
import React, { useContext, useState, useEffect } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col, Button, FormControl, Form } from 'react-bootstrap';
import styles from '../../styles/pages/Problem_ProblemPage.module.css'
import AltNavbar from '../../components/Navbar/AltNavbar';

import { Spinner } from 'react-bootstrap';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ProblemPage = () => {
    const { id } = useContext(AuthContext);
    const location = useLocation();
    const navigate = useNavigate();
    const homeworkTitle = location.state.homeworkTitle;

    // State for the user's code input
    const [code, setCode] = useState('');

    // State for the loading indicator
    const [loading, setLoading] = useState(false);
    // State for the language type
    const [language, setLanguage] = useState('java'); // <- default language
    
    const [studentScore, setStudentScore] = useState(0);

    // Function to call when the user submits their code
    const submitCode = async () => {
        if (!code.trim()) {
            alert('請輸入程式碼後再提交');
            return;
        }
        
        setLoading(true); // Show the loading indicator
        try {
            const result = await api.executeCode(id, homeworkTitle, code, language);
            console.log("執行結果:", result);
            
            if (result && result.errorMessage) {
                alert(`程式執行錯誤: ${result.errorMessage}`);
                return;
            }
            
            // Navigate to result page with state
            navigate(`/result/`, { state: { homeworkTitle } });
        } catch (error) {
            console.error('提交程式碼時發生錯誤:', error);
            alert('提交程式碼時發生錯誤，請稍後再試');
        } finally {
            setLoading(false); // Hide the loading indicator
        }
    };

    async function downloadPDF(hwTitle) {
        try {
            const response = await api.get(`/homework/${hwTitle}/pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `${hwTitle}.pdf`);
            document.body.appendChild(link);
            link.click();
        } catch (error) {
            console.error("Download failed:", error);
        }
    }

    useEffect(() => {
        async function fetchData() {
            console.log(homeworkTitle, id);
            const scoreData = await api.getStudentScoreById(homeworkTitle, id);

            if (scoreData && scoreData.length) {
                let totalScore = scoreData.reduce((a, b) => a + b, 0);
                console.log(totalScore);
                if (totalScore === 99 || totalScore > 100) {
                    totalScore = 100;
                }
                setStudentScore(totalScore);
            }
        }

        fetchData();
    }, [homeworkTitle, id]);

    return (
        <Container fluid className={styles["problem-page-container"]}>
            <AltNavbar />
            
            <div className={styles["title-section"]}>
                <div className={styles["row-70em"]}>
                    <h1 className={styles["problem-title"]}>
                        {homeworkTitle}
                    </h1>
                </div>
            </div>
            
            <div className={styles["info-section"]}>
                <div className={styles["row-70em"]}>
                    <Row className="w-100">
                        <Col md={6}>
                            <div className={styles["language-section"]}>
                                <h4 className={styles["language-title"]}>Language</h4>
                                <Form.Select
                                    className={styles["language-select"]}
                                    value={language}
                                    onChange={e => setLanguage(e.target.value)}
                                >
                                    <option value="java">Java</option>
                                    <option value="python">Python</option>
                                </Form.Select>
                            </div>
                        </Col>
                        <Col md={6}>
                            <div className={styles["score-section"]}>
                                <span className={styles["score-label"]}>分數 : </span>
                                <div className={`${styles["score-value"]} ${studentScore >= 60 ? styles["high-score-value"] : styles["low-score-value"]}`}>
                                    {studentScore}
                                </div>
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>
            
            <div className={styles["code-section"]}>
                <div className={styles["row-70em"]} style={{ height: '100%' }}>
                    <div className={styles["submit-section"]}>
                        <FormControl
                            className={styles["formControl-code"]}
                            as="textarea"
                            placeholder="輸入您的程式碼"
                            value={code}
                            onChange={e => setCode(e.target.value)}
                        />
                    </div>
                </div>
            </div>
            
            <div className={styles["buttons-section"]}>
                <div className={styles["row-70em"]}>
                    <div className={styles["button-section"]}>
                        <div>
                            {loading && <Spinner animation="border" className="me-2" />}
                        </div>
                        <div className={styles.leftAlignedButton}>
                            <Button 
                                className={styles["back-button"]}
                                onClick={() => downloadPDF(homeworkTitle)}
                            >
                                Download PDF
                            </Button>
                        </div>
                        <div className={styles["buttons-container"]}>
                            <Button 
                                className={styles["submit-button"]}
                                onClick={submitCode}
                                disabled={loading}
                            >
                                {loading ? 'Submitting...' : 'Submit'}
                            </Button>
                            <Button 
                                className={styles["back-button"]}
                                onClick={() => navigate(-1)}
                            >
                                Back
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </Container>
    );
};

export default ProblemPage;
