// src/pages/VideoTest.js - Simple video test page
import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function VideoTest() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState('');
  const [devices, setDevices] = useState([]);
  const [selectedDevice, setSelectedDevice] = useState('');

  useEffect(() => {
    // Get available devices
    navigator.mediaDevices.enumerateDevices()
      .then(deviceList => {
        const videoDevices = deviceList.filter(device => device.kind === 'videoinput');
        setDevices(videoDevices);
        if (videoDevices.length > 0) {
          setSelectedDevice(videoDevices[0].deviceId);
        }
      })
      .catch(err => {
        console.error('Error getting devices:', err);
        setError(`Error getting devices: ${err.message}`);
      });
  }, []);

  const startVideo = async () => {
    try {
      setError('');
      
      const constraints = {
        video: selectedDevice ? { deviceId: { exact: selectedDevice } } : true,
        audio: true
      };
      
      console.log('Requesting media with constraints:', constraints);
      
      const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
      console.log('Got media stream:', mediaStream);
      console.log('Video tracks:', mediaStream.getVideoTracks());
      console.log('Audio tracks:', mediaStream.getAudioTracks());
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
        console.log('Video element srcObject set');
      }
    } catch (err) {
      console.error('Error accessing camera:', err);
      setError(`Camera access failed: ${err.message}`);
    }
  };

  const stopVideo = () => {
    if (stream) {
      stream.getTracks().forEach(track => {
        track.stop();
        console.log('Stopped track:', track.kind);
      });
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const toggleMute = () => {
    if (stream) {
      const audioTracks = stream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
        console.log('Audio track enabled:', track.enabled);
      });
    }
  };

  const toggleVideo = () => {
    if (stream) {
      const videoTracks = stream.getVideoTracks();
      videoTracks.forEach(track => {
        track.enabled = !track.enabled;
        console.log('Video track enabled:', track.enabled);
      });
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <button onClick={() => navigate('/issues')} style={{ marginRight: '1rem' }}>
          ← Back to Issues
        </button>
        <h1>🎥 Video Test Page</h1>
        <p>This page tests basic camera and microphone access without 100ms SDK.</p>
      </div>

      {error && (
        <div style={{ 
          background: '#fee', 
          border: '1px solid #fcc', 
          padding: '1rem', 
          borderRadius: '0.5rem', 
          marginBottom: '1rem',
          color: '#c33'
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <div style={{ marginBottom: '2rem' }}>
        <h3>Camera Selection</h3>
        <select 
          value={selectedDevice} 
          onChange={(e) => setSelectedDevice(e.target.value)}
          style={{ padding: '0.5rem', marginRight: '1rem' }}
        >
          {devices.map(device => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label || `Camera ${device.deviceId.slice(0, 8)}`}
            </option>
          ))}
        </select>
      </div>

      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={startVideo} 
          disabled={!!stream}
          style={{ 
            padding: '0.75rem 1.5rem', 
            marginRight: '1rem',
            background: stream ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: stream ? 'not-allowed' : 'pointer'
          }}
        >
          {stream ? 'Video Active' : 'Start Video'}
        </button>
        
        <button 
          onClick={stopVideo} 
          disabled={!stream}
          style={{ 
            padding: '0.75rem 1.5rem', 
            marginRight: '1rem',
            background: !stream ? '#ccc' : '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: !stream ? 'not-allowed' : 'pointer'
          }}
        >
          Stop Video
        </button>
        
        <button 
          onClick={toggleMute} 
          disabled={!stream}
          style={{ 
            padding: '0.75rem 1.5rem', 
            marginRight: '1rem',
            background: !stream ? '#ccc' : '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: !stream ? 'not-allowed' : 'pointer'
          }}
        >
          Toggle Audio
        </button>
        
        <button 
          onClick={toggleVideo} 
          disabled={!stream}
          style={{ 
            padding: '0.75rem 1.5rem',
            background: !stream ? '#ccc' : '#ffc107',
            color: 'white',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: !stream ? 'not-allowed' : 'pointer'
          }}
        >
          Toggle Video
        </button>
      </div>

      <div style={{ 
        background: '#f8f9fa', 
        border: '2px solid #dee2e6', 
        borderRadius: '1rem', 
        padding: '1rem',
        marginBottom: '2rem'
      }}>
        <h3>Video Preview</h3>
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          style={{
            width: '100%',
            maxWidth: '600px',
            height: 'auto',
            borderRadius: '0.5rem',
            background: '#000'
          }}
        />
        {!stream && (
          <div style={{ 
            textAlign: 'center', 
            padding: '2rem',
            color: '#666',
            background: '#000',
            borderRadius: '0.5rem'
          }}>
            No video stream
          </div>
        )}
      </div>

      {stream && (
        <div style={{ 
          background: '#e9ecef', 
          padding: '1rem', 
          borderRadius: '0.5rem',
          fontFamily: 'monospace',
          fontSize: '0.9rem'
        }}>
          <h4>Stream Info</h4>
          <div><strong>Video Tracks:</strong> {stream.getVideoTracks().length}</div>
          <div><strong>Audio Tracks:</strong> {stream.getAudioTracks().length}</div>
          <div><strong>Stream ID:</strong> {stream.id}</div>
          <div><strong>Active:</strong> {stream.active ? 'Yes' : 'No'}</div>
          {stream.getVideoTracks().map((track, i) => (
            <div key={i}>
              <strong>Video Track {i + 1}:</strong> {track.label} | 
              Enabled: {track.enabled ? 'Yes' : 'No'} | 
              Muted: {track.muted ? 'Yes' : 'No'}
            </div>
          ))}
          {stream.getAudioTracks().map((track, i) => (
            <div key={i}>
              <strong>Audio Track {i + 1}:</strong> {track.label} | 
              Enabled: {track.enabled ? 'Yes' : 'No'} | 
              Muted: {track.muted ? 'Yes' : 'No'}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
