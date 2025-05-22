import React from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import AltNavbar from '../../components/Navbar/AltNavbar';
import '../../styles/pages/FunctionPage.css';

const TFunctionPage = () => {
    const navigate = useNavigate();

    const handleHomeworkClick = () => {
        navigate('/thomework');
    };

    const handleCourseClick = () => {
        navigate('/tcourse');
    };

    const handleStudentManagementClick = () => {
        navigate('/tstudent-list');
    };

    return (
        <Container className="function-container">
            <AltNavbar />
            <Row>
                <Col className="function-header">
                    <h2>功能頁面 (Function Page)</h2>
                </Col>
            </Row>
            <Row className="row-equal-height">
                <Col className="function-content">
                    <div className="function-section d-flex flex-column h-100">
                        <h3>學生管理 (Student Management)</h3>
                        <p className="flex-grow-1">管理學生的資料，包括學生名單、成績和學習進度。</p>
                        <div className="mt-auto">
                            <Button variant="primary" className="function-button" onClick={handleStudentManagementClick}>前往學生管理</Button>
                        </div>
                    </div>
                </Col>
                <Col className="function-content">
                    <div className="function-section d-flex flex-column h-100">
                        <h3>作業系統 (HW)</h3>
                        <p className="flex-grow-1">管理學生的作業，查看和評分提交的作業。</p>
                        <div className="mt-auto">
                            <Button variant="primary" className="function-button" onClick={handleHomeworkClick}>前往作業管理</Button>
                        </div>
                    </div>
                </Col>
                <Col className="function-content">
                    <div className="function-section d-flex flex-column h-100">
                        <h3>課程管理 (Course)</h3>
                        <p className="flex-grow-1">創建和管理課程，上傳教材和資源。</p>
                        <div className="mt-auto">
                            <Button variant="primary" className="function-button" onClick={handleCourseClick}>前往課程管理</Button>
                        </div>
                    </div>
                </Col>
            </Row>
        </Container>
    );
};

export default TFunctionPage; 