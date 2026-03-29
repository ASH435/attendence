import React, { useState, useEffect, useRef } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { Camera, MapPin, Clock, CheckCircle, XCircle } from 'lucide-react';

const API_URL = '/api/attendance';

function App() {
  const [logs, setLogs] = useState([]);
  const [name, setName] = useState('');
  const [employeeId, setEmployeeId] = useState('');
  const [status, setStatus] = useState(null);
  const [location, setLocation] = useState(null);
  const webcamRef = useRef(null);

  useEffect(() => {
    fetchLogs();
    // Get user location on load
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      });
    }
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await axios.get(API_URL);
      setLogs(res.data);
    } catch (err) {
      console.error('Error fetching logs');
    }
  };

  const handleAttendance = async (type) => {
    if (!name || !employeeId) {
      alert('Please enter Name and Employee ID');
      return;
    }

    if (!location) {
      alert('Location access is required to clock in/out.');
      return;
    }

    const imageSrc = webcamRef.current.getScreenshot();
    if (!imageSrc) {
      alert('Camera access is required.');
      return;
    }

    try {
      const payload = {
        employeeId,
        name,
        type,
        photo: imageSrc,
        location: `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
      };

      await axios.post(API_URL, payload);
      setStatus({ type: 'success', message: `Successfully clocked ${type}!` });
      fetchLogs();
      // Clear inputs
      setName('');
      setEmployeeId('');
    } catch (err) {
      setStatus({ type: 'error', message: 'Failed to record attendance.' });
    }
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>WorkSafe Attendance System</h1>
        <p>Anti-Cheat & Secure Verification</p>
      </header>

      <main style={styles.main}>
        <section style={styles.inputSection}>
          <div style={styles.card}>
            <h3>Employee Verification</h3>
            <input 
              style={styles.input} 
              placeholder="Employee Name" 
              value={name} 
              onChange={(e) => setName(e.target.value)} 
            />
            <input 
              style={styles.input} 
              placeholder="ID Number" 
              value={employeeId} 
              onChange={(e) => setEmployeeId(e.target.value)} 
            />
            
            <div style={styles.webcamWrapper}>
              <Webcam
                audio={false}
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                style={styles.webcam}
              />
              <div style={styles.overlay}><Camera size={16} /> Live Verification</div>
            </div>

            <div style={styles.btnGroup}>
              <button onClick={() => handleAttendance('in')} style={{...styles.btn, backgroundColor: '#10b981'}}>
                Clock In
              </button>
              <button onClick={() => handleAttendance('out')} style={{...styles.btn, backgroundColor: '#ef4444'}}>
                Clock Out
              </button>
            </div>

            {status && (
              <div style={{...styles.status, color: status.type === 'success' ? '#10b981' : '#ef4444'}}>
                {status.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                {status.message}
              </div>
            )}
          </div>
        </section>

        <section style={styles.logsSection}>
          <h3>Attendance History</h3>
          <div style={styles.logList}>
            {logs.map(log => (
              <div key={log.id} style={styles.logCard}>
                <img src={log.photo} alt="Identity" style={styles.logPhoto} />
                <div style={styles.logDetails}>
                  <strong>{log.name}</strong>
                  <span style={{color: log.type === 'in' ? '#10b981' : '#ef4444', fontWeight: 'bold'}}>
                    {log.type.toUpperCase()}
                  </span>
                  <div style={styles.logMeta}>
                    <Clock size={12} /> {log.timestamp}
                  </div>
                  <div style={styles.logMeta}>
                    <MapPin size={12} /> {log.location}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

const styles = {
  container: { fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f3f4f6', minHeight: '100vh' },
  header: { textAlign: 'center', backgroundColor: '#1f2937', color: 'white', padding: '20px 10px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
  main: { display: 'flex', gap: '20px', padding: '20px', maxWidth: '1200px', margin: '0 auto', flexWrap: 'wrap' },
  inputSection: { flex: '1', minWidth: '350px' },
  logsSection: { flex: '2', minWidth: '400px' },
  card: { backgroundColor: 'white', padding: '25px', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' },
  input: { width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '6px', border: '1px solid #d1d5db', boxSizing: 'border-box' },
  webcamWrapper: { position: 'relative', width: '100%', marginBottom: '20px', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#000' },
  webcam: { width: '100%', display: 'block' },
  overlay: { position: 'absolute', top: '10px', left: '10px', backgroundColor: 'rgba(16, 185, 129, 0.8)', color: 'white', padding: '5px 10px', borderRadius: '20px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' },
  btnGroup: { display: 'flex', gap: '10px' },
  btn: { flex: 1, color: 'white', border: 'none', padding: '15px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px', transition: 'opacity 0.2s' },
  status: { marginTop: '15px', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: '500' },
  logList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '15px' },
  logCard: { backgroundColor: 'white', display: 'flex', gap: '15px', padding: '15px', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' },
  logPhoto: { width: '70px', height: '70px', borderRadius: '8px', objectFit: 'cover' },
  logDetails: { display: 'flex', flexDirection: 'column', gap: '4px' },
  logMeta: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: '#6b7280' }
};

export default App;
