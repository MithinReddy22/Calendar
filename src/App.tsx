import React, { useState } from 'react';
import Calendar from './components/Calendar';
import StudentDashboard from './components/StudentDashboard';
import './App.css';

function App() {
  const [isTeacher, setIsTeacher] = useState(true);

  const styles = {
    dashboardToggle: {
      position: 'fixed' as const,
      top: '20px',
      right: '20px',
      zIndex: 1000,
      background: isTeacher 
        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        : 'linear-gradient(135deg, #10b981 0%, #3b82f6 100%)',
      color: 'white',
      border: 'none',
      padding: '12px 24px',
      borderRadius: '25px',
      fontWeight: 600,
      cursor: 'pointer',
      fontSize: '0.9rem',
      boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
      transition: 'all 0.3s ease',
      backdropFilter: 'blur(10px)',
    },
    dashboardIndicator: {
      position: 'fixed' as const,
      top: '70px',
      right: '20px',
      zIndex: 999,
      background: isTeacher 
        ? 'rgba(102, 126, 234, 0.9)'
        : 'rgba(16, 185, 129, 0.9)',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '15px',
      fontSize: '0.8rem',
      fontWeight: 500,
      backdropFilter: 'blur(10px)',
    }
  };

  return (
    <div className="App">
      {}
      <button 
        style={{
          ...styles.dashboardToggle,
          transform: 'translateY(0px)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.3)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0px)';
          e.currentTarget.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.2)';
        }}
        onClick={() => setIsTeacher(!isTeacher)}
      >
        {isTeacher ? '👨‍🎓 Switch to Student' : '👨‍🏫 Switch to Teacher'}
      </button>

      {}
      <div style={styles.dashboardIndicator}>
        {isTeacher ? '👨‍🏫 Teacher Dashboard' : '👨‍🎓 Student Dashboard'}
      </div>

      {}
      {isTeacher ? <Calendar /> : <StudentDashboard />}
    </div>
  );
}

export default App;