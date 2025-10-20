import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Platform } from 'react-native';

const { width } = Dimensions.get('window');

const ParentLiveViewScreen = () => {
  const [permission, setPermission] = useState<boolean | null>(null);
  const [running, setRunning] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [detectionCount, setDetectionCount] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);

  // Request camera permission for web
  const requestPermission = async () => {
    try {
      if (Platform.OS === 'web') {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setPermission(true);
        stream.getTracks().forEach(track => track.stop()); // Stop test stream
      } else {
        // Handle mobile permissions here if needed
        setPermission(true);
      }
    } catch (error) {
      console.error('Permission denied:', error);
      setPermission(false);
    }
  };

  useEffect(() => {
    requestPermission();
  }, []);

  useEffect(() => {
    if (!running) return;

    // Connect to WebSocket - Use your actual server IP instead of localhost
    setConnectionStatus('connecting');
    const ws = new WebSocket('ws://192.168.1.100:8888/ws/detect'); // Replace with your server IP

    ws.onopen = () => {
      console.log('✅ WebSocket connected');
      setConnectionStatus('connected');
    };

    ws.onclose = () => {
      console.log('❌ WebSocket closed');
      setConnectionStatus('disconnected');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      setConnectionStatus('disconnected');
      Alert.alert('Lỗi kết nối', 'Không thể kết nối đến server AI');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        const detections = data.detections || [];
        setDetectionCount(detections.length);
      } catch (err) {
        console.error('Error parsing message:', err);
      }
    };

    wsRef.current = ws;

    // Capture and send frames
    const interval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        captureAndSendFrame(ws);
      }
    }, 1000);

    return () => {
      clearInterval(interval);
      ws.close();
      wsRef.current = null;
    };
  }, [running]);

  const captureAndSendFrame = async (ws: WebSocket) => {
    if (Platform.OS === 'web') {
      if (!videoRef.current || !canvasRef.current) return;
      
      try {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg', 0.6);
          const base64 = imageData.split(',')[1];
          
          const payload = {
            image: base64,
            child_id: 1,
            camera_id: 1,
          };

          ws.send(JSON.stringify(payload));
        }
      } catch (error) {
        console.error('Error capturing frame:', error);
      }
    }
    // Mobile camera capture logic would go here if needed
  };

  const toggleCamera = async () => {
    if (running) {
      // Stop camera
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        setCameraStream(null);
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setRunning(false);
      setConnectionStatus('disconnected');
      setDetectionCount(0);
    } else {
      // Start camera
      if (!permission) {
        await requestPermission();
        return;
      }
      
      try {
        if (Platform.OS === 'web') {
          console.log('🎥 Starting camera...');
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { 
              width: { ideal: 1280 },
              height: { ideal: 720 }
            } 
          });
          console.log('✅ Camera stream obtained:', stream);
          setCameraStream(stream);
          
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            
            // Add event listeners for debugging
            videoRef.current.onloadedmetadata = () => {
              console.log('✅ Video metadata loaded');
              videoRef.current?.play().catch(e => console.error('Play error:', e));
            };
            
            videoRef.current.oncanplay = () => {
              console.log('✅ Video can play');
            };
            
            videoRef.current.onerror = (e) => {
              console.error('❌ Video error:', e);
            };
          }
        }
        setRunning(true);
      } catch (error) {
        console.error('❌ Error starting camera:', error);
        Alert.alert('Lỗi', 'Không thể bật camera. Vui lòng kiểm tra quyền truy cập camera.');
        setRunning(false);
      }
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return '#10b981';
      case 'connecting':
        return '#f59e0b';
      default:
        return '#ef4444';
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Đã kết nối';
      case 'connecting':
        return 'Đang kết nối...';
      default:
        return 'Chưa kết nối';
    }
  };

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (permission !== true) {
    return (
      <View style={styles.centerContainer}>
        <Ionicons name="camera" size={64} color="#ef4444" />
        <Text style={styles.errorText}>Không có quyền truy cập camera</Text>
        <TouchableOpacity 
          style={[styles.controlButton, styles.startButton]}
          onPress={requestPermission}
        >
          <Text style={styles.controlButtonText}>Cấp quyền camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📹 Theo dõi trực tiếp</Text>
        <Text style={styles.headerSubtitle}>Giám sát an toàn với AI</Text>
      </View>

      {/* Status Panel */}
      <View style={styles.statusPanel}>
        <View style={styles.statusItem}>
          <Text style={[styles.statusValue, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
          <Text style={styles.statusLabel}>Trạng thái</Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={[styles.statusValue, { color: '#2563eb' }]}>{detectionCount}</Text>
          <Text style={styles.statusLabel}>Phát hiện</Text>
        </View>
        <View style={styles.statusItem}>
          <Text style={[styles.statusValue, { color: running ? '#10b981' : '#6b7280' }]}>
            {running ? 'Bật' : 'Tắt'}
          </Text>
          <Text style={styles.statusLabel}>Camera</Text>
        </View>
      </View>

      {/* Camera View */}
      <View style={styles.cameraContainer}>
        {running ? (
          Platform.OS === 'web' ? (
            <>
              <video
                ref={videoRef}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: 16,
                  backgroundColor: '#000',
                  minHeight: 300,
                }}
                autoPlay
                playsInline
                muted
                controls={false}
              />
              <canvas
                ref={canvasRef}
                style={{ display: 'none' }}
              />
              {/* Debug overlay */}
              {!cameraStream && (
                <View style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  borderRadius: 16,
                }}>
                  <ActivityIndicator size="large" color="#fff" />
                  <Text style={{ color: '#fff', marginTop: 10 }}>Đang tải camera...</Text>
                </View>
              )}
            </>
          ) : (
            <View style={styles.camera}>
              <Text style={{ color: 'white', textAlign: 'center' }}>
                Camera chỉ hỗ trợ trên mobile
              </Text>
            </View>
          )
        ) : (
          <View style={styles.cameraPlaceholder}>
            <Ionicons name="videocam" size={64} color="#6b7280" />
            <Text style={styles.placeholderText}>Camera chưa được bật</Text>
            <Text style={styles.placeholderSubtext}>
              Nhấn "Bắt đầu" để bật camera và AI detection
            </Text>
          </View>
        )}
      </View>

      {/* Control Button */}
      <View style={styles.controlContainer}>
        <TouchableOpacity
          style={[styles.controlButton, running ? styles.stopButton : styles.startButton]}
          onPress={toggleCamera}
        >
          <Ionicons name={running ? 'stop' : 'play'} size={24} color="#fff" />
          <Text style={styles.controlButtonText}>
            {running ? 'Dừng giám sát' : 'Bắt đầu giám sát'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#2563eb',
    padding: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
  },
  statusPanel: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statusItem: {
    alignItems: 'center',
  },
  statusValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  cameraContainer: {
    flex: 1,
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  placeholderText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    marginTop: 16,
    textAlign: 'center',
  },
  placeholderSubtext: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 8,
    textAlign: 'center',
  },
  controlContainer: {
    padding: 16,
  },
  controlButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
  },
  startButton: {
    backgroundColor: '#2563eb',
  },
  stopButton: {
    backgroundColor: '#ef4444',
  },
  controlButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#ef4444',
    marginTop: 16,
    textAlign: 'center',
  },
});

export default ParentLiveViewScreen;
