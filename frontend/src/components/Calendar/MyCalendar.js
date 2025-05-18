import React, { useState, useEffect, useContext } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import '../../styles/components/Calendar_MyCalendar.css'; 
import api from '../../services/api';
import { RoleContext } from '../Auth/RoleContext';
import { useNavigate } from 'react-router-dom';

const MyCalendar = () => {
    const [events, setEvents] = useState([]);
    const { role } = useContext(RoleContext);
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchEvents() {
            try {
                // 1. 嘗試直接從所有作業數據建立日曆事件
                const homeworkData = await api.getHomeworkData();
                console.log('作業數據:', homeworkData);
                
                if (homeworkData && homeworkData.length > 0) {
                    const calendarEvents = homeworkData.map(homework => {
                        const startTime = new Date(homework.startTime);
                        const endTime = new Date(homework.endTime);
                        
                        return {
                            id: `hw-${homework.homeworkName}`,
                            title: homework.homeworkName,
                            start: startTime,
                            end: endTime,
                            allDay: false,
                            backgroundColor: '#4CAF50',
                            borderColor: '#388E3C',
                            textColor: '#FFFFFF',
                            extendedProps: {
                                homework: true
                            }
                        };
                    });
                    
                    console.log('從作業數據創建的日曆事件:', calendarEvents);
                    setEvents(calendarEvents);
                } else {
                    console.warn('沒有找到作業數據');
                    
                    // 2. 如果作業數據未獲取到，嘗試使用日曆 API
                    const calendarResponse = await api.getCalendar();
                    console.log('日曆 API 響應:', calendarResponse);
                    
                    if (calendarResponse && calendarResponse.length > 0) {
                        const formattedEvents = calendarResponse.map(event => ({
                            id: event.id || `event-${Math.random().toString(36).substr(2, 9)}`,
                            title: event.title,
                            start: new Date(event.startTime),
                            end: new Date(event.endTime),
                            allDay: false,
                            backgroundColor: event.isHomework ? '#4CAF50' : '#2196F3',
                            borderColor: event.isHomework ? '#388E3C' : '#1976D2',
                            textColor: '#FFFFFF',
                            extendedProps: {
                                homework: event.isHomework
                            }
                        }));
                        
                        console.log('從日曆 API 創建的事件:', formattedEvents);
                        setEvents(formattedEvents);
                    } else {
                        console.warn('日曆 API 沒有返回數據');
                    }
                }
            } catch (error) {
                console.error('獲取日曆事件失敗:', error);
            }
        }
        
        fetchEvents();
    }, []);

    const handleEventClick = (info) => {
        const event = info.event;
        const currentTime = new Date();
        const startTime = new Date(event.start);
        const endTime = new Date(event.end);

        if (role === "teacher") {
            if (event.extendedProps.homework) {
                navigate('/thomework/modify', { state: { homeworkTitle: event.title } });
            } else {
                navigate('/tcourse/list');
            }
            return;
        }

        if (role === 'student') {
            if (event.extendedProps.homework) {
                if (startTime <= currentTime && endTime >= currentTime) {
                    navigate('/problem', { state: { homeworkTitle: event.title } });
                } else {
                    navigate('/homework');
                }
            } else {
                if (startTime <= currentTime && endTime >= currentTime) {
                    navigate('/contestList/Go', { state: { contestTitle: event.title } });
                } else {
                    navigate('/contest');
                }
            }
        }
    };

    return (
        <div className="calendar-container">
            <FullCalendar
                plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                headerToolbar={{
                    left: 'prev,next today',
                    center: 'title',
                    right: 'dayGridMonth,timeGridWeek'
                }}
                events={events}
                eventClick={handleEventClick}
                height="auto"
                eventTimeFormat={{
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false
                }}
                displayEventTime={true}
                displayEventEnd={true}
                eventDisplay="block"
                dayMaxEvents={true}
                nowIndicator={true}
                weekNumbers={true}
                selectable={true}
                locale="zh-tw"
                buttonText={{
                    today: '今天',
                    month: '月',
                    week: '週'
                }}
            />
        </div>
    );
};

export default MyCalendar;
