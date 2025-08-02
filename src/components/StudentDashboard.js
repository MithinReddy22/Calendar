import React, { useState, useEffect, useCallback } from 'react';

const StudentDashboard = () => {
  const [currentMonthIndex, setCurrentMonthIndex] = useState(0);
  const [currentYear, setCurrentYear] = useState(0);
  const [generatedSchedule, setGeneratedSchedule] = useState({});
  const [chapters, setChapters] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState('');

  const toKey = (date) => date.toISOString().split('T')[0];

  const loadScheduleFromDatabase = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/schedule?class=10th Class&subject=Mathematics&year=2025');
      
      if (response.ok) {
        const data = await response.json();
        setChapters(data.chapters || []);
        setGeneratedSchedule(data.schedule || {});
        setLastUpdated(new Date().toLocaleString());
        console.log("Schedule loaded successfully from database");
      } else if (response.status === 404) {
        console.log("No schedule found in database");
        setChapters([]);
        setGeneratedSchedule({});
      } else {
        throw new Error('Failed to load schedule');
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
      alert("Failed to load schedule from database. Make sure the server is running!");
    }
    setIsLoading(false);
  };

  const previousMonth = () => {
    if (currentMonthIndex === 0) {
      setCurrentMonthIndex(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonthIndex(prev => prev - 1);
    }
  };

  const nextMonth = () => {
    if (currentMonthIndex === 11) {
      setCurrentMonthIndex(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonthIndex(prev => prev + 1);
    }
  };

  const getChaptersInCurrentMonth = () => {
    const chaptersInMonth = new Set();
    const startDate = new Date(Date.UTC(currentYear, currentMonthIndex, 1));
    const endDate = new Date(Date.UTC(currentYear, currentMonthIndex + 1, 0));
    let loopDate = new Date(startDate);

    while (loopDate <= endDate) {
      const key = toKey(loopDate);
      const item = generatedSchedule[key];
      if (item?.chapterId) {
        chaptersInMonth.add(item.chapterId);
      }
      loopDate.setUTCDate(loopDate.getUTCDate() + 1);
    }
    return chaptersInMonth;
  };

  const renderCalendarDays = () => {
    const days = [];
    const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getUTCDate();
    let firstDayOfMonth = new Date(Date.UTC(currentYear, currentMonthIndex, 1)).getUTCDay();
    firstDayOfMonth = (firstDayOfMonth === 0) ? 6 : firstDayOfMonth - 1;

    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="day"></div>);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(Date.UTC(currentYear, currentMonthIndex, day));
      const dateKey = toKey(date);
      const schedule = generatedSchedule[dateKey];
      const today = new Date();
      const isToday = date.toDateString() === today.toDateString();

      let dayClass = 'day';
      if (isToday) dayClass += ' today';
      
      let content = <div className={`day-number ${isToday ? 'today-number' : ''}`}>{day}</div>;
      let additionalContent = null;

      if (schedule) {
        const btnClass = schedule.class || schedule.type;

        if (schedule.isNational) {
          dayClass += ' national-holiday';
          additionalContent = <div className="national-holiday-label">{schedule.label}</div>;
        } else if (schedule.type === 'holiday') {
          dayClass += ' holiday';
          additionalContent = <div className="holiday-label">{schedule.label}</div>;
        } else if (['topic', 'test', 'assignment'].includes(schedule.type)) {
          additionalContent = <div className={`topic-display ${btnClass}`}>{schedule.title}</div>;
        }
      }

      days.push(
        <div key={day} className={dayClass}>
          {content}
          {additionalContent}
        </div>
      );
    }

    return days;
  };

  const renderChapterLegend = () => {
    const chaptersInMonth = getChaptersInCurrentMonth();
    const colorMap = {
      intro: '#007bff',
      polynomial: '#6f42c1',
      linearEquations: '#e83e8c',
      triangle: '#20c997',
      topic: '#28a745'
    };

    if (chaptersInMonth.size === 0) {
      return <div className="legend-item">No chapters scheduled for this month.</div>;
    }

    return Array.from(chaptersInMonth).map(chapterId => {
      const chapter = chapters.find(c => c.id === chapterId);
      if (chapter) {
        const representativeClass = chapter.topics[0]?.class || 'topic';
        const color = colorMap[representativeClass] || '#6c757d';
        return (
          <div key={chapterId} className="legend-item">
            <div className="legend-color-swatch" style={{ backgroundColor: color }}></div>
            <span>{chapter.name}</span>
          </div>
        );
      }
      return null;
    });
  };

  const initializeApp = () => {
    const now = new Date();
    setCurrentMonthIndex(now.getMonth());
    setCurrentYear(now.getFullYear());
    loadScheduleFromDatabase();
  };

  useEffect(() => {
    initializeApp();
  }, []);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-500 to-blue-600 p-5">
      <style jsx>{`
        .container {
          max-width: 1400px;
          margin: 0 auto;
          background: rgba(255, 255, 255, 0.95);
          border-radius: 20px;
          overflow: hidden;
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .header {
          background: linear-gradient(135deg, #10b981 0%, #3b82f6 100%);
          color: white;
          text-align: center;
          padding: 30px;
        }

        .header h1 {
          font-size: 2.5rem;
          margin-bottom: 10px;
          font-weight: 300;
        }

        .header p {
          font-size: 1.2rem;
          opacity: 0.9;
          margin-bottom: 10px;
        }

        .student-info {
          font-size: 1rem;
          opacity: 0.8;
          font-style: italic;
        }

        .refresh-section {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 15px;
          margin-top: 15px;
        }

        .refresh-btn {
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border: 2px solid rgba(255, 255, 255, 0.3);
          padding: 10px 20px;
          border-radius: 25px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 600;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .refresh-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          border-color: rgba(255, 255, 255, 0.5);
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
        }

        .refresh-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }

        .last-updated {
          font-size: 0.8rem;
          opacity: 0.7;
        }

        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 30px;
          background: #f8f9fa;
          border-bottom: 1px solid #e9ecef;
        }

        .nav-btn {
          background: #10b981;
          color: white;
          border: none;
          width: 40px;
          height: 40px;
          border-radius: 8px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          transition: all 0.3s;
        }

        .refresh-btn-header {
          background: #10b981;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.3s;
          margin-right: 15px;
        }

        .refresh-btn-header:hover {
          background: #059669;
          transform: translateY(-1px);
        }

        .nav-btn:hover {
          opacity: 0.8;
          transform: translateY(-2px);
        }

        .month-display {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .month-title {
          font-size: 1.8rem;
          font-weight: 600;
          color: #343a40;
          text-align: center;
        }

        .calendar {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 1px;
          background: #dee2e6;
          margin: 0;
        }

        .day-header {
          background: #495057;
          color: white;
          padding: 15px;
          text-align: center;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .day {
          background: white;
          min-height: 120px;
          padding: 8px;
          position: relative;
          border: 1px solid #e9ecef;
        }

        .day.today {
          background: #e8f5e8;
          border: 2px solid #10b981;
        }

        .day-number {
          font-weight: 600;
          color: #495057;
          margin-bottom: 8px;
        }

        .day-number.today-number {
          color: #10b981;
          font-weight: 700;
          font-size: 1.1rem;
        }

        .day.holiday {
          background: #ffebee;
          border: 1px solid #ffcdd2;
        }

        .day.national-holiday {
          background: #fff3e0;
          border: 2px solid #ff9800;
        }

        .holiday-label {
          background: #f44336;
          color: white;
          font-size: 0.7rem;
          padding: 4px 8px;
          border-radius: 10px;
          text-align: center;
          margin-top: 20px;
        }

        .national-holiday-label {
          background: #ff9800;
          color: white;
          font-size: 0.7rem;
          padding: 4px 8px;
          border-radius: 10px;
          text-align: center;
          margin-top: 20px;
        }

        .topic-display {
          background: #28a745;
          color: white;
          padding: 6px 10px;
          border-radius: 15px;
          font-size: 0.75rem;
          width: 100%;
          margin-bottom: 4px;
          text-align: center;
          line-height: 1.2;
          position: relative;
        }

        .topic-display.intro {
          background: #007bff;
        }

        .topic-display.test {
          background: #dc3545;
        }

        .topic-display.assignment {
          background: #ffc107;
          color: #212529;
        }

        .topic-display.polynomial {
          background: #6f42c1;
        }

        .topic-display.linearEquations {
          background: #e83e8c;
        }

        .topic-display.triangle {
          background: #20c997;
        }

        .monthly-legend {
          padding: 20px 30px;
          background: #f8f9fa;
          border-top: 1px solid #e9ecef;
          display: flex;
          flex-wrap: wrap;
          gap: 20px;
          justify-content: center;
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9rem;
          font-weight: 500;
        }

        .legend-color-swatch {
          width: 20px;
          height: 20px;
          border-radius: 5px;
          border: 1px solid rgba(0, 0, 0, 0.1);
        }

        .loading-spinner {
          display: inline-block;
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: white;
          animation: spin 1s ease-in-out infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .no-data-message {
          text-align: center;
          padding: 40px;
          color: #6c757d;
          font-style: italic;
        }
      `}</style>

      <div className="container">
        <div className="header">
          <h1>Mathematics Schedule</h1>
          <p>Class 10th CBSE • 2025</p>
          <div className="student-info">Student Dashboard - View Only</div>
          {lastUpdated && (
            <div className="last-updated">
              Last updated: {lastUpdated}
            </div>
          )}
        </div>

        <div className="calendar-header">
          <button className="nav-btn" onClick={previousMonth}>
            &#8249;
          </button>
          <div className="month-display">
            <button 
              className="refresh-btn-header" 
              onClick={loadScheduleFromDatabase}
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
            <h2 className="month-title">
              {monthNames[currentMonthIndex]} {currentYear}
            </h2>
          </div>
          <button className="nav-btn" onClick={nextMonth}>
            &#8250;
          </button>
        </div>

        {Object.keys(generatedSchedule).length === 0 && !isLoading ? (
          <div className="no-data-message">
            <h3>📋 No schedule data available</h3>
            <p>Please check if the teacher has created and saved a schedule in the system.</p>
            <button className="refresh-btn" onClick={loadScheduleFromDatabase}>
              🔄 Try Refreshing
            </button>
          </div>
        ) : (
          <>
            <div className="calendar">
              <div className="day-header">MON</div>
              <div className="day-header">TUE</div>
              <div className="day-header">WED</div>
              <div className="day-header">THU</div>
              <div className="day-header">FRI</div>
              <div className="day-header">SAT</div>
              <div className="day-header">SUN</div>
              {renderCalendarDays()}
            </div>

            <div className="monthly-legend">
              {renderChapterLegend()}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;