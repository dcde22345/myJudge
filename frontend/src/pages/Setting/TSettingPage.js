import React, { useState, useContext } from 'react';
import { AuthContext } from '../../components/Auth/AuthContext';
import { Container, Row, Col, Form, Button, Card } from 'react-bootstrap';
import AltNavbar from '../../components/Navbar/AltNavbar';
import styles from '../../styles/pages/Setting_TSettingPage_TSettingPage.module.css';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';


const TSettingPage = () => {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [color, setColor] = useState('White');
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const { id } = useContext(AuthContext);

    const validatePasswords = () => {
        if (newPassword && confirmPassword && newPassword !== confirmPassword) {
            setPasswordError('新密碼與確認密碼不一致');
            return false;
        }
        setPasswordError('');
        return true;
    };

    const handleSubmit = async () => {
        // 验证新密码与确认密码是否一致
        if (!validatePasswords()) {
            return;
        }

        // 如果设置了新密码，则必须提供旧密码
        if (newPassword && !oldPassword) {
            setPasswordError('修改密碼時必須提供舊密碼');
            return;
        }

        const success = await api.updateTeacher(id, oldPassword, newPassword, color, name);
        if (success) {
            window.alert('教師資料更新成功！');
            navigate(-1);
        } else {
            setPasswordError('更新失敗，請檢查舊密碼是否正確');
            console.error('更新教師資料失敗');
        }
    };


    return (
        <Container className={styles.settingPageContainer} style={{ backgroundColor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <AltNavbar />
            
            <Card className="mt-5 shadow" style={{ width: '500px', borderRadius: '10px' }}>
                <Card.Body className="p-5">
                    <h2 className="text-center mb-4">帳號設定</h2>

                    <Form>
                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">名字</Form.Label>
                            <Form.Control 
                                type="text" 
                                value={name} 
                                onChange={(e) => setName(e.target.value)} 
                                placeholder="請輸入名字"
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">舊密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={oldPassword} 
                                onChange={(e) => setOldPassword(e.target.value)} 
                                placeholder="請輸入舊密碼"
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">新密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={newPassword} 
                                onChange={(e) => {
                                    setNewPassword(e.target.value);
                                    if (confirmPassword) validatePasswords();
                                }} 
                                placeholder="請輸入新密碼"
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">確認新密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={confirmPassword} 
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    if (newPassword) validatePasswords();
                                }} 
                                placeholder="請再次輸入新密碼"
                            />
                        </Form.Group>

                        {passwordError && (
                            <div className="text-danger mb-3 text-center">
                                {passwordError}
                            </div>
                        )}

                        <div className="text-center">
                            <Button 
                                onClick={handleSubmit}
                                style={{ 
                                    backgroundColor: '#0d6efd', 
                                    color: 'white',
                                    padding: '10px 40px',
                                    fontSize: '18px',
                                    border: 'none',
                                    borderRadius: '5px',
                                    width: '100%'
                                }}
                            >
                                儲存設定
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
};

export default TSettingPage;
