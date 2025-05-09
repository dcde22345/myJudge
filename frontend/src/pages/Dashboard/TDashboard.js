import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import AltNavbar from '../../components/Navbar/AltNavbar';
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
            <AltNavbar />
            <Row>
                <Col className="welcome-container">
                    <h2>Hi, {teacherName}老師 您回來了</h2>
                </Col>
            </Row>
            <Row>

                <Col className="section-container">
                    {/* <h2>想做甚麼呢?</h2> */}
                </Col>
            </Row>
            
            <MyCalendar/>

        </Container>
    );
};

export default TDashboard;
