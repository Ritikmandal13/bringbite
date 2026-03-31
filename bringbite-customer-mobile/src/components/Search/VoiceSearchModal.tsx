import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Dimensions,
  Platform,
  Easing,
  ActivityIndicator,
  Alert,
  NativeModules
} from 'react-native';
import { Mic, X, Search, RotateCcw, CheckCircle2 } from 'lucide-react-native';
import triggerHaptic from '../../utils/haptics';

// Safe dynamic import to prevent crash in Expo Go
let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: any = null;

try {
  const SpeechModule = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = SpeechModule.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = SpeechModule.useSpeechRecognitionEvent;
} catch (e) {
  console.log("ExpoSpeechRecognition native module not found. Falling back to simulation logic.");
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VoiceSearchModalProps {
  visible: boolean;
  onClose: () => void;
  onResult: (text: string) => void;
}

type VoiceState = 'idle' | 'listening' | 'result' | 'error';
let simulatedPermissionGranted = false;

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  visible,
  onClose,
  onResult
}) => {
  const [state, setState] = useState<VoiceState>('idle');
  const [recognizedText, setRecognizedText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [localVisible, setLocalVisible] = useState(visible);
  const [dots, setDots] = useState('');
  const [isSimulation, setIsSimulation] = useState(false);
  
  // Animations
  const modalY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const micPulse = useRef(new Animated.Value(1)).current;
  const micRingPulse = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Real-time Waveform Bars (7 bars)
  const barValues = useRef([
    new Animated.Value(1), new Animated.Value(1), new Animated.Value(1),
    new Animated.Value(1), new Animated.Value(1), new Animated.Value(1),
    new Animated.Value(1),
  ]).current;

  const animationTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Setup Event Listeners if module exists
  if (useSpeechRecognitionEvent) {
    useSpeechRecognitionEvent('start', () => {
      setState('listening');
      setRecognizedText('');
      setInterimText('');
    });

    useSpeechRecognitionEvent('result', (event: any) => {
      const transcript = event.results[0]?.transcript;
      if (transcript) {
          if (event.isFinal) {
              if (transcript.trim().length >= 2) {
                  handleFinalResult(transcript);
              }
          } else {
              setInterimText(transcript);
          }
      }
    });

    useSpeechRecognitionEvent('volumechange', (event: any) => {
      if (state === 'listening' && !isSimulation) {
          animateWaveform(event.value);
      }
    });

    useSpeechRecognitionEvent('error', (event: any) => {
      if (state === 'listening' && !isSimulation) setState('error');
    });
  }

  // Modal lifecycle
  useEffect(() => {
    if (visible) {
      setLocalVisible(true);
      setState('idle');
      setRecognizedText('');
      setInterimText('');
      setIsSimulation(!ExpoSpeechRecognitionModule);
      
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(modalY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start(() => {
          startSpeechRecognition();
      });

      startBreathingAnimation();
    } else {
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(modalY, { toValue: SCREEN_HEIGHT, duration: 250, useNativeDriver: true }),
      ]).start(() => setLocalVisible(false));
      
      if (ExpoSpeechRecognitionModule) ExpoSpeechRecognitionModule.stop();
      animationTimers.current.forEach(clearTimeout);
    }
  }, [visible]);

  // Ellipsis effect
  useEffect(() => {
    let interval: any;
    if (state === 'listening') {
      interval = setInterval(() => setDots(prev => (prev.length >= 3 ? '' : prev + '.')), 400);
    } else {
      setDots('');
    }
    return () => clearInterval(interval);
  }, [state]);

  const checkPermissions = async () => {
    if (simulatedPermissionGranted) return true;
    // For demo/sim, we just pretend. For native, we'd use Module's request
    return true; 
  };

  const startSpeechRecognition = async () => {
    try {
      if (!ExpoSpeechRecognitionModule) {
          startSimulation();
          return;
      }

      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
          setState('error');
          return;
      }

      triggerHaptic('medium');
      ExpoSpeechRecognitionModule.start({
        lang: 'en-IN',
        interimResults: true,
        maxAlternatives: 3,
        continuous: false,
        volumeChangeEventOptions: { enabled: true, intervalMillis: 100 }
      });
    } catch (e) {
      startSimulation();
    }
  };

  const startSimulation = () => {
    setIsSimulation(true);
    setState('listening');
    startListeningAnimations();

    const timer1 = setTimeout(() => {
      const mockResults = ["Chicken Biryani", "Butter Paneer", "Cheese Pizza", "Cold Coffee", "Veg Burger"];
      const finalResult = mockResults[Math.floor(Math.random() * mockResults.length)];
      handleFinalResult(finalResult);
    }, 3500);
    animationTimers.current.push(timer1);
  };

  const startListeningAnimations = () => {
      const animateSimWave = () => {
          if (state === 'listening' || state === 'result') {
              animateWaveform(Math.random() * 8);
              const t = setTimeout(animateSimWave, 200);
              animationTimers.current.push(t);
          }
      };
      animateSimWave();
  };

  const handleFinalResult = (text: string) => {
    setRecognizedText(text);
    setState('result');
    triggerHaptic('success');

    progressAnim.setValue(0);
    Animated.timing(progressAnim, { toValue: 1, duration: 1200, useNativeDriver: false }).start();

    const timer = setTimeout(() => {
      onResult(text);
      onClose();
    }, 1300);
    animationTimers.current.push(timer);
  };

  const startBreathingAnimation = () => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
            Animated.timing(micPulse, { toValue: 1.06, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
            Animated.timing(micPulse, { toValue: 1.0, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ]),
        Animated.sequence([
            Animated.timing(micRingPulse, { toValue: 1.25, duration: 1800, useNativeDriver: true }),
            Animated.timing(micRingPulse, { toValue: 1, duration: 0, useNativeDriver: true }),
        ])
      ])
    ).start();
  };

  const animateWaveform = (volume: number) => {
    barValues.forEach((anim, i) => {
      const distanceToCenter = Math.abs(i - 3);
      const intensity = Math.max(1, (volume * (1 - (distanceToCenter * 0.2))));
      Animated.spring(anim, { toValue: intensity, friction: 5, tension: 60, useNativeDriver: true }).start();
    });
  };

  const handleRetry = () => {
    triggerHaptic('light');
    setState('idle');
    setRecognizedText('');
    setInterimText('');
    startSpeechRecognition();
  };

  if (!localVisible) return null;

  return (
    <Modal transparent visible={localVisible} animationType="none" onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
           <TouchableOpacity activeOpacity={1} style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>

        <Animated.View style={[styles.modalContainer, { transform: [{ translateY: modalY }] }]}>
          <View style={styles.dragHandle} />
          
          {state === 'listening' && (
              <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                <X size={20} color="#9BA3AF" strokeWidth={2.5} />
              </TouchableOpacity>
          )}

          <View style={styles.content}>
            {state === 'idle' && (
              <View style={styles.stateContainer}>
                 <View style={styles.headerRow}>
                    <Mic size={14} color="#FF6B00" strokeWidth={3} />
                    <Text style={styles.headerLabel}>Voice Search</Text>
                 </View>
                 <Text style={styles.titleText}>What are you craving?</Text>
                 <Text style={styles.subtitleText}>Tap mic and speak</Text>
                 <View style={styles.micStage}>
                    <Animated.View style={[styles.glowRing, { transform: [{ scale: micRingPulse }] }]} />
                    <Animated.View style={[styles.idleMicBtn, { transform: [{ scale: micPulse }] }]}>
                        <TouchableOpacity onPress={startSpeechRecognition} style={styles.fullTouch}><Mic size={32} color="#FFFFFF" strokeWidth={2.5} /></TouchableOpacity>
                    </Animated.View>
                 </View>
                 <View style={styles.dividerRow}>
                    <View style={styles.dividerLine} /><Text style={styles.dividerText}>or type to search</Text><View style={styles.dividerLine} />
                 </View>
              </View>
            )}

            {state === 'listening' && (
              <View style={styles.stateContainer}>
                 <Text style={[styles.titleText, { color: '#FF6B00' }]}>Listening{dots}</Text>
                 <View style={styles.interimTextContainer}>
                    <Text style={styles.interimText}>{interimText ? `I heard: ${interimText}...` : "Say something..."}</Text>
                 </View>
                 <View style={styles.waveformRow}>
                    {barValues.map((anim, i) => (<Animated.View key={i} style={[styles.waveBar, { transform: [{ scaleY: anim }] }]} />))}
                 </View>
                 <View style={styles.micStage}>
                    <View style={[styles.listeningMicBtn, { backgroundColor: '#EF4444' }]}>
                        <TouchableOpacity onPress={() => ExpoSpeechRecognitionModule?.stop()} style={styles.fullTouch}><View style={styles.stopSquare} /></TouchableOpacity>
                    </View>
                    <Text style={styles.stopHint}>Tap to stop</Text>
                 </View>
              </View>
            )}

            {state === 'result' && (
              <View style={styles.stateContainer}>
                 <CheckCircle2 size={48} color="#22C55E" strokeWidth={2.5} />
                 <Text style={[styles.titleText, { marginTop: 16 }]}>Got it!</Text>
                 <Text style={styles.searchingText}>Searching for <Text style={{ color: '#FF6B00' }}>"{recognizedText}"</Text></Text>
                 <View style={styles.progressTrack}>
                    <Animated.View style={[styles.progressBar, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                 </View>
              </View>
            )}

            {state === 'error' && (
              <View style={styles.stateContainer}>
                 <Text style={{ fontSize: 40 }}>😕</Text>
                 <Text style={[styles.titleText, { marginTop: 10 }]}>Couldn't hear you</Text>
                 <Text style={styles.errorSub}>Try speaking clearly or move to a quieter area</Text>
                 <View style={styles.errorActions}>
                    <TouchableOpacity style={styles.cancelBtn} onPress={onClose}><Text style={styles.cancelBtnText}>Cancel</Text></TouchableOpacity>
                    <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}><RotateCcw size={16} color="#FFFFFF" strokeWidth={2.5} /><Text style={styles.retryBtnText}>Try Again</Text></TouchableOpacity>
                 </View>
              </View>
            )}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.6)' },
  modalContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: Platform.OS === 'ios' ? 40 : 24, height: 340, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: -12 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 24, width: '100%' },
  dragHandle: { width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, marginTop: 12 },
  closeButton: { position: 'absolute', right: 20, top: 20, width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', zIndex: 10 },
  content: { width: '100%', paddingHorizontal: 24, marginTop: 10 },
  stateContainer: { alignItems: 'center', width: '100%' },
  headerRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginBottom: 4, backgroundColor: '#FFF1E8', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  headerLabel: { fontSize: 11, fontWeight: '800', color: '#FF6B00', marginLeft: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  titleText: { fontSize: 18, fontWeight: '800', color: '#1C1C2E', textAlign: 'center' },
  subtitleText: { fontSize: 13, color: '#9BA3AF', fontWeight: '600', marginTop: 4 },
  micStage: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', position: 'relative', marginTop: 4 },
  glowRing: { position: 'absolute', width: 90, height: 90, borderRadius: 45, backgroundColor: '#FF6B00', opacity: 0.15 },
  idleMicBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#FF6B00', ...Platform.select({ ios: { shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 10 }, android: { elevation: 8 } }) },
  listeningMicBtn: { width: 72, height: 72, borderRadius: 36, justifyContent: 'center', alignItems: 'center', elevation: 8 },
  fullTouch: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  stopSquare: { width: 20, height: 20, backgroundColor: '#FFFFFF', borderRadius: 2 },
  stopHint: { fontSize: 12, fontWeight: '700', color: '#EF4444', marginTop: 8 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 10 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#F3F4F6' },
  dividerText: { marginHorizontal: 16, fontSize: 12, fontWeight: '600', color: '#9BA3AF' },
  interimTextContainer: { height: 40, justifyContent: 'center', marginTop: 14, width: '100%' },
  interimText: { fontSize: 15, fontStyle: 'italic', color: '#6B7280', textAlign: 'center', fontWeight: '500' },
  waveformRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 40, marginTop: 10 },
  waveBar: { width: 5, height: 12, borderRadius: 3, backgroundColor: '#FF6B00' },
  searchingText: { fontSize: 16, fontWeight: '700', color: '#1C1C2E', marginTop: 8, textAlign: 'center' },
  progressTrack: { width: '100%', height: 6, backgroundColor: '#F3F4F6', borderRadius: 3, marginTop: 24, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#FF6B00' },
  errorSub: { fontSize: 13, color: '#6B7280', textAlign: 'center', marginTop: 6, paddingHorizontal: 20 },
  errorActions: { flexDirection: 'row', gap: 12, marginTop: 24, width: '100%' },
  cancelBtn: { flex: 1, height: 48, borderRadius: 14, borderWidth: 1, borderColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center', backgroundColor: '#F9FAFB' },
  cancelBtnText: { color: '#6B7280', fontWeight: '700', fontSize: 14 },
  retryBtn: { flex: 1, height: 48, borderRadius: 14, backgroundColor: '#FF6B00', flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  retryBtnText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
});
