import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col, Button, Card } from 'react-bootstrap';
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
                <Col md={4}>
                    <Card className="dashboard-card">
                        <Card.Body>
                            <Card.Title>學生管理</Card.Title>
                            <Card.Text>
                                查看所有學生名單或新增學生帳號
                            </Card.Text>
                            <Button
                                variant="primary" 
                                onClick={() => navigate('/tstudent-list')}
                            >
                                查看學生名單
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="dashboard-card">
                        <Card.Body>
                            <Card.Title>作業管理</Card.Title>
                            <Card.Text>
                                新增與修改作業項目
                            </Card.Text>
                            <Button 
                                variant="primary" 
                                onClick={() => navigate('/thomework')}
                            >
                                前往作業頁面
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4}>
                    <Card className="dashboard-card">
                        <Card.Body>
                            <Card.Title>課程管理</Card.Title>
                            <Card.Text>
                                管理課程內容與講義
                            </Card.Text>
                            <Button 
                                variant="primary" 
                                onClick={() => navigate('/tcourse')}
                            >
                                前往課程頁面
                            </Button>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
            
            <MyCalendar/>

        </Container>
    );
};

export default TDashboard;
