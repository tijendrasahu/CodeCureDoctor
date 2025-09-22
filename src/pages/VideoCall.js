// src/pages/VideoCall.js (web) - Simplified & Debugged Implementation
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { HMSRoomProvider, useHMSActions, useHMSStore, selectPeers, selectIsLocalAudioEnabled, selectIsLocalVideoEnabled, selectIsLocalScreenShared, selectLocalPeer, selectIsConnectedToRoom, selectRoomState, selectHMSMessages } from '@100mslive/react-sdk';
import axios from 'axios';

const apiBase = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5000';

function VideoCallInner({ roomId, token }){
  const hmsActions = useHMSActions();
  const peers = useHMSStore(selectPeers);
  const localPeer = useHMSStore(selectLocalPeer);
  const isConnected = useHMSStore(selectIsConnectedToRoom);
  const roomState = useHMSStore(selectRoomState);
  const isAudioEnabled = useHMSStore(selectIsLocalAudioEnabled);
  const isVideoEnabled = useHMSStore(selectIsLocalVideoEnabled);
  const isScreenShared = useHMSStore(selectIsLocalScreenShared);
  const messages = useHMSStore(selectHMSMessages);
  
  const navigate = useNavigate();
  const [isConnecting, setIsConnecting] = useState(true);
  const [callDuration, setCallDuration] = useState(0);
  const [error, setError] = useState(null);
  const [connectionState, setConnectionState] = useState('connecting');
  const [debugInfo, setDebugInfo] = useState({});
  
  // Video refs
  const localVideoRef = useRef(null);
  const remoteVideoRefs = useRef({});
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  
  // Call duration timer
  useEffect(() => {
    let interval;
    if (isConnected && !isConnecting) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected, isConnecting]);

  // Connection management
  useEffect(() => {
    let isMounted = true;
    
    const joinRoom = async () => {
      try {
        setIsConnecting(true);
        setError(null);
        setConnectionState('connecting');
        
        console.log('=== 100ms SDK Debug Info ===');
        console.log('hmsActions available:', !!hmsActions);
        console.log('hmsActions methods:', Object.getOwnPropertyNames(hmsActions));
        console.log('Token present:', !!token);
        console.log('Token length:', token ? token.length : 0);
        console.log('Room ID:', roomId);
        
        // Test if we can access media devices
        try {
          const devices = await navigator.mediaDevices.enumerateDevices();
          console.log('Available media devices:', devices.length);
        } catch (mediaErr) {
          console.warn('Could not enumerate media devices:', mediaErr);
        }
        
        console.log('Attempting to join room...');
        
        await hmsActions.join({
          userName: 'Doctor',
          authToken: token,
          settings: {
            isAudioMuted: false,
            isVideoMuted: false,
          }
        });
        
        if (isMounted) {
          setIsConnecting(false);
          setConnectionState('connected');
          console.log('✅ Successfully joined room');
        }
      } catch (err) {
        console.error('❌ Failed to join room:', err);
        console.error('Error details:', {
          name: err.name,
          message: err.message,
          stack: err.stack
        });
        if (isMounted) {
          setError(`Failed to join room: ${err.message}`);
          setConnectionState('error');
          setIsConnecting(false);
        }
      }
    };

    joinRoom();

    return () => {
      isMounted = false;
      try {
        hmsActions.leave();
      } catch (err) {
        console.error('Error leaving room:', err);
      }
    };
  }, [hmsActions, token, roomId]);

  // Debug info update
  useEffect(() => {
    setDebugInfo({
      isConnected,
      localPeer: localPeer ? {
        id: localPeer.id,
        name: localPeer.name,
        hasVideoTrack: !!localPeer.videoTrack,
        hasAudioTrack: !!localPeer.audioTrack,
        videoTrackId: localPeer.videoTrack?.id,
        audioTrackId: localPeer.audioTrack?.id
      } : null,
      peers: peers.map(p => ({
        id: p.id,
        name: p.name,
        hasVideoTrack: !!p.videoTrack,
        hasAudioTrack: !!p.audioTrack,
        videoTrackId: p.videoTrack?.id,
        audioTrackId: p.audioTrack?.id
      })),
      isVideoEnabled,
      isAudioEnabled,
      roomState: roomState?.name,
      messagesCount: messages.length
    });
  }, [isConnected, localPeer, peers, isVideoEnabled, isAudioEnabled, roomState, messages]);

  // Simple video handling - direct MediaStream approach
  useEffect(() => {
    if (!isConnected || !localPeer) return;

    console.log('Setting up video streams...');
    
    // Handle local video
    if (localPeer.videoTrack && localVideoRef.current) {
      console.log('Setting up local video track:', localPeer.videoTrack);
      try {
        // Try to get MediaStream from track
        let mediaStream = null;
        if (localPeer.videoTrack.getMediaStream) {
          mediaStream = localPeer.videoTrack.getMediaStream();
        } else if (localPeer.videoTrack.mediaStream) {
          mediaStream = localPeer.videoTrack.mediaStream;
        } else if (localPeer.videoTrack.track) {
          mediaStream = new MediaStream([localPeer.videoTrack.track]);
        }
        
        if (mediaStream) {
          localVideoRef.current.srcObject = mediaStream;
          setLocalStream(mediaStream);
          console.log('Local video stream set successfully');
        } else {
          console.warn('Could not extract MediaStream from local video track');
        }
      } catch (err) {
        console.error('Error setting local video:', err);
      }
    }

    // Handle remote videos
    peers.forEach(peer => {
      if (peer.id === localPeer.id || !peer.videoTrack) return;
      
      const videoElement = document.getElementById(`video-${peer.id}`);
      if (videoElement) {
        console.log('Setting up remote video for peer:', peer.name);
        try {
          let mediaStream = null;
          if (peer.videoTrack.getMediaStream) {
            mediaStream = peer.videoTrack.getMediaStream();
          } else if (peer.videoTrack.mediaStream) {
            mediaStream = peer.videoTrack.mediaStream;
          } else if (peer.videoTrack.track) {
            mediaStream = new MediaStream([peer.videoTrack.track]);
          }
          
          if (mediaStream) {
            videoElement.srcObject = mediaStream;
            setRemoteStreams(prev => ({ ...prev, [peer.id]: mediaStream }));
            console.log('Remote video stream set for:', peer.name);
          } else {
            console.warn('Could not extract MediaStream from remote video track for:', peer.name);
          }
        } catch (err) {
          console.error('Error setting remote video for', peer.name, ':', err);
        }
      }
    });
  }, [isConnected, localPeer, peers]);

  // Control functions with better error handling
  const toggleAudio = useCallback(() => {
    console.log('Toggling audio, current state:', isAudioEnabled);
    try {
      if (typeof hmsActions.setLocalAudioEnabled === 'function') {
        hmsActions.setLocalAudioEnabled(!isAudioEnabled);
        console.log('Audio toggled via SDK method');
      } else {
        console.warn('setLocalAudioEnabled not available, trying alternative methods');
        // Fallback: try to mute/unmute the local stream directly
        if (localStream) {
          const audioTracks = localStream.getAudioTracks();
          audioTracks.forEach(track => {
            track.enabled = isAudioEnabled; // Toggle the opposite
          });
          console.log('Audio toggled via direct stream manipulation');
        }
      }
    } catch (err) {
      console.error('Error toggling audio:', err);
      setError(`Failed to toggle audio: ${err.message}`);
    }
  }, [hmsActions, isAudioEnabled, localStream]);

  const toggleVideo = useCallback(() => {
    console.log('Toggling video, current state:', isVideoEnabled);
    try {
      if (typeof hmsActions.setLocalVideoEnabled === 'function') {
        hmsActions.setLocalVideoEnabled(!isVideoEnabled);
        console.log('Video toggled via SDK method');
      } else {
        console.warn('setLocalVideoEnabled not available, trying alternative methods');
        // Fallback: try to enable/disable the local stream directly
        if (localStream) {
          const videoTracks = localStream.getVideoTracks();
          videoTracks.forEach(track => {
            track.enabled = isVideoEnabled; // Toggle the opposite
          });
          console.log('Video toggled via direct stream manipulation');
        }
      }
    } catch (err) {
      console.error('Error toggling video:', err);
      setError(`Failed to toggle video: ${err.message}`);
    }
  }, [hmsActions, isVideoEnabled, localStream]);

  const toggleScreenShare = useCallback(() => {
    try {
      if (typeof hmsActions.setScreenShareEnabled === 'function') {
        hmsActions.setScreenShareEnabled(!isScreenShared);
      } else if (typeof hmsActions.toggleScreenShare === 'function') {
        hmsActions.toggleScreenShare();
      } else {
        console.warn('Screen sharing not supported');
        setError('Screen sharing not available');
      }
    } catch (err) {
      console.error('Error toggling screen share:', err);
      setError('Failed to toggle screen share');
    }
  }, [hmsActions, isScreenShared]);

  const leaveCall = useCallback(() => {
    try {
      hmsActions.leave();
      navigate('/issues');
    } catch (err) {
      console.error('Error leaving call:', err);
      navigate('/issues');
    }
  }, [hmsActions, navigate]);

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Error state
  if (error && connectionState === 'error') {
    return (
      <div className="video-call-container">
        <div className="video-call-error">
          <div className="error-icon">⚠️</div>
          <h3>Connection Error</h3>
          <p>{error}</p>
          <div className="error-actions">
            <button className="btn" onClick={() => window.location.reload()}>
              Retry
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/issues')}>
              Back to Issues
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isConnecting || connectionState === 'connecting') {
    return (
      <div className="video-call-container">
        <div className="video-call-loading">
          <div className="loading-spinner"></div>
          <h3>Connecting to call...</h3>
          <p>Please wait while we establish your connection</p>
          <div className="small" style={{marginTop: '1rem'}}>
            State: {connectionState} | Connected: {isConnected ? 'Yes' : 'No'}
          </div>
        </div>
      </div>
    );
  }

  // Main video interface
  return (
    <div className="video-call-container">
      <div className="video-call-header">
        <div className="call-info">
          <h2>📞 Telemedicine Call</h2>
          <div className="call-duration">{formatDuration(callDuration)}</div>
        </div>
        <div className="room-id">Room: {roomId}</div>
      </div>

      {error && (
        <div className="video-call-error" style={{margin: '1rem', padding: '1rem'}}>
          <div className="small">{error}</div>
          <button className="btn btn-secondary" onClick={() => setError(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div className="video-grid">
        {/* Local video */}
        {localPeer && (
          <div className={`video-tile ${peers.length === 1 ? 'main-video' : 'secondary-video'}`}>
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="video-element"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div className="video-overlay">
              <div className="user-name">You (Doctor)</div>
              {!isVideoEnabled && (
                <div className="video-off-indicator">📹</div>
              )}
            </div>
          </div>
        )}

        {/* Remote videos */}
        {peers.filter(peer => peer.id !== localPeer?.id).map((peer, index) => (
          <div key={peer.id} className={`video-tile ${peers.length === 2 ? 'main-video' : 'secondary-video'}`}>
            <video
              id={`video-${peer.id}`}
              autoPlay
              playsInline
              className="video-element"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div className="video-overlay">
              <div className="user-name">{peer.name}</div>
              {!peer.videoTrack && (
                <div className="video-off-indicator">📹</div>
              )}
            </div>
          </div>
        ))}
        
        {/* Waiting state */}
        {peers.length === 1 && (
          <div className="video-tile secondary-video waiting">
            <div className="video-placeholder">
              <div className="waiting-icon">⏳</div>
              <div className="waiting-text">Waiting for patient to join...</div>
            </div>
          </div>
        )}
      </div>

      <div className="video-controls">
        <button 
          className={`control-btn ${!isAudioEnabled ? 'muted' : ''}`}
          onClick={toggleAudio}
          title={isAudioEnabled ? 'Mute' : 'Unmute'}
        >
          {isAudioEnabled ? '🎤' : '🔇'}
        </button>
        
        <button 
          className={`control-btn ${!isVideoEnabled ? 'disabled' : ''}`}
          onClick={toggleVideo}
          title={isVideoEnabled ? 'Turn off camera' : 'Turn on camera'}
        >
          {isVideoEnabled ? '📹' : '📷'}
        </button>
        
        <button 
          className={`control-btn ${isScreenShared ? 'active' : ''}`}
          onClick={toggleScreenShare}
          title="Share screen"
        >
          🖥️
        </button>
        
        <button 
          className="control-btn danger"
          onClick={leaveCall}
          title="Leave call"
        >
          📞
        </button>
      </div>

      <div className="participants-list">
        <h4>Participants ({peers.length})</h4>
        {peers.map(peer => (
          <div key={peer.id} className="participant">
            <div className="participant-avatar">
              {peer.name.charAt(0).toUpperCase()}
            </div>
            <div className="participant-name">{peer.name}</div>
            <div className="participant-status">
              {peer.audioTrack ? '🎤' : '🔇'} {peer.videoTrack ? '📹' : '📷'}
            </div>
          </div>
        ))}
      </div>

      {/* Enhanced Debug info */}
      <div className="debug-info" style={{position: 'absolute', bottom: '10px', left: '10px', background: 'rgba(0,0,0,0.8)', color: 'white', padding: '1rem', fontSize: '0.75rem', borderRadius: '0.5rem', maxWidth: '300px', fontFamily: 'monospace'}}>
        <div><strong>Connection:</strong> {isConnected ? '✅' : '❌'}</div>
        <div><strong>Peers:</strong> {peers.length}</div>
        <div><strong>Audio:</strong> {isAudioEnabled ? '🎤 On' : '🔇 Off'}</div>
        <div><strong>Video:</strong> {isVideoEnabled ? '📹 On' : '📷 Off'}</div>
        <div><strong>Local Stream:</strong> {localStream ? '✅' : '❌'}</div>
        <div><strong>Room State:</strong> {debugInfo.roomState || 'Unknown'}</div>
        {debugInfo.localPeer && (
          <div><strong>Local Video Track:</strong> {debugInfo.localPeer.hasVideoTrack ? '✅' : '❌'}</div>
        )}
        {debugInfo.peers && debugInfo.peers.length > 0 && (
          <div><strong>Remote Peers:</strong> {debugInfo.peers.filter(p => p.id !== debugInfo.localPeer?.id).length}</div>
        )}
        <div><strong>Messages:</strong> {debugInfo.messagesCount || 0}</div>
        <div style={{marginTop: '0.5rem', display: 'flex', gap: '0.25rem', flexWrap: 'wrap'}}>
          <button 
            onClick={() => console.log('Full Debug Info:', debugInfo)}
            style={{padding: '0.25rem 0.5rem', fontSize: '0.7rem', background: 'var(--accent)', border: 'none', borderRadius: '0.25rem', color: 'white', cursor: 'pointer'}}
          >
            Log Debug
          </button>
          <button 
            onClick={async () => {
              try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
                console.log('Camera access successful:', stream);
                if (localVideoRef.current) {
                  localVideoRef.current.srcObject = stream;
                  setLocalStream(stream);
                }
              } catch (err) {
                console.error('Camera access failed:', err);
                setError(`Camera access failed: ${err.message}`);
              }
            }}
            style={{padding: '0.25rem 0.5rem', fontSize: '0.7rem', background: 'var(--success)', border: 'none', borderRadius: '0.25rem', color: 'white', cursor: 'pointer'}}
          >
            Test Camera
          </button>
        </div>
      </div>
    </div>
  );
}

export default function VideoCall(){
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [effectiveRoomId, setEffectiveRoomId] = useState(roomId || process.env.REACT_APP_HMS_ROOM_ID || '');

  useEffect(()=>{
    const fetchToken = async ()=>{
      setLoading(true); 
      setError('');
      try{
        if(!effectiveRoomId){
          setError('Missing room_id. Provide REACT_APP_HMS_ROOM_ID in .env or pass in URL.');
          setLoading(false);
          return;
        }
        
        // Try sessionStorage first
        const cached = sessionStorage.getItem(`hms_token_${effectiveRoomId}`);
        if(cached){
          setToken(cached);
          setLoading(false);
          return;
        }
        
        // Fallback to API
        const jwt = localStorage.getItem('jwt');
        if (!jwt) {
          setError('No authentication token found');
          setLoading(false);
          return;
        }
        
        const res = await axios.post(`${apiBase}/video/doctor/auth-token`, { 
          room_id: effectiveRoomId 
        }, { 
          headers: { Authorization: `Bearer ${jwt}` } 
        });
        
        if (res.data.token) {
          setToken(res.data.token);
          // Cache the token
          try {
            sessionStorage.setItem(`hms_token_${effectiveRoomId}`, res.data.token);
          } catch (e) {
            console.warn('Could not cache token:', e);
          }
        } else {
          setError('No token received from server');
        }
      }catch(err){
        console.error('Token fetch error:', err);
        setError(err?.response?.data?.error || 'Failed to get video token');
      }finally{
        setLoading(false);
      }
    };
    
    fetchToken();
  }, [effectiveRoomId, apiBase]);

  if(loading){
    return (
      <div className="video-call-container">
        <div className="video-call-loading">
          <div className="loading-spinner"></div>
          <h3>Preparing call...</h3>
          <p>Setting up your video conference</p>
        </div>
      </div>
    );
  }

  if(error){
    return (
      <div className="video-call-container">
        <div className="video-call-error">
          <div className="error-icon">⚠️</div>
          <h3>Connection Error</h3>
          <p>{error}</p>
          <div className="error-actions">
            <input 
              className="input" 
              placeholder="Enter 100ms room_id" 
              value={effectiveRoomId}
              onChange={(e)=>setEffectiveRoomId(e.target.value)} 
            />
            <button className="btn" onClick={()=>setEffectiveRoomId(effectiveRoomId.trim())}>
              Retry
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/issues')}>
              Back to Issues
            </button>
          </div>
        </div>
      </div>
    );
  }

  if(!token){
    return (
      <div className="video-call-container">
        <div className="video-call-error">
          <div className="error-icon">🔑</div>
          <h3>No Access Token</h3>
          <p>Unable to authenticate with video service</p>
          <div className="error-actions">
            <input 
              className="input" 
              placeholder="Enter 100ms room_id" 
              value={effectiveRoomId}
              onChange={(e)=>setEffectiveRoomId(e.target.value)} 
            />
            <button className="btn" onClick={()=>setEffectiveRoomId(effectiveRoomId.trim())}>
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <HMSRoomProvider>
      <VideoCallInner roomId={roomId} token={token} />
    </HMSRoomProvider>
  );
}