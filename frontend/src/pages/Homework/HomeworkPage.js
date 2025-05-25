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
                // FINISHED: 作業已過期 或 作業未過期但分數大於等於60
                const isExpired = now > endTime;
                const hasHighScore = hasValidScore && homework.totalScore >= 60;
                const hasStarted = now >= startTime;  // 檢查是否已經開始
                
                if (isExpired || hasHighScore) {
                    // 添加到已完成作業
                    scoredHomeworks.push(homework);
                    console.log(`Added to FINISHED: ${homework.homeworkName}, isExpired: ${isExpired}, hasHighScore: ${hasHighScore}`);
                } else if (hasStarted) {  // 只有已經開始的作業才添加到未完成
                    if (startTime >= now && now <= endTime) {
                        // 進行中的作業
                        ongoingHomeworks.push(homework);
                        console.log(`Added to UNFINISHED (ongoing): ${homework.homeworkName}`);
                    } else {
                        // 其他未完成作業
                        overdueHomeworks.push(homework);
                        console.log(`Added to UNFINISHED (other): ${homework.homeworkName}`);
                    }
                } else {
                    console.log(`Skipped not started homework: ${homework.homeworkName}`);
                }
            }

            setCurrentHomeworks(ongoingHomeworks);
            setLateHomeworks(overdueHomeworks);
            setScores(scoredHomeworks); // This is now the list of homeworks with result content
            console.log("Final scores array:", scoredHomeworks);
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
                                        score={hw.totalScore}
                                        showScore={hw.showScore}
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
                                    score={hw.totalScore}
                                    showScore={hw.showScore}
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
                                showScore={hw.showScore}
                            />
                        </div>
                    ))
                }
            </Row>
        </Container>
    );
};

export default HomeworkPage;
