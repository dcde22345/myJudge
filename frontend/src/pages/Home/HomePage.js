import React, { useContext, useEffect } from 'react';
import { Container, Row, Col, Button } from 'react-bootstrap';
import Image from 'react-bootstrap/Image';
import '../../styles/pages/Home_HomePage.css';
import { Link, useNavigate } from 'react-router-dom';
import logoImage from '../../images/logo.png';
import schoolLogoImage from '../../images/school_logo.jpg';
import { RoleContext } from '../../components/Auth/RoleContext';

const HomePage = () => {
    const { setRole } = useContext(RoleContext);
    const navigate = useNavigate();

    useEffect(() => {
        // 添加類名到 body
        document.body.classList.add('homepage-body');
        
        // 組件卸載時移除類名
        return () => {
            document.body.classList.remove('homepage-body');
        };
    }, []);

    const handleRoleChange = (newRole) => {
        setRole(newRole);
        navigate('/auth');
    };
    
    return (
        <Container className="homepage-container">
            <Row>
                <Col className="title-container_home">
                    <h1>SubmiX</h1>
                </Col>
            </Row>
            <Row>
                <Col className="prompt-container">
                    <p>Please select your identity</p>
                    <p>before entering the system</p>
                </Col>
            </Row>
            <Row>
                <Col className="button-container">
                    <Button variant="secondary" className="large-button" onClick={() => handleRoleChange('teacher')}>
                        Teacher
                    </Button>
                    <Button variant="secondary" className="large-button" onClick={() => handleRoleChange('student')}>
                        Student
                    </Button>
                </Col>
            </Row>
        </Container>
    );
};

export default HomePage;