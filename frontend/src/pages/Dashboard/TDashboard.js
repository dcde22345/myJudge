import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../../components/Navbar/Navbar';
import NavbarLogo from '../../components/Navbar/NavbarLogo';
import '../../styles/pages/Dashboard_TDashboard_TDashboard.css';
import api from '../../services/api';
import MyCalendar from '../../components/Calendar/MyCalendar';


const TDashboard = () => {
    const navigate = useNavigate();
    const { id } = useContext(AuthContext);
    const [teacherName, setTeacherName] = useState('');



    useEffect(() => {
        const fetchTeacherName = async () => {
            const name = await api.getTeacherNameById(id);
            setTeacherName(name);
            console.log(name);
            console.log(id);

        };
        fetchTeacherName();
    }, [id]);

    return (
        <Container className="tdashboard-container">
            <Row>
                <NavbarLogo />
            </Row>
            <Row className="navigation-row">
                <Col className="navigation-container">
                    <Navbar />
                </Col>
            </Row>
            <Row>
                <Col className="welcome-container">
                    <h2>Hi, {teacherName}老師 您回來了</h2>
                </Col>
            </Row>
            <Row>

                <Col className="section-container">
                    <h2>想做甚麼呢?</h2>
                </Col>
            </Row>

            <Row className="row-1">
                <Col>
                    <Button onClick={() => navigate("/thomework")}>HW</Button>
                </Col>
                <Col>
                    <Button onClick={() => navigate("/tcontest")}>Contest</Button>
                </Col>
                <Col>
                    <Button onClick={() => navigate("/tcourse")}>Course</Button>
                </Col>
            </Row>
            
            <MyCalendar/>

        </Container>
    );
};

export default TDashboard;
