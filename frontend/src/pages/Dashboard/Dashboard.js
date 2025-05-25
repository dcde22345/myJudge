import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import HomeworkContainer from '../../components/Homework/HomeworkContainer';
import MyCalendar from '../../components/Calendar/MyCalendar';
import '../../styles/pages/Dashboard_Dashboard_Dashboard.css';
import api from '../../services/api';

const Dashboard = () => {
    const { id } = useContext(AuthContext);
    const [studentName, setStudentName] = useState('');
    const [currentHomeworks, setCurrentHomeworks] = useState([]);

    const formatDateTime = (date) => {
        const year = date.getUTCFullYear();
        const month = (date.getUTCMonth() + 1).toString().padStart(2, '0'); // add 1 because months are 0-indexed
        const day = date.getUTCDate().toString().padStart(2, '0');
        const hour = date.getUTCHours().toString().padStart(2, '0');
        const minute = date.getUTCMinutes().toString().padStart(2, '0');
        return `${year}-${month}-${day} ${hour}:${minute}`;
    };

    const fetchHomework = async () => {
        const allHomeworks = await api.getHomeworkData();
        const now = new Date();
        const ongoingHomeworks = [];

        for (let homework of allHomeworks) {
            const startTime = new Date(homework.startTime);
            const endTime = new Date(homework.endTime);

            // 檢查日期有效性
            if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
                console.log("作業日期無效:", homework.homeworkName);
                continue;
            }
            
            // 保存開始和結束時間到作業對象中
            homework.startDate = startTime;
            homework.dueDate = endTime;
            
            // 獲取學生結果
            const result = await api.getStudentResultById(homework.homeworkName, id);
            console.log(`Student result for ${homework.homeworkName}:`, result);
            
            // 獲取分數數據
            const score = await api.getStudentScoreById(homework.homeworkName, id);
            console.log(`Score data for ${homework.homeworkName}:`, score);
            
            // 檢查是否有有效的分數數據
            let hasValidScore = false;
            
            if (Array.isArray(score) && score.length > 0) {
                // 如果是數組且有內容
                homework.totalScore = score.reduce((a, b) => a + b, 0);
                if (homework.totalScore == 99 || homework.totalScore > 100) {
                    homework.totalScore = 100;
                }
                hasValidScore = true;
                console.log(`Valid score found for ${homework.homeworkName}: ${homework.totalScore}`);
            } else if (score && typeof score === 'number') {
                // 如果是數字
                homework.totalScore = score;
                hasValidScore = true;
                console.log(`Valid score (number) found for ${homework.homeworkName}: ${homework.totalScore}`);
            }
            
            // 設置顯示分數的標誌
            if (hasValidScore) {
                homework.showScore = true;
            }
            
            // 分類邏輯
            // UNFINISHED: 未過期且分數小於60 或 沒有分數
            const isExpired = now > endTime;
            const hasHighScore = hasValidScore && homework.totalScore >= 60;
            const hasStarted = now >= startTime;  // 檢查是否已經開始
            
            if (!isExpired && !hasHighScore && hasStarted) {  // 只有已經開始的作業才添加
                // 添加到未完成作業
                ongoingHomeworks.push(homework);
                console.log(`Added to Dashboard (UNFINISHED): ${homework.homeworkName}`);
            }
        }

        setCurrentHomeworks(ongoingHomeworks);
    };

    useEffect(() => {
        const fetchStudentName = async () => {
            const name = await api.getStudentNameById(id);
            setStudentName(name);
        };

        fetchStudentName();
        fetchHomework();
    }, [id]);

    return (
        <Container className="dashboard-container">
            <AltNavbar />
            <Row>
                <Col className="welcome-container">
                    <h2>Hi, {studentName} 你回來了</h2>
                </Col>
            </Row>
            
            <Row>
                <Col>
                    <h2>你還沒完成的作業</h2>
                </Col>
            </Row>
            
            <Row>
                <Col className="section-container">
                    <div className="section-content">
                        {currentHomeworks.map((homework) => {
                            return (
                                <div className="mt-3 mb-3 homework-wrapper" key={homework.homeworkName}>
                                    <HomeworkContainer
                                        homeworkTitle={homework.homeworkName}
                                        startDate={homework.startDate || new Date(homework.startTime)}
                                        dueDate={homework.dueDate || new Date(homework.endTime)}
                                        score={homework.totalScore}
                                        showScore={homework.showScore}
                                    />
                                </div>
                            )
                        })}
                    </div>
                </Col>
            </Row>

            <MyCalendar className="calendar"/>
        </Container>
    );
};

export default Dashboard;
