import React from 'react';
import { Route } from 'react-router-dom';
import AuthPage from './pages/Auth/AuthPage';
import HomePage from './pages/Home/HomePage';
import Dashboard from './pages/Dashboard/Dashboard/Dashboard';
import TDashboard from './pages/Dashboard/TDashboard/TDashboard';
import HomeworkPage from './pages/Homework/HomeworkPage/HomeworkPage';
import THomeworkPage from './pages/Homework/THomeworkPage/THomeworkPage';
import THomeworkDetail from './pages/Homework/THomeworkDetail/THomeworkDetail';
import THomeworkInput from './pages/Homework/THomeworkInput/THomeworkInput';
import ProblemPage from './pages/Problem/ProblemPage';
import ResultPage from './pages/Result/ResultPage/ResultPage';

import CoursePage from './pages/Course/CoursePage/CoursePage';
import TCoursePage from './pages/Course/TCoursePage/TCoursePage';
import TCourseInput from './pages/Course/TCourseInput/TCourseInput';
import TCourseList from './pages/Course/TCourseList/TCourseList';
import TCourseModify from './pages/Course/TCourseModify/TCourseModify';
import TCourseContestList from './pages/Course/TCourseContestList/TCourseContestList';
import TCourseCourseList from './pages/Course/TCourseCourseList/TCourseCourseList';

import ContestPage from './pages/Contest/ContestPage/ContestPage';
import ContestListPage from './pages/Contest/ContestListPage/ContestListPage';
import ContestResultPage from './pages/Contest/ContestResultPage/ContestResultPage';
import TContestPage from './pages/TContest/TContestPage/TContestPage';
import TContestInput from './pages/TContest/TContestInput/TContestInput';


import SettingPage from './pages/Setting/SettingPage/SettingPage';
import TSettingPage from './pages/Setting/TSettingPage/TSettingPage';

import ProtectedRoute from './components/Auth/ProtectedRoute';
import TStyleChecker from './pages/TStyleChecker/TStyleChecker/TStyleChecker';
import TStyleInput from './pages/TStyleChecker/TStyleInput/TStyleInput';
import StyleCheckResultPage from './pages/Result/StyleCheckReultPage/StyleCheckResultPage';
import LeaderBoardHomework from './pages/LeaderBoard/LeaderBoardHomework/LeaderBoardHomework';
import LeaderBoardContest from './pages/LeaderBoard/LeaderBoardContest/LeaderBoardContest';
import DayEvents from './pages/Calendar/DayEvents';

export const routes = (
    <>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/dashboard" element={<ProtectedRoute />}>
            <Route index element={<Dashboard />} />
        </Route>
        <Route path="/tdashboard" element={<ProtectedRoute />}>
            <Route index element={<TDashboard />} />
        </Route>
        <Route path="/homework" element={<ProtectedRoute />}>
            <Route index element={<HomeworkPage />} />
        </Route>
        <Route path="/thomework" element={<ProtectedRoute />}>
            <Route index element={<THomeworkPage />} />
            <Route path="detail" element={<THomeworkDetail />} />
            <Route path="input" element={<THomeworkInput />} />
        </Route>
        <Route path="/problem" element={<ProtectedRoute />}>
            <Route index element={<ProblemPage />} />
        </Route>
        <Route path="/result" element={<ProtectedRoute />}>
            <Route index element={<ResultPage />} />
        </Route>
        <Route path="/style-check-result" element={<ProtectedRoute />}>
            <Route index element={<StyleCheckResultPage />} />
        </Route>
        <Route path="/setting" element={<ProtectedRoute />}>
            <Route index element={<SettingPage />} />
        </Route>
        <Route path="/tsetting" element={<ProtectedRoute />}>
            <Route index element={<TSettingPage />} />
        </Route>
        <Route path="/course" element={<ProtectedRoute />}>
            <Route index element={<CoursePage />} />
        </Route>
        <Route path="/tcourse" element={<ProtectedRoute />}>
            <Route index element={<TCoursePage />} />
            <Route path="input" element={<TCourseInput />} />
            <Route path="list" element={<TCourseList />} />
            <Route path="courselist" element={<TCourseCourseList />} />
            <Route path="modify" element={<TCourseModify />} />
            <Route path="contestlist" element={<TCourseContestList />} />
            <Route path="add-course-student" element={<TCoursePage />} />
        </Route>
        <Route path="/contest" element={<ProtectedRoute />}>
            <Route index element={<ContestPage />} />
        </Route>
        <Route path="/tcontest" element={<ProtectedRoute />} >
            <Route index element={<TContestPage />} />
            <Route path="input" element={<TContestInput />} />
        </Route>

        <Route path="/tstyle-checker" element={<ProtectedRoute />}>
            <Route index element={<TStyleChecker />} />
            <Route path="input" element={<TStyleInput />} />
        </Route>

        <Route path="/contestList/:param" element={<ProtectedRoute />}>
            <Route index element={<ContestListPage />} />
        </Route>
        <Route path="/contestResult/:param" element={<ProtectedRoute />}>
            <Route index element={<ContestResultPage />} />
        </Route>

        <Route path="/leaderBoardHomework" element={<ProtectedRoute />}>
            <Route index element={<LeaderBoardHomework />} />
        </Route>

        <Route path="/leaderBoardContest" element={<ProtectedRoute />}>
            <Route index element={<LeaderBoardContest />} />
        </Route>

        <Route path="/events" element={<ProtectedRoute />}>
            <Route index element={<DayEvents />} />
        </Route>

    </>
);
