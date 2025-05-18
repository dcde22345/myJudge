import React, { useState, useContext, useEffect } from 'react';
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

    // 使用useEffect監測新密碼和確認密碼的變化，並即時驗證
    useEffect(() => {
        // 僅當兩個欄位都有值時才進行比對
        if (newPassword && confirmPassword) {
            if (newPassword !== confirmPassword) {
                setPasswordError('新密碼與確認密碼不一致');
            } else {
                setPasswordError('');
            }
        } else {
            // 如果有一個欄位為空，清除錯誤訊息
            setPasswordError('');
        }
    }, [newPassword, confirmPassword]); // 當任一密碼變更時觸發

    const validateBeforeSubmit = () => {
        // 如果新密碼與確認密碼不一致
        if (newPassword && confirmPassword && newPassword !== confirmPassword) {
            setPasswordError('新密碼與確認密碼不一致');
            return false;
        }
        
        // 如果設置了新密碼，則必須提供舊密碼
        if (newPassword && !oldPassword) {
            setPasswordError('修改密碼時必須提供舊密碼');
            return false;
        }
        
        return true;
    };

    const handleSubmit = async () => {
        if (!validateBeforeSubmit()) {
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
                                onChange={(e) => setNewPassword(e.target.value)} 
                                placeholder="請輸入新密碼"
                            />
                        </Form.Group>

                        <Form.Group className="mb-4">
                            <Form.Label className="fw-bold">確認新密碼</Form.Label>
                            <Form.Control 
                                type="password" 
                                value={confirmPassword} 
                                onChange={(e) => setConfirmPassword(e.target.value)} 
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
