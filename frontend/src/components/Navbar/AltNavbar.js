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
import importImage from '../../images/Function.png'; // Reusing Function icon for now
import '../../styles/components/AltNavbar.css';

const AltNavbar = () => {
    const navigate = useNavigate();
    const { role } = useContext(RoleContext);
    const [showNotification, setShowNotification] = useState(false);
    const [showMail, setShowMail] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    const toggleNotification = () => {
        setShowNotification(!showNotification);
        setShowMail(false);
        setShowProfile(false);
    };

    const toggleMail = () => {
        setShowMail(!showMail);
        setShowNotification(false);
        setShowProfile(false);
    };

    const toggleProfile = () => {
        setShowProfile(!showProfile);
        setShowNotification(false);
        setShowMail(false);
    };

    const handleFunction = () => {
        const functionPrefix = role === 'teacher' ? '/tfunction' : '/function';
        navigate(functionPrefix);
        setShowProfile(false);
    };

    const prefix = role === 'teacher' ? '/t' : '/';
    const dashboardPath = role === 'teacher' ? '/tdashboard' : '/dashboard';

    const handleSetting = () => {
        navigate(prefix + "setting");
        setShowProfile(false);
    };

    const handleImportStudents = () => {
        navigate('/tadd-student-list');
        setShowProfile(false);
    };

    const handleLogout = () => {
        navigate('/');
        setShowProfile(false);
    };

    const handleHome = () => {
        navigate(dashboardPath);
    };

    return (
        <>
            <div className="navbar-container">
                <div className="logo-container">
                    <h1>SubmiX</h1>
                </div>
                <div className="icons-container">
                    <div className="icon-wrapper">
                        <Image 
                            src={homeImage} 
                            alt="Home" 
                            className="icon" 
                            onClick={handleHome}
                        />
                    </div>
                    <div className="icon-wrapper">
                        <Image 
                            src={notificationImage} 
                            alt="Notification" 
                            className="icon" 
                            onClick={toggleNotification}
                        />
                        {showNotification && (
                            <div className="notification-dropdown">
                                <div className="panel-header">
                                    <h3>Notification</h3>
                                </div>
                                <div className="panel-content">
                                    
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="icon-wrapper">
                        <Image 
                            src={mailImage} 
                            alt="Mail" 
                            className="icon" 
                            onClick={toggleMail}
                        />
                        {showMail && (
                            <div className="mail-dropdown">
                                <div className="panel-header">
                                    <h3>MailBox</h3>
                                </div>
                                <div className="panel-content">
                                    
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="icon-wrapper">
                        <Image 
                            src={profileImage} 
                            alt="Profile" 
                            className="icon" 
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
                                {role === 'teacher' && (
                                    <div className="profile-option" onClick={handleImportStudents}>
                                        <Image src={importImage} alt="Import Students" className="option-icon" />
                                        <span className="option-text">Import Students</span>
                                    </div>
                                )}
                                <div className="profile-option" onClick={handleLogout}>
                                    <Image src={logoutImage} alt="Logout" className="option-icon" />
                                    <span className="option-text">Log out</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default AltNavbar; 