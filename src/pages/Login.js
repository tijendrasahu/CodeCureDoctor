import React, {useState} from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const [doctorId,setDoctorId] = useState('');
  const [password,setPassword] = useState('');
  const [err,setErr] = useState('');
  const navigate = useNavigate();

  const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    try{
      const res = await axios.post(`${apiBase}/doctors/login`, { doctor_id: doctorId, password });
      const token = res.data.access_token;
      localStorage.setItem('jwt', token);
      localStorage.setItem('doctor_id', doctorId);
      navigate('/dashboard');
    }catch(err){
      setErr(err?.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="card" style={{maxWidth:420, margin:'40px auto'}}>
      <h2>Doctor login</h2>
      <p className="small">Sign in with your Doctor ID</p>
      <form onSubmit={submit} style={{marginTop:12}}>
        <div style={{marginBottom:8}}>
          <input className="input" value={doctorId} onChange={e=>setDoctorId(e.target.value)} placeholder="Doctor ID (e.g. D-ABCDE)" />
        </div>
        <div style={{marginBottom:8}}>
          <input className="input" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" />
        </div>
        {err && <div style={{color:'#ff6b6b', marginBottom:8}}>{err}</div>}
        <div style={{display:'flex', gap:8}}>
          <button className="btn" type="submit">Login</button>
          <button type="button" className="btn" style={{background:'#334155'}} onClick={()=>window.location.href='/register'}>Register</button>
        </div>
      </form>
    </div>
  );
}
