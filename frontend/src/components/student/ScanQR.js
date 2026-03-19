import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { studentAPI } from '../../utils/api';

/**
 * ScanQR component
 * Allows students to scan QR codes with camera or upload QR code images as fallback.
 * Displays scan results and helpful instructions/errors.
 */
const ScanQR = () => {
  const [scanResult, setScanResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [fileName, setFileName] = useState('');
  const [cameraInitialized, setCameraInitialized] = useState(false);
  const [showCamera, setShowCamera] = useState(true);
  const scannerRef = useRef(null);

  useEffect(() => {
    initializeScanner();
    return () => {
      stopScanner();
    };
  }, []);

  const stopScanner = () => {
    if (scannerRef.current) {
      scannerRef.current.clear().catch(console.log);
      scannerRef.current = null;
    }
  };

  const initializeScanner = async () => {
    setCameraError('');
    setCameraInitialized(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera access is not supported in your browser. Please use the file upload option.');
      setShowCamera(false);
      return;
    }
    try {
      await navigator.mediaDevices.getUserMedia({ video: true });
    } catch (permissionError) {
      setCameraError('Camera access was denied. Please allow camera permissions and try again.');
      setShowCamera(false);
      return;
    }

    try {
      const scanner = new Html5QrcodeScanner(
        'qr-reader',
        {
          qrbox: { width: 250, height: 250 },
          fps: 5,
          aspectRatio: 1.0
        },
        false
      );
      scannerRef.current = scanner;

      const onScanSuccess = async (decodedText, decodedResult) => {
        console.log('QR Code scanned:', decodedText);
        scanner.clear();
        try {
          JSON.parse(decodedText);
          console.log('Valid JSON QR Data');
        } catch {
          console.log('Raw QR Data:', decodedText);
        }
        await handleQRScan(decodedText);
      };

      const onScanFailure = (error) => {
        if (error && !error.includes('NotFoundException')) {
          console.log('Scan error:', error);
        }
      };

      await scanner.render(onScanSuccess, onScanFailure);
      setCameraInitialized(true);
    } catch (error) {
      console.error('Scanner init error:', error);
      handleCameraError(error);
    }
  };

  const handleCameraError = (error) => {
    let errorMessage = 'Failed to initialize camera. ';

    switch (error.name) {
      case 'NotAllowedError':
        errorMessage += 'Camera access was denied. Please check your browser permissions.';
        break;
      case 'NotFoundError':
        errorMessage += 'No camera found on your device.';
        break;
      case 'NotSupportedError':
        errorMessage += 'Camera is not supported in your browser.';
        break;
      case 'NotReadableError':
        errorMessage += 'Camera is already in use by another application.';
        break;
      default:
        errorMessage += 'Please check permissions and try again.';
    }

    setCameraError(errorMessage);
    setShowCamera(false);
  };

  const handleQRScan = async (qrData) => {
    setLoading(true);
    setMessage('');
    setScanResult(null);

    try {
      console.log('Sending QR data:', qrData);
      const response = await studentAPI.post('/scan-qr', { qrData });
      setScanResult(response.data);
      setMessage('success');
      setTimeout(() => {
        setMessage('');
        setScanResult(null);
      }, 5000);
    } catch (error) {
      let errorMsg = 'Failed to scan QR code';
      if (error.response?.data?.message) errorMsg = error.response.data.message;
      setMessage(errorMsg);
      setTimeout(() => {
        if (showCamera) initializeScanner();
      }, 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setMessage('❌ Please upload JPG, PNG, GIF, or WebP images only.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage('❌ File size too large. Please upload an image smaller than 5MB.');
      return;
    }

    setFileName(file.name);
    setLoading(true);
    setMessage('🔄 Processing your image...');

    const formData = new FormData();
    formData.append('qrImage', file);

    try {
      const response = await studentAPI.post('/scan-qr-file', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000
      });
      if (response.data.message.toLowerCase().includes('success')) {
        setScanResult(response.data);
        setMessage('success');
      } else {
        setMessage(response.data.message);
      }
      setTimeout(() => {
        setMessage('');
        setScanResult(null);
        setFileName('');
      }, 5000);
    } catch (error) {
      let errorMsg = '❌ Failed to process QR image';
      if (error.response?.data?.message) errorMsg = error.response.data.message;
      else if (error.code === 'ECONNABORTED') errorMsg = '❌ Processing timeout. Please try a smaller or clearer image.';
      else if (error.message.includes('Network Error')) errorMsg = '❌ Network error. Please check your connection and try again.';
      setMessage(errorMsg);
      setFileName('');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  const retryCamera = () => {
    setCameraError('');
    setShowCamera(true);
    initializeScanner();
  };

  const enableCameraManually = () => {
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((stream) => {
          stream.getTracks().forEach((track) => track.stop());
          retryCamera();
        })
        .catch(handleCameraError);
    } else {
      setCameraError('Camera access is not available in your browser.');
    }
  };

  return (
    <div>
      <h1 style={{ marginBottom: 20, color: '#333' }}>QR Code Scanner</h1>
      <p style={{ marginBottom: 30, color: '#666' }}>
        Point your camera at the QR code shown by your teacher to mark attendance.
      </p>

      {/* Camera error and controls */}
      {cameraError && (
        <div className="alert alert-error" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ fontSize: '1.2em' }}>📷</span>
            <div style={{ flex: 1 }}>
              <strong>Camera Issue</strong>
              <div style={{ marginTop: 5 }}>{cameraError}</div>
              <div style={{ marginTop: 10, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={retryCamera} className="btn btn-primary btn-sm">
                  Try Again
                </button>
                <button onClick={enableCameraManually} className="btn btn-outline btn-sm">
                  Enable Camera Permissions
                </button>
                <button onClick={() => setShowCamera(false)} className="btn btn-secondary btn-sm">
                  Use File Upload Instead
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* QR Camera Scanner */}
      <div className="card">
        {showCamera && (
          <div style={{ position: 'relative' }}>
            <div id="qr-reader" style={{ width: '100%' }}></div>

            {!cameraInitialized && !cameraError && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(255, 255, 255, 0.9)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 15,
                  borderRadius: 8,
                  textAlign: 'center'
                }}
              >
                <div
                  className="spinner"
                  style={{
                    width: 40,
                    height: 40,
                    border: '4px solid #f3f3f3',
                    borderTop: '4px solid #007bff',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite'
                  }}
                ></div>
                <p style={{ margin: 0, color: '#333' }}>
                  Initializing camera...
                  <br />
                  <small style={{ color: '#666' }}>Please allow camera permissions if prompted</small>
                </p>
              </div>
            )}

            {loading && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'rgba(255, 255, 255, 0.8)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 8
                }}
              >
                <div style={{ textAlign: 'center' }}>
                  <div
                    className="spinner"
                    style={{
                      width: 40,
                      height: 40,
                      border: '4px solid #f3f3f3',
                      borderTop: '4px solid #007bff',
                      borderRadius: '50%',
                      animation: 'spin 1s linear infinite',
                      margin: '0 auto 10px'
                    }}
                  ></div>
                  <p style={{ margin: 0, color: '#333' }}>Processing QR Code...</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* File Upload */}
        <div
          style={{
            marginTop: 30,
            padding: 25,
            border: '2px dashed #007bff',
            borderRadius: 12,
            textAlign: 'center',
            background: 'linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%)',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
          onClick={() => document.getElementById('file-upload').click()}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)';
            e.currentTarget.style.borderColor = '#0056b3';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'linear-gradient(135deg, #f8f9ff 0%, #e3f2fd 100%)';
            e.currentTarget.style.borderColor = '#007bff';
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 15, color: '#007bff' }}>📁</div>
          <h4 style={{ marginBottom: 10, color: '#0056b3', fontSize: '1.2em' }}>
            {showCamera ? 'Or Upload QR Code Image' : 'Upload QR Code Image'}
          </h4>
          <p style={{ color: '#666', fontSize: '0.95em', marginBottom: 15, lineHeight: 1.5 }}>
            Take a screenshot or photo of the QR code and upload it here
          </p>
          <div
            style={{
              background: '#007bff',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 25,
              display: 'inline-block',
              fontWeight: 600,
              fontSize: '0.95em',
              transition: 'all 0.3s ease',
              boxShadow: '0 2px 8px rgba(0, 123, 255, 0.3)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#0056b3';
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 123, 255, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#007bff';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 123, 255, 0.3)';
            }}
          >
            Choose File
          </div>
          <input
            id="file-upload"
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={loading}
            style={{ display: 'none' }}
          />

          {fileName && (
            <div
              style={{
                marginTop: 15,
                padding: '8px 16px',
                background: '#e8f5e8',
                border: '1px solid #c8e6c9',
                borderRadius: 20,
                display: 'inline-block'
              }}
            >
              <span style={{ color: '#2e7d32', fontSize: '0.9em', fontWeight: 500 }}>📎 {fileName}</span>
            </div>
          )}

          <div
            style={{
              marginTop: 15,
              padding: '8px 16px',
              background: 'rgba(255, 255, 255, 0.7)',
              borderRadius: 15,
              display: 'inline-block'
            }}
          >
            <span style={{ color: '#666', fontSize: '0.8em' }}>📷 Supports: JPG, PNG, GIF, WebP</span>
          </div>
        </div>
      </div>

      {/* Feedback Messages */}
      {message && (
        <div
          className={`alert ${message === 'success' ? 'alert-success' : 'alert-error'}`}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1em', padding: '15px 20px' }}
          role="alert"
        >
          {message === 'success' ? (
            <>
              <span style={{ fontSize: '1.3em', marginRight: 10 }}>✅</span>
              {scanResult?.message || 'Attendance marked successfully!'}
            </>
          ) : (
            <>
              <span style={{ fontSize: '1.3em', marginRight: 10 }}>❌</span>
              {message}
            </>
          )}
        </div>
      )}

      {/* Scan Result */}
      {scanResult && (
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
            border: '2px solid #4caf50',
            borderRadius: 12,
            marginTop: 20,
            padding: 20
          }}
          role="region"
          aria-live="polite"
          aria-label="Attendance scan result"
        >
          <h3
            style={{
              color: '#2e7d32',
              marginBottom: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 10
            }}
          >
            <span style={{ fontSize: '1.5em' }}>🎉</span> Attendance Recorded Successfully!
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 15,
              background: 'rgba(255, 255, 255, 0.7)',
              padding: 20,
              borderRadius: 8
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.9em', color: '#666', marginBottom: 5 }}>Subject</div>
              <div style={{ fontSize: '1.1em', fontWeight: 'bold', color: '#2e7d32' }}>{scanResult.subject}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.9em', color: '#666', marginBottom: 5 }}>Status</div>
              <div
                style={{
                  background: '#4caf50',
                  color: 'white',
                  padding: '5px 12px',
                  borderRadius: 15,
                  fontSize: '0.9em',
                  fontWeight: 'bold',
                  display: 'inline-block'
                }}
              >
                {scanResult.status.toUpperCase()}
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.9em', color: '#666', marginBottom: 5 }}>Date</div>
              <div style={{ fontSize: '1.1em', fontWeight: 'bold', color: '#2e7d32' }}>{scanResult.date}</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '0.9em', color: '#666', marginBottom: 5 }}>Time</div>
              <div style={{ fontSize: '1.1em', fontWeight: 'bold', color: '#2e7d32' }}>
                {new Date(scanResult.timestamp).toLocaleTimeString()}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Spinner animation keyframes */}
      <style jsx>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export default ScanQR;
