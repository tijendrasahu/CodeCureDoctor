import React, {useState} from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Register(){
  const [form,setForm] = useState({first_name:'', last_name:'', password:'', confirm_password:'', specialization:'', branch:''});
  const [msg,setMsg] = useState('');
  const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setMsg('');
    try{
      const res = await axios.post(`${apiBase}/doctors/register`, form);
      setMsg(res.data.message + ' Your Doctor ID: ' + res.data.doctor_id);
      setTimeout(()=>navigate('/login'), 2000);
    }catch(err){
      setMsg(err?.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="card" style={{maxWidth:520, margin:'30px auto'}}>
      <h2>Doctor Registration</h2>
      <p className="small">Register — admin will approve manually</p>
      <form onSubmit={submit} style={{marginTop:12}}>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8}}>
          <input className="input" placeholder="First name" value={form.first_name} onChange={e=>setForm({...form, first_name: e.target.value})} />
          <input className="input" placeholder="Last name" value={form.last_name} onChange={e=>setForm({...form, last_name: e.target.value})} />
        </div>
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:8}}>
          <input className="input" placeholder="Specialization" value={form.specialization} onChange={e=>setForm({...form, specialization: e.target.value})} />
          <input className="input" placeholder="Branch" value={form.branch} onChange={e=>setForm({...form, branch: e.target.value})} />
        </div>
        <div style={{marginTop:8}}>
          <input className="input" type="password" placeholder="Password" value={form.password} onChange={e=>setForm({...form, password: e.target.value})} />
        </div>
        <div style={{marginTop:8}}>
          <input className="input" type="password" placeholder="Confirm Password" value={form.confirm_password} onChange={e=>setForm({...form, confirm_password: e.target.value})} />
        </div>
        <div style={{display:'flex', gap:8, marginTop:12}}>
          <button className="btn" type="submit">Register</button>
          <button type="button" className="btn" style={{background:'#334155'}} onClick={()=>window.location.href='/login'}>Back</button>
        </div>
        {msg && <p className="small" style={{marginTop:8}}>{msg}</p>}
      </form>
    </div>
  );
}
