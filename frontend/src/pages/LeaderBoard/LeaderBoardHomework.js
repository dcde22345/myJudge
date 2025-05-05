import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Table } from 'react-bootstrap';
import '../../styles/pages/LeaderBoard_LeaderBoardHomework_LeaderBoardHomework.css';
import AltNavbar from '../../components/Navbar/AltNavbar';
import api from '../../services/api';
import { useLocation } from 'react-router-dom';

const LeaderBoardHomework = () => { 
    const location = useLocation();
    const { homeworkTitle } = location.state;
    console.log(homeworkTitle);
    
    const [leaderBoardHomeworkData, setLeaderBoardHomeworkData] = useState(null);
    
    useEffect(() =>{
            async function fetchLeaderBoardData(){
                const data = await api.getLeaderBoardHomework(homeworkTitle);
                if(data){
                    setLeaderBoardHomeworkData(data);     
                }
            };

            fetchLeaderBoardData();
        }, [homeworkTitle]);


    return (
        <Container className="leaderboardhomework-page-container">
			<AltNavbar />
            <Row className="leaderboard-row">
				<Table striped bordered hover>
					<thead>
						<tr>
						<th>Rank</th>
						<th>Student ID</th>
						<th>Score</th>
						</tr>
					</thead>
					<tbody>
						{leaderBoardHomeworkData
						? leaderBoardHomeworkData.rankItems.map((item, index) => (
							<tr key={item.id}>
								<td>{item.rank}</td>
								<td>{item.sid}</td>
								<td>{item.score}</td>
							</tr>
							))
						: null}
					</tbody>
					{leaderBoardHomeworkData && (
						<tfoot>
						<tr>
							<td 
								colSpan={2} className="fw-bold">總人數：
								{leaderBoardHomeworkData.rankItems.length}
							</td>
							<td 
								colSpan={2} className="fw-bold">平均分數：
								{(
									leaderBoardHomeworkData.rankItems.reduce((sum, item) => sum + item.score, 0) /
									leaderBoardHomeworkData.rankItems.length
								).toFixed(2)}
							</td>
						</tr>
						</tfoot>
					)}
				</Table>
			</Row>
        </Container>
    );
};

export default LeaderBoardHomework;
