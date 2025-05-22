import React, { useState, useContext, useEffect } from 'react';
import { Container, Row, Col, Form, Button, NavLink } from 'react-bootstrap';
import '../../styles/pages/Auth_AuthPage.css';
import { useNavigate } from 'react-router-dom';
import logoImage from "../../images/logo.png";
import schoolLogoImage from "../../images/school_logo.jpg"
import Image from 'react-bootstrap/Image';
import { AuthContext } from '../../components/Auth/AuthContext';
import { RoleContext } from '../../components/Auth/RoleContext';
import api from '../../services/api';

const AuthPage = () => {
    const { role } = useContext(RoleContext);
    const navigate = useNavigate();
    const [isSignUp, setIsSignUp] = useState(false);
    const { setIsAuthenticated } = useContext(AuthContext);
    const { setId } = useContext(AuthContext);

    useEffect(() => {
        // 添加類名到 body
        document.body.classList.add('auth-body');
        
        // 組件卸載時移除類名
        return () => {
            document.body.classList.remove('auth-body');
        };
    }, []);

    const switchAuthModeHandler = () => {
        setIsSignUp(!isSignUp);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        let isAuthenticated = false;
        let id, password, confirmPassword;

        if (role === 'student') {
            id = e.target.elements.formBasicId?.value || e.target.elements.formSignUpId?.value;         
            password = e.target.elements.formBasicPassword?.value || e.target.elements.formSignUpPassword?.value;
            confirmPassword = e.target.elements.formSignUpConfirmPassword?.value;
            console.log("Student credentials:", { id, password });
            setId(id);
            if (isSignUp) {
                if (!/^\d{9}$/.test(id)) {
                    alert('ID 必須是學號');
                    return;
                }
                // Student Sign Up
                console.log("Attempting to register student:", { id, password, confirmPassword });
                isAuthenticated = await api.addStudent(id, password, confirmPassword);
                if (isAuthenticated) {
                    // Sign up successful, switch to sign in form
                    setIsSignUp(false);
                    alert('Sign up successful! You can now log in.');
                } else {
                    // Handle failed sign up
                    alert('Failed to sign up');
                }
            } else {
                // Student Sign In
                console.log("Attempting to log in student:", { id, password });
                isAuthenticated = await api.authenticateStudent(id, password);
                if (isAuthenticated) {
                    setIsAuthenticated(true);
                    navigate('/dashboard');
                } else {
                    // Handle failed authentication
                    alert('Failed to authenticate');
                }
            }
        } else if (role === 'teacher') {
            id = e.target.elements.formTeacherId.value;
            password = e.target.elements.formTeacherPassword.value;
            console.log("Teacher credentials:", { id, password });
            isAuthenticated = await api.authenticateTeacher(id, password);
            setId(id);
            if (isAuthenticated) {
                setIsAuthenticated(true);
                navigate('/tdashboard');
            } else {
                // Handle failed authentication
                alert('Failed to authenticate');
            }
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
                        {role === 'student' && !isSignUp && (
                            <>
                                <Row className="auth-switch mb-4">
                                    <Col className="text-center">
                                        <NavLink onClick={switchAuthModeHandler} className="auth-link">
                                            Sign up
                                            <div className="auth-link-line"></div>
                                            <span className="right-circle"></span>
                                        </NavLink>
                                    </Col>
                                </Row>

                                <Form.Group className="form-group_authpagh" controlId="formBasicId">
                                    <Form.Label>User Account</Form.Label>
                                    <Form.Control type="id" placeholder="Enter id" />
                                </Form.Group>

                                <Form.Group className="form-group_authpagh" controlId="formBasicPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control type="password" placeholder="Password" />
                                </Form.Group>

                                <div className="text-center">
                                    <Button variant="primary" type="submit" className="login-button">
                                        LOG IN
                                    </Button>
                                </div>
                            </>
                        )}
                        {role === 'student' && isSignUp && (
                            <>
                                <Row className="auth-switch mb-4">
                                    <Col className="text-center">
                                        <NavLink onClick={switchAuthModeHandler} className="auth-link">
                                            Log In
                                            <div className="auth-link-line"></div>
                                            <span className="right-circle"></span>
                                        </NavLink>
                                    </Col>
                                </Row>

                                <Form.Group className="form-group_authpagh" controlId="formSignUpId">
                                    <Form.Label>Id</Form.Label>
                                    <Form.Control type="id" placeholder="Enter id" />
                                </Form.Group>

                                <Form.Group className="form-group_authpagh" controlId="formSignUpPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control type="password" placeholder="Password" />
                                </Form.Group>

                                <Form.Group className="form-group_authpagh" controlId="formSignUpConfirmPassword">
                                    <Form.Label>Confirm Password</Form.Label>
                                    <Form.Control type="password" placeholder="Confirm Password" />
                                </Form.Group>

                                <div className="text-center">
                                    <Button variant="primary" type="submit" className="signup-button">
                                        Sign Up
                                    </Button>
                                </div>
                            </>
                        )}
                        {role === 'teacher' && (
                            <>
                                <Form.Group className="form-group_authpagh " controlId="formTeacherId">
                                    <Form.Label>Id</Form.Label>
                                    <Form.Control type="id" placeholder="Enter id" />
                                </Form.Group>

                                <Form.Group className="form-group_authpagh" controlId="formTeacherPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control type="password" placeholder="Password" />
                                </Form.Group>

                                <div className="text-center">
                                    <Button variant="primary" type="submit" className="login-button">
                                        Login
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </Col>
            </Row>
        </Container>
    );
};

export default AuthPage;
