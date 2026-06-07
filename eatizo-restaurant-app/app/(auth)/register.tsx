import * as React from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  KeyboardAvoidingView, Platform, Alert,
  SafeAreaView, TouchableOpacity
} from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/colors';
import { Step1Details } from '@/features/auth/registration/Step1Details';
import { Step2Documents } from '@/features/auth/registration/Step2Documents';
import { Step3Credentials } from '@/features/auth/registration/Step3Credentials';
import { RegistrationSuccess } from '@/features/auth/registration/RegistrationSuccess';
import { Step1Data, Step2Data, Step3Data } from '@/types/registration';
import { authService } from '@/services/auth.service';
import { ArrowLeft, Utensils, Zap, Star } from 'lucide-react-native';

const STEPS = [
  { id: 1, label: 'Details' },
  { id: 2, label: 'Docs' },
  { id: 3, label: 'Auth' }
];

export default function RegisterScreen() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = React.useState(1);
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  // States for each step
  const [step1, setStep1] = React.useState<Step1Data>({
    partnerType: 'RESTAURANT',
    restaurantName: '', profileImage: null,
    ownerName: '', ownerEmail: '', ownerPhone: '+91 ',
    primaryContact: '', area: '', city: '',
    shopNo: '', floor: '', state: '', pincode: '', landmark: ''
  });

  const [step2, setStep2] = React.useState<Step2Data>({
    panNumber: '', panName: '', panFile: null,
    gstRegistered: 'no', gstNumber: '',
    fssaiNumber: '', fssaiExpiry: '', fssaiFile: null,
    accountNumber: '', reAccountNumber: '', ifsc: '',
    accountType: 'CURRENT', accountHolder: ''
  });

  const [step3, setStep3] = React.useState<Step3Data>({
    phone: '+91 ', otp: '', password: '', confirmPassword: ''
  });

  const handleSubmit = async (finalData?: Step3Data) => {
    setLoading(true);
    try {
      const data3 = finalData || step3;
      await authService.registerRestaurant(step1, step2, data3);
      setIsSubmitted(true);
    } catch (err: any) {
      Alert.alert('Registration Failed', err.response?.data?.message || 'Something went wrong. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <RegistrationSuccess />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safe}>
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView 
          style={styles.root} 
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Section */}
          <View style={styles.header}>
            <View style={styles.headerRow}>
              <TouchableOpacity onPress={() => currentStep > 1 ? setCurrentStep(currentStep - 1) : router.back()}>
                <ArrowLeft size={24} color={Colors.white} />
              </TouchableOpacity>
              <View style={styles.badge}>
                <Utensils size={10} color={Colors.primary} />
                <Text style={styles.badgeText}>PARTNER PORTAL</Text>
              </View>
            </View>
            <Text style={styles.title}>Grow Your{'\n'}<Text style={{ color: Colors.primary }}>Business.</Text></Text>
            
            <View style={styles.trustRow}>
              <View style={styles.trustItem}><Zap size={10} color={Colors.primary} /><Text style={styles.trustText}>Fast Onboarding</Text></View>
              <View style={styles.trustItem}><Star size={10} color={Colors.primary} /><Text style={styles.trustText}>Top Rated Platform</Text></View>
            </View>
          </View>

          {/* Form Card */}
          <View style={styles.card}>
            {/* Step Indicator */}
            <View style={styles.stepIndicator}>
              {STEPS.map((s, idx) => (
                <View key={s.id} style={styles.stepWrapper}>
                   <View style={[
                     styles.stepCircle, 
                     currentStep >= s.id && styles.stepCircleActive
                   ]}>
                     <Text style={[styles.stepNum, currentStep >= s.id && styles.stepNumActive]}>{s.id}</Text>
                   </View>
                   <Text style={[styles.stepLabel, currentStep === s.id && styles.stepLabelActive]}>{s.label}</Text>
                   {idx < STEPS.length - 1 && (
                     <View style={[styles.stepLine, currentStep > s.id && styles.stepLineActive]} />
                   )}
                </View>
              ))}
            </View>

            {/* Step Rendering */}
            {currentStep === 1 && (
              <Step1Details data={step1} onChange={setStep1} onNext={() => setCurrentStep(2)} />
            )}
            {currentStep === 2 && (
              <Step2Documents 
                data={step2} 
                onChange={setStep2} 
                onNext={() => setCurrentStep(3)} 
                onBack={() => setCurrentStep(1)} 
              />
            )}
            {currentStep === 3 && (
              <Step3Credentials 
                data={step3} 
                onChange={setStep3} 
                onBack={() => setCurrentStep(2)} 
                onSubmit={handleSubmit}
                isLoading={loading}
              />
            )}
          </View>
          
          <TouchableOpacity style={styles.footerLink} onPress={() => router.push('/(auth)/login')}>
            <Text style={styles.footerText}>Already a partner? <Text style={{ color: Colors.primary, fontWeight: '700' }}>Login here</Text></Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.slate900 },
  root: { flex: 1 },
  container: { paddingBottom: 40 },
  header: { padding: 24, paddingTop: 60, paddingBottom: 30 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,138,0,0.15)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,138,0,0.3)' },
  badgeText: { fontSize: 10, fontWeight: '800', color: Colors.primary, letterSpacing: 1 },
  title: { fontSize: 36, fontWeight: '800', color: Colors.white, lineHeight: 42, letterSpacing: -1 },
  trustRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12 },
  trustText: { fontSize: 10, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  card: { backgroundColor: Colors.white, margin: 20, marginTop: 0, borderRadius: 32, padding: 24, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  stepIndicator: { flexDirection: 'row', justifyContent: 'center', marginBottom: 30, paddingHorizontal: 10 },
  stepWrapper: { alignItems: 'center', width: 70, position: 'relative' },
  stepCircle: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.white, borderWidth: 2, borderColor: Colors.slate200, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  stepCircleActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stepNum: { fontSize: 13, fontWeight: '800', color: Colors.slate400 },
  stepNumActive: { color: Colors.white },
  stepLabel: { fontSize: 10, fontWeight: '700', color: Colors.slate400, marginTop: 8, textTransform: 'uppercase' },
  stepLabelActive: { color: Colors.slate900 },
  stepLine: { position: 'absolute', top: 16, left: 45, width: 50, height: 2, backgroundColor: Colors.slate200, zIndex: 1 },
  stepLineActive: { backgroundColor: Colors.primary },
  footerLink: { alignItems: 'center', marginTop: 10 },
  footerText: { fontSize: 14, color: 'rgba(255,255,255,0.6)', fontWeight: '500' }
});
