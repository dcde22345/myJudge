import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col } from 'react-bootstrap';
import styles from '../../styles/pages/Homework_HomeworkPage_HomeworkPage.module.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import HomeworkContainer from '../../components/Homework/HomeworkContainer';
import ScoreContainer from '../../components/Score/ScoreContainer';
import api from '../../services/api';


const HomeworkPage = () => {
    const [currentHomeworks, setCurrentHomeworks] = useState([]);
    const [lateHomeworks, setLateHomeworks] = useState([]);
    const { id } = useContext(AuthContext);
    const [scores, setScores] = useState([]);

    const formatDateTime = (date) => {
        const year = date.getUTCFullYear();
        const month = (date.getUTCMonth() + 1).toString().padStart(2, '0'); // add 1 because months are 0-indexed
        const day = date.getUTCDate().toString().padStart(2, '0');
        const hour = date.getUTCHours().toString().padStart(2, '0');
        const minute = date.getUTCMinutes().toString().padStart(2, '0');
        return `${year}-${month}-${day} ${hour}:${minute}`;
    };

    useEffect(() => {

        console.log(id);

        const fetchData = async () => {
            const allHomeworks = await api.getHomeworkData();
            if (allHomeworks && Array.isArray(allHomeworks)) {
                const mappedData = allHomeworks.map(hw => ({
                    title: hw.homeworkName ?? '未命名作業',
                    startTime: hw.startTime ? new Date(hw.startTime) : null,
                    endTime: hw.endTime ? new Date(hw.endTime) : null
                }));
                console.log('[Mapped Homework Data]:', mappedData);
            } else {
                console.warn('API 回傳資料格式錯誤或為 null');
            }


            const now = new Date();
            const ongoingHomeworks = [];
            const overdueHomeworks = [];
            const scoredHomeworks = [];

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
                
                const result = await api.getStudentResultById(homework.homeworkName, id);

                if (startTime <= now && now <= endTime) {
                    // This homework is ongoing
                    ongoingHomeworks.push(homework);
                } else if (now > endTime) {
                    // This homework is overdue

                    // This homework has result content, so it is in the "scoredHomeworks" category
                    const score = await api.getStudentScoreById(homework.homeworkName, id);
                    homework.totalScore = score.reduce((a, b) => a + b, 0);
                    if (homework.totalScore == 99 || homework.totalScore > 100) {
                        homework.totalScore = 100
                    }
                    scoredHomeworks.push(homework);

                    if (homework.totalScore !== 100) {
                        // This homework has no result content, so it is in the "overdueHomeworks" category
                        overdueHomeworks.push(homework);
                    }
                }
            }

            setCurrentHomeworks(ongoingHomeworks);
            setLateHomeworks(overdueHomeworks);
            setScores(scoredHomeworks); // This is now the list of homeworks with result content
        };
        fetchData();

    }, []);


    return (
        <Container className="homework-page-container">
            <AltNavbar />
            
            <div className={styles.sectionTitle}>
                UNFINISHED
            </div>
            
            <Row className="w-100">
                <div className={styles.sectionContent}>
                        {lateHomeworks
                            .sort((a, b) => {
                                // 確保 dueDate 為 Date 物件後再排序
                                const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
                                const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
                                return dateB - dateA; // 由新到舊排序
                            })
                            .map((hw, index) => (
                                <div key={index} className={styles.homeworkWrapper}>
                                    <HomeworkContainer
                                        homeworkTitle={hw.homeworkName}
                                        startDate={hw.startDate}
                                        dueDate={hw.dueDate}
                                    />
                                </div>
                            ))
                        }
                </div>
                <div className={styles.sectionContent}>
                    {currentHomeworks
                        .sort((a, b) => {
                            // 確保 dueDate 為 Date 物件後再排序
                            const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
                            const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
                            return dateB - dateA; // 由新到舊排序
                        })
                        .map((hw, index) => (
                            <div key={index} className={styles.homeworkWrapper}>
                                <HomeworkContainer
                                    homeworkTitle={hw.homeworkName}
                                    startDate={hw.startDate}
                                    dueDate={hw.dueDate}
                                />
                            </div>
                        ))
                    }
                </div>
            </Row>

            <div className={styles.sectionTitle}>
                FINISHED
            </div>
            
            <Row className="w-100">
                {scores
                    .sort((a, b) => {
                        // 確保 dueDate 為 Date 物件後再排序
                        const dateA = a.dueDate instanceof Date ? a.dueDate : new Date(a.dueDate);
                        const dateB = b.dueDate instanceof Date ? b.dueDate : new Date(b.dueDate);
                        return dateB - dateA; // 由新到舊排序
                    })
                    .map((hw, index) => (
                        <div key={index} className={styles.homeworkWrapper}>
                            <HomeworkContainer
                                homeworkTitle={hw.homeworkName}
                                startDate={hw.startDate}
                                dueDate={hw.dueDate}
                                score={hw.totalScore}
                                showScore={true}
                            />
                        </div>
                    ))
                }
            </Row>
        </Container>
    );
};

export default HomeworkPage;
