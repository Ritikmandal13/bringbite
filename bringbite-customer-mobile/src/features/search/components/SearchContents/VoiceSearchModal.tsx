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
  Easing
} from 'react-native';
import { Mic, X, RotateCcw, CheckCircle2 } from 'lucide-react-native';
import triggerHaptic from '~/src/utils/haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Safe dynamic import to prevent crash in Expo Go if module missing
let ExpoSpeechRecognitionModule: any = null;
let useSpeechRecognitionEvent: any = null;

try {
  const SpeechModule = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = SpeechModule.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = SpeechModule.useSpeechRecognitionEvent;
} catch (e) {
  console.log("ExpoSpeechRecognition native module not found. Falling back to simulation logic.");
}

// Fallback for hooks to ensure they are called unconditionally
const useSpeechRecognitionEventHook = useSpeechRecognitionEvent || ((_event: string, _callback: Function) => {});

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface VoiceSearchModalProps {
  visible: boolean;
  onClose: () => void;
  onResult: (text: string) => void;
  autoStart?: boolean;
}

type VoiceState = 'idle' | 'listening' | 'result' | 'error';

export const VoiceSearchModal: React.FC<VoiceSearchModalProps> = ({
  visible,
  onClose,
  onResult,
  autoStart
}) => {
  const [voiceState, setVoiceState] = useState<VoiceState>('idle');
  const [recognizedText, setRecognizedText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [localVisible, setLocalVisible] = useState(visible);
  const [dots, setDots] = useState('');
  const [isSimulation, setIsSimulation] = useState(false);
  const insets = useSafeAreaInsets();
  
  // Animations
  const modalY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const checkScale = useRef(new Animated.Value(0)).current;

  // Idle Mic Animations
  const micPulse = useRef(new Animated.Value(1)).current;
  const rings = useRef([new Animated.Value(0), new Animated.Value(0), new Animated.Value(0)]).current;

  // Waveform Animations (15 bars)
  const barAnims = useRef([...Array(15)].map(() => new Animated.Value(8))).current;
  const idleWaveActive = useRef(false);
  
  const animationTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Setup Event Listeners — called unconditionally to satisfy Rules of Hooks
  useSpeechRecognitionEventHook('start', () => {
    // Intentionally kept slim, actual state change happens when button tapped
    // to avoid weird async UI jumps.
  });

  useSpeechRecognitionEventHook('result', (event: any) => {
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

  useSpeechRecognitionEventHook('volumechange', (event: any) => {
    if (voiceState === 'listening' && !isSimulation) {
        animateWaveform(event.value);
    }
  });

  useSpeechRecognitionEventHook('error', (event: any) => {
    if (voiceState === 'listening' && !isSimulation) setVoiceState('error');
  });

  // Modal lifecycle
  useEffect(() => {
    if (visible) {
      setLocalVisible(true);
      setVoiceState(autoStart ? 'listening' : 'idle');  // ✅ Reset state on open but avoid flash
      setRecognizedText('');
      setInterimText('');
      setIsSimulation(!ExpoSpeechRecognitionModule);
      
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(modalY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start(() => {
          startIdleAnimations();
          if (autoStart) {
              handleMicPress();
          }
      });

    } else {
      Animated.parallel([
        Animated.timing(backdropOpacity, { toValue: 0, duration: 250, useNativeDriver: true }),
        Animated.timing(modalY, { toValue: SCREEN_HEIGHT, duration: 250, useNativeDriver: true }),
      ]).start(() => setLocalVisible(false));
      
      if (ExpoSpeechRecognitionModule) ExpoSpeechRecognitionModule.stop();
      setVoiceState('idle');
      animationTimers.current.forEach(clearTimeout);
      stopIdleWave();
    }
  }, [visible]);

  // Ellipsis effect
  useEffect(() => {
    let interval: any;
    if (voiceState === 'listening') {
      interval = setInterval(() => setDots(prev => (prev.length >= 3 ? '' : prev + '.')), 500);
    } else {
      setDots('');
    }
    return () => clearInterval(interval);
  }, [voiceState]);

  // Waveform simulation
  useEffect(() => {
    if (voiceState === 'listening' && isSimulation) {
      const interval = setInterval(() => {
         animateWaveform(Math.random() * 8 + 2); // Simulating active voice
      }, 150);
      return () => clearInterval(interval);
    }
  }, [voiceState, isSimulation]);

  const handleMicPress = async () => {
    try {
      if (!ExpoSpeechRecognitionModule) {
          startSimulation();
          return;
      }

      const result = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!result.granted) {
          setVoiceState('error');
          return;
      }

      triggerHaptic('medium');
      setVoiceState('listening'); // ✅ Set listening state immediately
      setInterimText('');
      startIdleWave(); // Start gentle oscillation until volume increases
      
      ExpoSpeechRecognitionModule.start({
        lang: 'en-IN',
        interimResults: true,
        maxAlternatives: 3,
        continuous: false,
        volumeChangeEventOptions: { enabled: true, intervalMillis: 50 }
      });
    } catch (e) {
      startSimulation();
    }
  };

  const startSimulation = () => {
    setIsSimulation(true);
    setVoiceState('listening');
    setInterimText('');
    
    // Simulate words appearing
    const words = ["Chicken", "biryani"];
    words.forEach((w, i) => {
       const t = setTimeout(() => setInterimText(words.slice(0, i+1).join(' ')), 800 + (i * 500));
       animationTimers.current.push(t);
    });

    const finishTimer = setTimeout(() => {
      handleFinalResult("Chicken biryani");
    }, 3000);
    animationTimers.current.push(finishTimer);
  };

  const handeClosePress = () => {
    if (ExpoSpeechRecognitionModule) ExpoSpeechRecognitionModule.stop();
    onClose();
  };

  const handleFinalResult = (text: string) => {
    setRecognizedText(text);
    setVoiceState('result');
    triggerHaptic('success');
    if (ExpoSpeechRecognitionModule) ExpoSpeechRecognitionModule.stop();

    // Result Animations
    checkScale.setValue(0);
    Animated.spring(checkScale, { toValue: 1, friction: 3, tension: 40, useNativeDriver: true }).start();

    progressAnim.setValue(0);
    Animated.timing(progressAnim, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: false }).start();

    const timer = setTimeout(() => {
      onResult(text);
      onClose();
    }, 1200);
    animationTimers.current.push(timer);
  };

  const stopIdleWave = () => {
    idleWaveActive.current = false;
    barAnims.forEach(anim => anim.stopAnimation());
  };

  const startIdleWave = () => {
    if (idleWaveActive.current) return;
    idleWaveActive.current = true;
    
    // Create random tiny ripples
    const loopWave = () => {
        if (!idleWaveActive.current) return;
        barAnims.forEach((anim, i) => {
            const distance = Math.abs(i - 7);
            const maxIdle = 14 - (distance * 0.5);
            Animated.timing(anim, {
                toValue: 8 + Math.random() * (maxIdle - 8),
                duration: 300 + Math.random() * 200,
                useNativeDriver: false
            }).start();
        });
        const t = setTimeout(loopWave, 400);
        animationTimers.current.push(t);
    };
    loopWave();
  };

  const animateWaveform = (volume: number) => {
    if (volume < 0.5) {
        if (!idleWaveActive.current) startIdleWave();
        return;
    }
    
    idleWaveActive.current = false; // pause idle wave
    
    barAnims.forEach((anim, i) => {
      anim.stopAnimation();
      const distance = Math.abs(i - 7);
      const maxPossibleHeight = 48 - (distance * 4); // peak is 48, outer is ~20
      const calculatedHeight = 8 + (volume / 10) * (maxPossibleHeight - 8);
      
      Animated.spring(anim, {
          toValue: Math.max(8, calculatedHeight),
          friction: 6,
          tension: 80,
          useNativeDriver: false
      }).start();
    });
  };

  const startIdleAnimations = () => {
    // Mic Pulse (1.0 -> 1.07 -> 1.0)
    Animated.loop(
      Animated.sequence([
          Animated.timing(micPulse, { toValue: 1.07, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(micPulse, { toValue: 1.0, duration: 1000, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();

    // Staggered Ripple Rings
    rings.forEach((anim, i) => {
        anim.setValue(0);
        Animated.loop(
            Animated.timing(anim, {
                toValue: 1, 
                duration: 3000, 
                delay: i * 400,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true
            })
        ).start();
    });
  };

  const handleRetry = () => {
    triggerHaptic('light');
    setVoiceState('idle');
    setRecognizedText('');
    setInterimText('');
    // Start listening again immediately on retry
    handleMicPress();
  };

  const barColors = [
      '#FFB347', '#FFAD3D', '#FFA733', '#FFA129', '#FF9B1F', 
      '#FF9515', '#FF8F0B', '#FF6B00', '#FF8F0B', '#FF9515', 
      '#FF9B1F', '#FFA129', '#FFA733', '#FFAD3D', '#FFB347'
  ];

  return (
    <Modal transparent visible={localVisible} animationType="none" onRequestClose={handeClosePress} statusBarTranslucent>
      {localVisible && (
        <View style={styles.root}>
          <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
             <TouchableOpacity activeOpacity={1} style={{ flex: 1 }} onPress={handeClosePress} />
          </Animated.View>

          <Animated.View style={[styles.modalContainer, { transform: [{ translateY: modalY }], paddingBottom: Math.max(insets.bottom, 24) }]}>
            <View style={styles.dragHandle} />
            
            <TouchableOpacity style={styles.closeButton} onPress={handeClosePress}>
               <X size={20} color="#6B7280" strokeWidth={2.5} />
            </TouchableOpacity>

            <View style={styles.content}>
              {/* IDLE STATE */}
              {voiceState === 'idle' && (
                <View style={styles.stateContainer}>
                   <View style={styles.badgeRow}>
                      <Mic size={14} color="#FF6B00" strokeWidth={3} />
                      <Text style={styles.badgeText}>Voice Search</Text>
                   </View>
                   <Text style={styles.titleText}>What are you craving today?</Text>
                   <Text style={styles.subtitleText}>Tap the mic below and speak clearly</Text>
                   
                   <View style={styles.idleStage}>
                      {/* Ripple Rings */}
                      {rings.map((anim, i) => (
                          <Animated.View key={i} style={[styles.rippleRing, {
                              opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.15 - (i*0.05), 0] }),
                              transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] }) }]
                          }]} />
                      ))}
                      {/* Mic Button */}
                      <Animated.View style={[styles.idleMicBtn, { transform: [{ scale: micPulse }] }]}>
                          <TouchableOpacity onPress={handleMicPress} style={styles.fullTouch}>
                              <Mic size={32} color="#FFFFFF" strokeWidth={2.5} />
                          </TouchableOpacity>
                      </Animated.View>
                   </View>
                   
                   <View style={styles.dividerRow}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerText}>or type to search</Text>
                      <View style={styles.dividerLine} />
                   </View>
                </View>
              )}

              {/* LISTENING STATE */}
              {voiceState === 'listening' && (
                <View style={[styles.stateContainer, { minHeight: 280, justifyContent: 'center' }]}>
                   <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
                      <View style={styles.listeningDot} />
                      <Text style={[styles.titleText, { color: '#FF6B00', fontSize: 18 }]}>Listening{dots}</Text>
                   </View>
                   
                   <View style={styles.interimTextContainer}>
                      <Text style={styles.interimText}>
                          {interimText ? `"${interimText}"` : "Speak now..."}
                      </Text>
                   </View>
                   
                   <View style={styles.waveformRow}>
                      {barAnims.map((anim, i) => (
                          <Animated.View key={i} style={[
                              styles.waveBar, 
                              { height: anim, backgroundColor: barColors[i] }
                          ]} />
                      ))}
                   </View>
                   
                   <View style={styles.stopStage}>
                      <TouchableOpacity 
                         onPress={() => ExpoSpeechRecognitionModule?.stop()} 
                         style={styles.stopBtn}
                         activeOpacity={0.8}
                      >
                          <View style={styles.stopSquare} />
                      </TouchableOpacity>
                   </View>
                </View>
              )}

              {/* RESULT STATE */}
              {voiceState === 'result' && (
                <View style={[styles.stateContainer, { minHeight: 260, justifyContent: 'center' }]}>
                   <Animated.View style={{ transform: [{ scale: checkScale }] }}>
                       <CheckCircle2 size={48} color="#22C55E" strokeWidth={2.5} />
                   </Animated.View>
                   <Text style={[styles.titleText, { marginTop: 16 }]}>Got it!</Text>
                   <Text style={styles.searchingText}>Searching for <Text style={{ color: '#FF6B00' }}>"{recognizedText}"</Text></Text>
                   <View style={styles.progressTrack}>
                      <Animated.View style={[styles.progressBar, { width: progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
                   </View>
                </View>
              )}

              {/* ERROR STATE */}
              {voiceState === 'error' && (
                <View style={[styles.stateContainer, { minHeight: 260, justifyContent: 'center' }]}>
                   <Text style={{ fontSize: 48 }}>😕</Text>
                   <Text style={[styles.titleText, { marginTop: 16 }]}>Couldn't hear you</Text>
                   <Text style={styles.errorSub}>Try speaking clearly in a quieter place</Text>
                   <View style={styles.errorActions}>
                      <TouchableOpacity style={styles.retryBtn} onPress={handleRetry}>
                          <Text style={styles.retryBtnText}>Try Again</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.cancelBtn} onPress={handeClosePress}>
                          <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                   </View>
                </View>
              )}
            </View>
          </Animated.View>
        </View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)' },
  modalContainer: { 
    backgroundColor: '#FFFFFF', 
    borderTopLeftRadius: 32, 
    borderTopRightRadius: 32, 
    width: '100%',
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: -8 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 16, 
    elevation: 20
  },
  dragHandle: { width: 40, height: 4, backgroundColor: '#E5E7EB', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
  closeButton: { position: 'absolute', right: 20, top: 20, width: 36, height: 36, borderRadius: 18, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center', zIndex: 10, elevation: 2 },
  content: { width: '100%', paddingHorizontal: 24, paddingTop: 32 },
  stateContainer: { alignItems: 'center', width: '100%' },
  
  // Idle UI
  badgeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, backgroundColor: '#FFF1E8', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  badgeText: { fontSize: 13, fontWeight: '800', color: '#FF6B00', marginLeft: 6, textTransform: 'uppercase', letterSpacing: 0.5 },
  titleText: { fontSize: 22, fontWeight: '800', color: '#1A1A1A', textAlign: 'center' },
  subtitleText: { fontSize: 13, color: '#999999', marginTop: 8, textAlign: 'center' },
  idleStage: { width: '100%', height: 160, alignItems: 'center', justifyContent: 'center', position: 'relative', marginTop: 16 },
  rippleRing: { position: 'absolute', width: 68, height: 68, borderRadius: 34, backgroundColor: '#FF6B00' },
  idleMicBtn: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#FF6B00', shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 8, zIndex: 2 },
  fullTouch: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  dividerRow: { flexDirection: 'row', alignItems: 'center', width: '100%', marginTop: 24 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#F3F4F6' },
  dividerText: { marginHorizontal: 16, fontSize: 13, color: '#9CA3AF' },
  
  // Listening UI
  listeningDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B00', marginRight: 8, shadowColor: '#FF6B00', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 6, elevation: 4 },
  interimTextContainer: { minHeight: 32, justifyContent: 'center', marginBottom: 40, paddingHorizontal: 20 },
  interimText: { fontSize: 22, fontWeight: '700', fontStyle: 'italic', color: '#1C1C2E', textAlign: 'center', lineHeight: 28 },
  waveformRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 64, marginBottom: 40 },
  waveBar: { width: 4, borderRadius: 2 },
  stopStage: { alignItems: 'center', marginBottom: 0 },
  stopBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#FFF5F5', borderWidth: 1.5, borderColor: '#FFE5E5', alignItems: 'center', justifyContent: 'center', shadowColor: '#EF4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  stopSquare: { width: 16, height: 16, backgroundColor: '#EF4444', borderRadius: 4 },
  
  // Result UI
  searchingText: { fontSize: 16, fontWeight: '600', color: '#1A1A1A', marginTop: 8, textAlign: 'center' },
  progressTrack: { width: '100%', height: 4, backgroundColor: '#F3F4F6', borderRadius: 2, marginTop: 32, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: '#FF6B00' },
  
  // Error UI
  errorSub: { fontSize: 13, color: '#999999', textAlign: 'center', marginTop: 8 },
  errorActions: { flexDirection: 'row', gap: 12, marginTop: 32, width: '100%' },
  retryBtn: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: '#FF6B00', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF7ED' },
  retryBtnText: { color: '#FF6B00', fontWeight: '800', fontSize: 15 },
  cancelBtn: { flex: 1, height: 50, borderRadius: 14, backgroundColor: '#F3F4F6', alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { color: '#6B7280', fontWeight: '700', fontSize: 15 },
});
