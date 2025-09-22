import React, {useEffect, useState} from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

export default function Issues(){
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
  const navigate = useNavigate();

  useEffect(()=>{
    const token = localStorage.getItem('jwt');
    if(!token){ navigate('/login'); return; }
    
    const fetchIssues = async () => {
      try {
        const res = await axios.get(`${apiBase}/doctors/issues/all`, { headers: { Authorization: `Bearer ${token}` } });
        setIssues(res.data);
      } catch(err) {
        console.error('Error fetching issues:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchIssues();
  }, [navigate, apiBase]);

  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  const getPriorityColor = (issue) => {
    const hoursAgo = Math.floor((new Date() - new Date(issue.created_at)) / (1000 * 60 * 60));
    if (hoursAgo > 24) return 'status-error';
    if (hoursAgo > 6) return 'status-warning';
    return 'status-success';
  };

  const filteredIssues = issues.filter(issue => {
    if (filter === 'all') return true;
    if (filter === 'urgent') {
      const hoursAgo = Math.floor((new Date() - new Date(issue.created_at)) / (1000 * 60 * 60));
      return hoursAgo > 24;
    }
    if (filter === 'recent') {
      const hoursAgo = Math.floor((new Date() - new Date(issue.created_at)) / (1000 * 60 * 60));
      return hoursAgo <= 6;
    }
    return true;
  });

  if(loading) {
    return (
      <div className="animate-fadeIn">
        <div className="header-row">
          <h2>Patient Issues</h2>
        </div>
        <div style={{marginTop: '1rem'}}>
          {[1,2,3].map(i => (
            <div key={i} className="card" style={{marginBottom: '1rem'}}>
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
          <h2>📋 Patient Issues</h2>
          <p className="small">{issues.length} total issues • {filteredIssues.length} showing</p>
        </div>
        <div style={{display: 'flex', gap: '0.5rem'}}>
          <select 
            className="input" 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{width: 'auto', minWidth: '120px'}}
          >
            <option value="all">All Issues</option>
            <option value="urgent">Urgent (24h+)</option>
            <option value="recent">Recent (6h)</option>
          </select>
        </div>
      </div>
      
      <div style={{marginTop: '1rem'}}>
        {filteredIssues.length === 0 ? (
          <div className="card" style={{textAlign: 'center', padding: '3rem'}}>
            <div style={{fontSize: '4rem', marginBottom: '1rem'}}>📋</div>
            <h3>No issues found</h3>
            <p className="small">All caught up! No patient issues at the moment.</p>
          </div>
        ) : (
          filteredIssues.map(issue=> (
            <div key={issue._id} className="card" style={{marginBottom: '1rem'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                <div style={{flex: 1}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem'}}>
                    <h4 style={{margin: 0}}>👤 {issue.patient_name}</h4>
                    <div className={`status ${getPriorityColor(issue)}`}>
                      {getTimeAgo(issue.created_at)}
                    </div>
                  </div>
                  <div className="small" style={{marginBottom: '0.5rem'}}>
                    <strong>Issue:</strong> {issue.title || issue.category || 'General consultation'}
                  </div>
                  {issue.description && (
                    <div className="small" style={{color: 'var(--muted)', marginBottom: '0.5rem'}}>
                      {issue.description.length > 100 ? 
                        `${issue.description.substring(0, 100)}...` : 
                        issue.description
                      }
                    </div>
                  )}
                  <div className="small" style={{color: 'var(--muted)'}}>
                    📅 {new Date(issue.created_at || Date.now()).toLocaleString()}
                  </div>
                </div>
                <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem', marginLeft: '1rem'}}>
                  <Link to={`/patient/${issue.user_id}`} className="btn btn-secondary">
                    👤 View Patient
                  </Link>
                  <Link to={`/patient/${issue.user_id}`} className="btn">
                    📞 View & Call
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
