import React, { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Button, Badge, Table, Row, Col } from 'react-bootstrap';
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
    // State to track if we have detailed test cases with input/output info
    const [hasDetailedTestCases, setHasDetailedTestCases] = useState(false);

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
                    let currentTestCase = null;
                    let hasAnyDetailedTestCase = false;
                    
                    // Process each line in the result
                    for (let i = 0; i < resultArray.length; i++) {
                        const line = resultArray[i].trim();
                        
                        // Test case line pattern: "Test case X: AC" or "Test case X, WA"
                        if (line.match(/^Test case \d+[,:] (AC|WA)$/)) {
                            const caseNumberMatch = line.match(/^Test case (\d+)/);
                            const caseNumber = caseNumberMatch ? parseInt(caseNumberMatch[1]) : parsedTestCases.length + 1;
                            const isAC = line.includes("AC");
                            
                            // If a test case was being processed, save it first
                            if (currentTestCase) {
                                // Check if this test case has detailed info
                                if (currentTestCase.input || currentTestCase.expectedOutput || currentTestCase.actualOutput) {
                                    hasAnyDetailedTestCase = true;
                                }
                                parsedTestCases.push(currentTestCase);
                            }
                            
                            // Create a new test case object
                            currentTestCase = {
                                number: caseNumber,
                                result: isAC ? "AC" : "WA",
                                input: "",
                                expectedOutput: "",
                                actualOutput: "",
                                hasDetails: false
                            };
                        } 
                        // Look for input, expected and actual output lines
                        else if (currentTestCase) {
                            if (line.startsWith("輸入:") || line.startsWith("Input:")) {
                                currentTestCase.input = line.substring(line.indexOf(":") + 1).trim();
                                currentTestCase.hasDetails = true;
                            } 
                            else if (line.startsWith("期望輸出:") || line.startsWith("Expected:") || line.startsWith("Expected Output:")) {
                                currentTestCase.expectedOutput = line.substring(line.indexOf(":") + 1).trim();
                                currentTestCase.hasDetails = true;
                            } 
                            else if (line.startsWith("實際輸出:") || line.startsWith("Actual:") || line.startsWith("Actual Output:")) {
                                currentTestCase.actualOutput = line.substring(line.indexOf(":") + 1).trim();
                                currentTestCase.hasDetails = true;
                                
                                // If this is the last line of details for this test case, 
                                // we might see an empty line next, or another test case
                                if (i + 1 < resultArray.length) {
                                    const nextLine = resultArray[i + 1].trim();
                                    if (nextLine === "" || nextLine.match(/^Test case \d+/)) {
                                        if (currentTestCase.hasDetails) {
                                            hasAnyDetailedTestCase = true;
                                        }
                                        parsedTestCases.push(currentTestCase);
                                        currentTestCase = null;
                                    }
                                }
                            }
                            // If we encounter an empty line after collecting info, add the test case
                            else if (line === "") {
                                if (currentTestCase.hasDetails) {
                                    hasAnyDetailedTestCase = true;
                                }
                                parsedTestCases.push(currentTestCase);
                                currentTestCase = null;
                            }
                        }
                        // Final score line
                        else if (line.includes("最終得分") || line.includes("Final Score")) {
                            // Just ignore this line as we handle it separately
                        }
                    }
                    
                    // Add the last test case if it exists and wasn't added yet
                    if (currentTestCase) {
                        if (currentTestCase.hasDetails) {
                            hasAnyDetailedTestCase = true;
                        }
                        parsedTestCases.push(currentTestCase);
                    }
                    
                    setHasDetailedTestCases(hasAnyDetailedTestCase);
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
        return line.includes('最終得分') || line.includes('Final Score');
    };

    // Find final score text
    const getFinalScoreText = () => {
        if (!result) return '';
        const finalScoreLine = result.find(line => isFinalScoreLine(line));
        if (finalScoreLine) {
            // Replace Chinese text with English
            return finalScoreLine.replace('最終得分', 'Final Score');
        }
        return 'Final Score: ' + score.toFixed(2);
    };

    // Calculate card width based on number of test cases and if we have detailed test cases
    const calculateCardWidth = () => {
        // Base width for small number of test cases
        let width = '500px';
        
        if (testCases.length > 10) {
            width = '1000px'; // For many test cases
        } else if (testCases.length > 5 || hasDetailedTestCases) {
            width = '800px'; // For medium number of test cases or if there are detailed test cases
        }
        
        return {
            maxWidth: width,
            width: '100%',
            margin: '0 auto',
            border: '1px solid #dee2e6',
            borderRadius: '0.25rem',
            overflow: 'hidden'
        };
    };

    // Determine if we need to paginate based on test case count
    const shouldPaginate = () => {
        return testCases.length > 15; // Paginate if more than 15 test cases
    };

    // Get table height style based on number of test cases
    const getTableHeight = () => {
        if (testCases.length <= 5) return {};
        if (testCases.length <= 10) return { maxHeight: '400px', overflow: 'auto' };
        return { maxHeight: '500px', overflow: 'auto' };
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
                    <div style={calculateCardWidth()}>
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

                        <div style={getTableHeight()}>
                            <Table bordered className="mb-0">
                                <thead>
                                    <tr>
                                        <th className="text-center" style={{width: hasDetailedTestCases ? '10%' : '50%'}}>Test Case</th>
                                        {hasDetailedTestCases && (
                                            <>
                                                <th className="text-center" style={{width: '25%'}}>Input</th>
                                                <th className="text-center" style={{width: '25%'}}>Expected Output</th>
                                                <th className="text-center" style={{width: '25%'}}>Actual Output</th>
                                            </>
                                        )}
                                        <th className="text-center" style={{width: hasDetailedTestCases ? '15%' : '50%'}}>Result</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {testCases.map((testCase, index) => (
                                        <tr key={index}>
                                            <td className="text-center">{testCase.number}</td>
                                            {hasDetailedTestCases && (
                                                <>
                                                    <td className="text-start" style={{whiteSpace: 'pre-wrap'}}>
                                                        {testCase.hasDetails && testCase.input}
                                                    </td>
                                                    <td className="text-start" style={{whiteSpace: 'pre-wrap'}}>
                                                        {testCase.hasDetails && testCase.expectedOutput}
                                                    </td>
                                                    <td className="text-start" style={{whiteSpace: 'pre-wrap'}}>
                                                        {testCase.hasDetails && testCase.actualOutput}
                                                    </td>
                                                </>
                                            )}
                                            <td className={`text-center ${testCase.result === 'AC' ? 'text-success' : 'text-danger'}`}>
                                                {testCase.result}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colSpan={hasDetailedTestCases ? 5 : 2} className="text-center fw-bold">
                                            {getFinalScoreText()}
                                        </td>
                                    </tr>
                                </tfoot>
                            </Table>
                        </div>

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
