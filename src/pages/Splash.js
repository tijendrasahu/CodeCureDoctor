import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Splash(){ 
  const navigate = useNavigate();

  useEffect(()=>{
    const t = setTimeout(()=>{
      const hasJwt = !!localStorage.getItem('jwt');
      navigate(hasJwt ? '/dashboard' : '/login');
    }, 1200);
    return ()=> clearTimeout(t);
  }, [navigate]);

  return (
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'60vh'}}>
      <div style={{textAlign:'center'}}>
        <div style={{fontSize:48,color:'var(--accent)'}}>🩺</div>
        <h1 style={{margin:8}}>Doctors App</h1>
        <p className="small">Professional telemedicine — video calls & prescriptions</p>
      </div>
    </div>
  );
}
