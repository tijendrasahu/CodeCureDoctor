import React, {useEffect, useState} from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';

export default function PatientDetail(){
  const { id } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [uploading, setUploading] = useState(false);
  const [calling, setCalling] = useState(false);
  const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

  useEffect(()=>{
    const token = localStorage.getItem('jwt');
    if(!token) { navigate('/login'); return; }
    
    const fetchPatient = async () => {
      try {
        const res = await axios.get(`${apiBase}/doctors/patient/${id}`, { headers: { Authorization: `Bearer ${token}` } });
        setFile(res.data);
      } catch(err) {
        setMsg('Could not load patient file');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id, navigate, apiBase]);

  const uploadReport = async (e) => {
    e.preventDefault();
    setUploading(true);
    setMsg('');
    const token = localStorage.getItem('jwt');
    const fileEl = document.getElementById('reportfile');
    if(!fileEl.files.length) { 
      setMsg('Please select a file'); 
      setUploading(false);
      return; 
    }
    
    const fd = new FormData();
    fd.append('file', fileEl.files[0]);
    
    try{
      const res = await axios.post(`${apiBase}/doctors/patient/${id}/upload-report`, fd, { 
        headers: { Authorization: `Bearer ${token}`, 'Content-Type':'multipart/form-data' } 
      });
      setMsg(res.data.message);
      fileEl.value = ''; // Clear file input
    }catch(err){
      setMsg(err?.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const startCall = async () => {
    setCalling(true);
    setMsg('');
    const token = localStorage.getItem('jwt');
    try{
      const res = await axios.post(`${apiBase}/video/create-room`, { patient_id: id }, { headers: { Authorization: `Bearer ${token}` } });
      const roomId = res.data.room_id;
      const doctorToken = res.data.token;
      if(roomId){
        if(doctorToken){
          try{ sessionStorage.setItem(`hms_token_${roomId}`, doctorToken); }catch(_){}
        }
        navigate(`/video/${roomId}`);
        return;
      }
      setMsg('Could not create room');
    }catch(err){
      console.error(err);
      setMsg(err?.response?.data?.error || 'Failed to start call');
    } finally {
      setCalling(false);
    }
  };

  if(loading) {
    return (
      <div className="animate-fadeIn">
        <div className="header-row">
          <h2>Patient Details</h2>
        </div>
        <div className="card">
          <div className="loading" style={{margin: '2rem auto'}}></div>
        </div>
      </div>
    );
  }

  if(!file) {
    return (
      <div className="animate-fadeIn">
        <div className="header-row">
          <h2>Patient Details</h2>
        </div>
        <div className="card" style={{textAlign: 'center', padding: '3rem'}}>
          <div style={{fontSize: '4rem', marginBottom: '1rem'}}>👤</div>
          <h3>Patient not found</h3>
          <p className="small">This patient record could not be loaded.</p>
          <Link to="/issues" className="btn" style={{marginTop: '1rem'}}>
            Back to Issues
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fadeIn">
      <div className="header-row">
        <div>
          <h2>👤 Patient Details</h2>
          <p className="small">Patient ID: {id}</p>
        </div>
        <Link to="/issues" className="btn btn-secondary">
          ← Back to Issues
        </Link>
      </div>

      {msg && (
        <div className={`card ${msg.includes('success') ? 'status-success' : 'status-error'}`} style={{marginBottom: '1rem'}}>
          {msg}
        </div>
      )}

      <div className="grid">
        <div className="card">
          <div className="card-header">
            <h3>👤 Patient Profile</h3>
            <div className="status status-success">Active</div>
          </div>
          {file.profile ? (
            <div style={{display: 'grid', gap: '1rem'}}>
              <div>
                <strong>Name:</strong> {file.profile.first_name} {file.profile.last_name}
              </div>
              <div>
                <strong>Email:</strong> {file.profile.email || 'Not provided'}
              </div>
              <div>
                <strong>Phone:</strong> {file.profile.phone || 'Not provided'}
              </div>
              <div>
                <strong>Age:</strong> {file.profile.age || 'Not provided'}
              </div>
              <div>
                <strong>Gender:</strong> {file.profile.gender || 'Not provided'}
              </div>
              <div>
                <strong>Medical History:</strong> {file.profile.medical_history || 'No history recorded'}
              </div>
            </div>
          ) : (
            <div className="small" style={{color: 'var(--muted)'}}>No profile data available</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h3>📋 Recent Issues</h3>
            <div className="status status-warning">{file.issues?.length || 0} issues</div>
          </div>
          {file.issues && file.issues.length > 0 ? (
            <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
              {file.issues.slice(0, 3).map((issue, index) => (
                <div key={index} style={{padding: '0.5rem', background: 'var(--bg)', borderRadius: '0.5rem', fontSize: '0.875rem'}}>
                  <strong>{issue.title || issue.category || 'General'}</strong>
                  <div className="small" style={{color: 'var(--muted)'}}>
                    {new Date(issue.created_at || Date.now()).toLocaleDateString()}
                  </div>
                </div>
              ))}
              {file.issues.length > 3 && (
                <div className="small" style={{color: 'var(--muted)', textAlign: 'center'}}>
                  +{file.issues.length - 3} more issues
                </div>
              )}
            </div>
          ) : (
            <div className="small" style={{color: 'var(--muted)'}}>No issues recorded</div>
          )}
        </div>
      </div>

      <div className="card" style={{marginTop: '1.5rem'}}>
        <h3>📄 Upload Medical Report</h3>
        <p className="small" style={{marginBottom: '1rem'}}>Upload test results, scans, or other medical documents for this patient.</p>
        <form onSubmit={uploadReport} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          <input 
            id="reportfile" 
            type="file" 
            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
            className="input"
            required
          />
          <button 
            className="btn" 
            type="submit" 
            disabled={uploading}
            style={{width: 'fit-content'}}
          >
            {uploading ? '⏳ Uploading...' : '📤 Upload Report'}
          </button>
        </form>
      </div>

      <div className="card" style={{marginTop: '1.5rem'}}>
        <div className="card-header">
          <h3>📞 Video Consultation</h3>
          <div className="status status-success">Ready</div>
        </div>
        <p className="small" style={{marginBottom: '1rem'}}>
          Start a secure video call with this patient for real-time consultation.
        </p>
        <button 
          className="btn" 
          onClick={startCall}
          disabled={calling}
          style={{width: 'fit-content'}}
        >
          {calling ? '⏳ Connecting...' : '📞 Start Video Call'}
        </button>
      </div>

      {file.reports && file.reports.length > 0 && (
        <div className="card" style={{marginTop: '1.5rem'}}>
          <h3>📄 Medical Reports ({file.reports.length})</h3>
          <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '1rem'}}>
            {file.reports.map((report, index) => (
              <div key={index} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'var(--bg)', borderRadius: '0.5rem'}}>
                <div>
                  <strong>{report.original_name || report.filename}</strong>
                  <div className="small" style={{color: 'var(--muted)'}}>
                    Uploaded {new Date(report.uploaded_at).toLocaleDateString()}
                  </div>
                </div>
                <a 
                  href={`${apiBase}/uploads/${report.filename}`} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-secondary"
                  style={{padding: '0.5rem 1rem'}}
                >
                  📥 Download
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}