import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
// import NavbarLogo from '../Navbar/NavbarLogo';
import AltNavbar from '../Navbar/alt/AltNavbar';
import './FunctionPage.css';

const TFunctionPage = () => {
    const navigate = useNavigate();

    const handleHomeworkClick = () => {
        navigate('/thomework');
    };

    const handleCourseClick = () => {
        navigate('/tcourse');
    };

    return (
        <Container className="function-container">
            <AltNavbar />
            <Row>
                <Col className="function-header">
                    <h2>Function Page</h2>
                </Col>
            </Row>
            <Row>
                <Col className="function-content">
                    <div className="function-section" onClick={handleHomeworkClick}>
                        <h3>作業系統 (HW)</h3>
                        <p>管理學生的作業，查看和評分提交的作業。</p>
                        <Button variant="primary" className="function-button">前往作業管理</Button>
                    </div>
                    <div className="function-section" onClick={handleCourseClick}>
                        <h3>課程管理 (Course)</h3>
                        <p>創建和管理課程，上傳教材和資源。</p>
                        <Button variant="primary" className="function-button">前往課程管理</Button>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default TFunctionPage; 