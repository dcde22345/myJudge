import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Button, Badge, Table } from 'react-bootstrap';
import '../../styles/pages/Result_ResultPage_ResultPage.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ResultPage = () => {
    const { id } = useContext(AuthContext);
    const location = useLocation();
    const { homeworkTitle } = location.state;
    const navigate = useNavigate();

    // State for the score
    const [score, setScore] = useState(0);
    // State for the result
    const [result, setResult] = useState(null);
    // State for loading
    const [isLoading, setIsLoading] = useState(true);
    // State for parsed test cases
    const [testCases, setTestCases] = useState([]);

    // Fetch the score and result when the component is rendered
    useEffect(() => {
        async function fetchData() {
            setIsLoading(true);
            try {
                console.log(homeworkTitle, id);
                const scoreData = await api.getStudentScoreById(homeworkTitle, id);

                if (scoreData && scoreData.length) {
                    let totalScore = scoreData.reduce((a, b) => a + b, 0);
                    if (totalScore == 99 || totalScore > 100) {
                        totalScore = 100;
                    }
                    setScore(totalScore);
                } else {
                    console.log("No score data available");
                    setScore(0);
                }

                const resultData = await api.getStudentResultById(homeworkTitle, id);
                console.log(resultData);
                if (resultData) {
                    const resultArray = resultData.split('\n');
                    setResult(resultArray);
                    
                    // Parse test cases for table display
                    const parsedTestCases = [];
                    let caseNum = 1;
                    
                    resultArray.forEach(line => {
                        if (line.includes('Test case') || line.includes('test case')) {
                            const result = line.includes('AC') ? 'AC' : line.includes('WA') ? 'WA' : '';
                            parsedTestCases.push({
                                number: caseNum,
                                result: result
                            });
                            caseNum++;
                        }
                    });
                    
                    setTestCases(parsedTestCases);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchData();
    }, [homeworkTitle, id]);

    // Define score color based on performance
    const getScoreColor = () => {
        if (score === 100) return 'success';
        if (score >= 80) return 'info';
        if (score >= 60) return 'warning';
        return 'danger';
    };

    // Define score badge text based on performance
    const getScoreBadgeText = () => {
        if (score === 100) return 'Perfect!';
        if (score >= 80) return 'Great Job!';
        if (score >= 60) return 'Passed';
        return 'Needs Improvement';
    };

    // Is this line a final score line?
    const isFinalScoreLine = (line) => {
        return line.includes('最終得分') || line.includes('final score');
    };

    // Find final score text
    const getFinalScoreText = () => {
        if (!result) return '';
        const finalScoreLine = result.find(line => isFinalScoreLine(line));
        return finalScoreLine || '';
    };

    const cardWidth = {
        maxWidth: '500px',
        width: '100%',
        margin: '0 auto',
        border: '1px solid #dee2e6',
        borderRadius: '0.25rem',
        overflow: 'hidden'
    };

    return (
        <Container>
            <AltNavbar />

            {isLoading ? (
                <div className="text-center my-5">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : (
                <div className="d-flex justify-content-center">
                    <div style={cardWidth}>
                        <div className="bg-primary text-white text-center py-3">
                            <h2 className="mb-0">PLUS</h2>
                        </div>

                        <div className="text-center py-4">
                            <div className="score-display">
                                <span className={`display-1 fw-bold text-${getScoreColor()}`}>
                                    {score}
                                </span>
                                <span className="text-muted fs-4">/100</span>
                            </div>
                            <Badge 
                                bg={getScoreColor()} 
                                className="mt-2 px-4 py-2"
                                style={{ fontSize: '16px' }}
                            >
                                {getScoreBadgeText()}
                            </Badge>
                        </div>

                        <Table bordered className="mb-0">
                            <thead>
                                <tr>
                                    <th className="text-center">Test case</th>
                                    <th className="text-center">結果</th>
                                </tr>
                            </thead>
                            <tbody>
                                {testCases.map((testCase, index) => (
                                    <tr key={index}>
                                        <td className="text-center">{testCase.number}</td>
                                        <td className={`text-center ${testCase.result === 'AC' ? 'text-success' : 'text-danger'}`}>
                                            {testCase.result}
                                        </td>
                                    </tr>
                                ))}
                                {getFinalScoreText() && (
                                    <tr>
                                        <td colSpan="2" className="text-center fw-bold">
                                            {getFinalScoreText()}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </Table>

                        <div className="text-center py-3">
                            <Button 
                                variant="primary" 
                                onClick={() => navigate(-1)}
                                className="px-5 py-2"
                                size="lg"
                                style={{ fontSize: '18px', width: '200px' }}
                            >
                                <span className="me-2"></span> Back
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </Container>
    );
};

export default ResultPage;
