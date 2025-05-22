import React, { useState, useContext } from 'react';
import { Container, Row, Col, Form, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import '../../styles/pages/Auth_AuthPage.css';
import { RoleContext } from '../../components/Auth/RoleContext';

const Tregister = () => {
    const navigate = useNavigate();
    const { setRole } = useContext(RoleContext);
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [name, setName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (password !== confirmPassword) {
            alert('密碼不匹配！');
            return;
        }

        if (!name.trim()) {
            alert('請輸入姓名！');
            return;
        }

        const isAuthenticated = await api.addTeacher(id, password, confirmPassword, name);
        if (isAuthenticated) {
            alert('註冊成功！您現在可以登入了。');
            // 設置角色為教師，並導航到登入頁面
            setRole('teacher');
            navigate('/auth');
        } else {
            alert('註冊失敗');
        }
    };

    return (
        <Container fluid className="auth-container">
            <Row className="w-100 justify-content-center">
                <Col className="title-container_authpage">
                    <h1>SubmiX</h1>
                </Col>
            </Row>
            <Row className="w-100 justify-content-center">
                <Col xs={12} sm={10} md={8} lg={6} xl={4} className="d-flex justify-content-center">
                    <Form className="rowWidth20em" onSubmit={handleSubmit}>
                        <Row className="auth-switch mb-4">
                            <Col className="text-center">
                                <h2>老師註冊</h2>
                            </Col>
                        </Row>

                        <Form.Group className="form-group_authpagh" controlId="formSignUpName">
                            <Form.Label>姓名</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="請輸入姓名" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="form-group_authpagh" controlId="formSignUpId">
                            <Form.Label>帳號</Form.Label>
                            <Form.Control 
                                type="text" 
                                placeholder="請輸入帳號" 
                                value={id}
                                onChange={(e) => setId(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="form-group_authpagh" controlId="formSignUpPassword">
                            <Form.Label>密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                placeholder="請輸入密碼" 
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group className="form-group_authpagh" controlId="formSignUpConfirmPassword">
                            <Form.Label>確認密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                placeholder="請再次輸入密碼" 
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Form.Group>

                        <div className="text-center">
                            <Button variant="primary" type="submit" className="signup-button">
                                註冊
                            </Button>
                        </div>
                    </Form>
                </Col>
            </Row>
        </Container>
    );
};

export default Tregister; 