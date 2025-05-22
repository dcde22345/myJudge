import React, { useContext } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AltNavbar from '../../components/Navbar/AltNavbar';
import '../../styles/pages/FunctionPage.css';

const FunctionPage = () => {
    const navigate = useNavigate();

    const handleHomeworkClick = () => {
        navigate('/homework');
    };

    const handleCourseClick = () => {
        navigate('/course');
    };

    return (
        <Container className="function-container">
            <AltNavbar />
            <Row>
                <Col className="function-header">
                    <h2>功能頁面</h2>
                </Col>
            </Row>
            <Row>
                <Col className="function-content">
                    <div className="function-section" onClick={handleHomeworkClick}>
                        <h3>作業系統 (HW)</h3>
                        <p>查看並提交您的作業，管理各科目的作業進度。</p>
                        <Button variant="primary" className="function-button">前往作業管理</Button>
                    </div>
                </Col>
                <Col className="function-content">
                    <div className="function-section" onClick={handleCourseClick}>
                        <h3>課程管理 (Course)</h3>
                        <p>查看您註冊的課程，瀏覽課程資料和教材。</p>
                        <Button variant="primary" className="function-button">前往課程頁面</Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default FunctionPage; 