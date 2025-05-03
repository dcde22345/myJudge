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
                const response = await api.getCalendar();
                const formattedEvents = response.map(event => ({
                    id: event.id,
                    title: event.title,
                    start: event.startTime,
                    end: event.endTime,
                    backgroundColor: event.homework ? '#4CAF50' : '#2196F3',
                    borderColor: event.homework ? '#388E3C' : '#1976D2',
                    textColor: '#FFFFFF',
                    extendedProps: {
                        homework: event.homework
                    }
                }));
                setEvents(formattedEvents);
            } catch (error) {
                console.error('Failed to fetch events:', error);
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
            navigate('/tcourse/list');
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
