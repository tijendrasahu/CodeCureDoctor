import React, {useEffect, useState} from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard(){
  const [counts, setCounts] = useState({issues:0, patients:0, reports:0});
  const [loading, setLoading] = useState(true);
  const [doctorInfo, setDoctorInfo] = useState(null);
  const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
  const navigate = useNavigate();

  useEffect(()=>{
    const token = localStorage.getItem('jwt');
    if(!token) { navigate('/login'); return; }
    
    const doctorId = localStorage.getItem('doctor_id');
    if(doctorId) {
      setDoctorInfo({ id: doctorId });
    }

    const fetchData = async () => {
      try {
        // fetch issues for count
        const issuesRes = await axios.get(`${apiBase}/doctors/issues/all`, { headers: { Authorization: `Bearer ${token}` } });
        setCounts(prev=> ({...prev, issues: issuesRes.data.length || 0}));
        
        // patients count - optional endpoint; fallback attempt
        try {
          const patientsRes = await axios.get(`${apiBase}/patients/list`, { headers: { Authorization: `Bearer ${token}` } });
          setCounts(prev=> ({...prev, patients: patientsRes.data.length || 0}));
        } catch(e) {
          // Fallback: count unique patients from issues
          const uniquePatients = new Set(issuesRes.data.map(issue => issue.user_id)).size;
          setCounts(prev=> ({...prev, patients: uniquePatients}));
        }
        
        // reports count
        try {
          const reportsRes = await axios.get(`${apiBase}/reports/all`, { headers: { Authorization: `Bearer ${token}` } });
          setCounts(prev=> ({...prev, reports: reportsRes.data.length || 0}));
        } catch(e) {
          setCounts(prev=> ({...prev, reports: 0}));
        }
      } catch(err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, apiBase]);

  if(loading) {
    return (
      <div className="animate-fadeIn">
        <div className="header-row">
          <h2>Dashboard</h2>
        </div>
        <div className="grid">
          {[1,2,3].map(i => (
            <div key={i} className="card">
              <div className="loading" style={{margin: '1rem auto'}}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="header-row">
        <div>
          <h2>Welcome back, Doctor!</h2>
          <p className="small">Here's your practice overview</p>
        </div>
        <div>
          <Link to="/issues" className="btn">
            📋 View All Issues
          </Link>
        </div>
      </div>
      
      <div className="grid">
        <div className="card">
          <div className="card-header">
            <h3>📋 Open Issues</h3>
            <div className="status status-warning">{counts.issues} pending</div>
          </div>
          <div className="metric-value">{counts.issues}</div>
          <p className="small">Patient issues requiring attention</p>
          <Link to="/issues" className="btn btn-secondary" style={{marginTop: '1rem', width: '100%'}}>
            Review Issues
          </Link>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h3>👥 Patients</h3>
            <div className="status status-success">{counts.patients} active</div>
          </div>
          <div className="metric-value">{counts.patients}</div>
          <p className="small">Patients in your care</p>
          <Link to="/issues" className="btn btn-secondary" style={{marginTop: '1rem', width: '100%'}}>
            View Patients
          </Link>
        </div>
        
        <div className="card">
          <div className="card-header">
            <h3>📄 Reports</h3>
            <div className="status status-success">{counts.reports} uploaded</div>
          </div>
          <div className="metric-value">{counts.reports}</div>
          <p className="small">Medical reports uploaded</p>
          <div className="btn btn-secondary" style={{marginTop: '1rem', width: '100%', opacity: 0.5}}>
            View Reports
          </div>
        </div>
      </div>

      <div className="card" style={{marginTop: '2rem'}}>
        <h3>🚀 Quick Actions</h3>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginTop: '1rem'}}>
          <Link to="/issues" className="btn">
            📋 Review Issues
          </Link>
          <Link to="/register" className="btn btn-secondary">
            👨‍⚕️ Add Doctor
          </Link>
          <button className="btn btn-secondary" onClick={() => window.location.reload()}>
            🔄 Refresh Data
          </button>
        </div>
      </div>
    </div>
  );
}
