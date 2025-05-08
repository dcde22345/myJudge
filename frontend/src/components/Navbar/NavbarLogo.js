import React, { useState, useContext } from 'react';
import { Row, Col, Image } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { RoleContext } from '../Auth/RoleContext';
import homeImage from '../../images/Home.png';
import notificationImage from '../../images/Notification.png';
import mailImage from '../../images/Mail.png';
import profileImage from '../../images/profile.png';
import functionImage from '../../images/Function.png';
import settingImage from '../../images/Setting.png';
import logoutImage from '../../images/LogOut.png';
import '../../styles/components/Navbar_NavbarLogo.css';

const NavbarLogo = () => {
    const navigate = useNavigate();
    const { role } = useContext(RoleContext);
    const [showNotification, setShowNotification] = useState(false);
    const [showMail, setShowMail] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    const toggleNotification = () => {
        setShowNotification(!showNotification);
        setShowMail(false); // 關閉郵件面板
        setShowProfile(false); // 關閉個人資料面板
    };

    const toggleMail = () => {
        setShowMail(!showMail);
        setShowNotification(false); // 關閉通知面板
        setShowProfile(false); // 關閉個人資料面板
    };

    const toggleProfile = () => {
        setShowProfile(!showProfile);
        setShowNotification(false); // 關閉通知面板
        setShowMail(false); // 關閉郵件面板
    };

    const handleFunction = () => {
        // 功能選項的處理邏輯
        console.log("Function selected");
        // 依照 role 給定不同的路由前綴
        const functionPrefix = role === 'teacher' ? '/tfunction' : '/function';
        navigate(functionPrefix);
        setShowProfile(false);
    };

    // 依照 role 給定不同的路由前綴
    const prefix = role === 'teacher' ? '/t' : '/';

    const handleSetting = () => {
        // 導航到設定頁面
        console.log("Setting selected");
        navigate(prefix + "setting");
        setShowProfile(false);
    };

    const handleLogout = () => {
        // 登出
        console.log("Logout selected");
        // 清除用戶登入狀態並導航到主頁
        navigate('/');
        setShowProfile(false);
    };

    return (
        <div>
            <Row>
                <Col className="logo-container_dashboard_left">
                    <div className="submix-home-container">
                        <h1>SubmiX</h1>
                        <div className="icons-group">
                            <Link to={role === 'teacher' ? '/tdashboard' : '/dashboard'} className="home-icon-link">
                                <Image src={homeImage} alt="Home" className="home-icon" />
                            </Link>
                            <div className="notification-icon-container">
                                <Image 
                                    src={notificationImage} 
                                    alt="Notification" 
                                    className="notification-icon" 
                                    onClick={toggleNotification}
                                />
                            </div>
                            <div className="mail-icon-container">
                                <Image 
                                    src={mailImage} 
                                    alt="Mail" 
                                    className="mail-icon" 
                                    onClick={toggleMail}
                                />
                            </div>
                            <div className="profile-icon-container">
                                <Image 
                                    src={profileImage} 
                                    alt="Profile" 
                                    className="profile-icon" 
                                    onClick={toggleProfile}
                                />
                                {showProfile && (
                                    <div className="profile-dropdown">
                                        <div className="profile-option" onClick={handleFunction}>
                                            <Image src={functionImage} alt="Function" className="option-icon" />
                                            <span className="option-text">Function</span>
                                        </div>
                                        <div className="profile-option" onClick={handleSetting}>
                                            <Image src={settingImage} alt="Setting" className="option-icon" />
                                            <span className="option-text">Setting</span>
                                        </div>
                                        <div className="profile-option" onClick={handleLogout}>
                                            <Image src={logoutImage} alt="Logout" className="option-icon" />
                                            <span className="option-text">Log out</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </Col>
            </Row>
            {showNotification && (
                <Row>
                    <Col>
                        <div className="notification-panel">
                            <div className="notification-header">
                                <h3>Notification</h3>
                            </div>
                            <div className="notification-content">
                                
                            </div>
                        </div>
                    </Col>
                </Row>
            )}
            {showMail && (
                <Row>
                    <Col>
                        <div className="mail-panel">
                            <div className="mail-header">
                                <h3>MailBox</h3>
                            </div>
                            <div className="mail-content">
                                
                            </div>
                        </div>
                    </Col>
                </Row>
            )}
        </div>
    );
};

export default NavbarLogo;
