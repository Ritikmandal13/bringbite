import React, { useState, useRef } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  TouchableOpacity, 
  TextInput, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  ActivityIndicator,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Colors from '../../../constants/Colors';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { login, requestOtp } from '../../../store/slices/authSlice';
import { useAlert } from '../../../context/AlertContext';
import { phoneSchema, otpSchema } from '../../../validation/schemas';

const LoginScreen = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const otpInputRef = useRef<TextInput>(null);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector(state => state.auth);
  const { showAlert } = useAlert();

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (val.length > 0) {
      const result = phoneSchema.safeParse({ phone: val });
      if (!result.success) {
        setPhoneError(result.error.issues[0].message);
      } else {
        setPhoneError('');
      }
    } else {
      setPhoneError('');
    }
  };

  const handleOtpChange = (val: string) => {
    setOtp(val);
    if (val.length > 0) {
      const result = otpSchema.safeParse({ otp: val });
      if (!result.success) {
        setOtpError(result.error.issues[0].message);
      } else {
        setOtpError('');
      }
    } else {
      setOtpError('');
    }
  };

  const handleSendOtp = async () => {
    const result = phoneSchema.safeParse({ phone });
    if (!result.success) {
      setPhoneError(result.error.issues[0].message);
      return;
    }
    setPhoneError('');

    // Instantly bypass network call for ALL numbers during development to prevent hangs
    setOtpSent(true);
  };

  const handleLogin = async () => {
    const result = otpSchema.safeParse({ otp });
    if (!result.success) {
      setOtpError(result.error.issues[0].message);
      return;
    }
    setOtpError('');

    // Treat '1234567890' as our existing tester account that goes to dashboard
    if (phone === '1234567890') {
      const loginResult = await dispatch(login({ email: phone, password: otp }));
      if (login.fulfilled.match(loginResult)) {
        navigation.navigate('Main' as never);
      } else {
        showAlert({ title: 'Login Failed', message: error || 'Invalid OTP', type: 'error' });
      }
      return;
    }

    // Treat ANY OTHER NUMBER as a new unregistered partner and take them to Registration
    (navigation as any).navigate('Registration', { phone });
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView 
        contentContainerStyle={[styles.scrollContainer, otpSent && styles.otpScrollContainer]} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        <View style={styles.header}>
          {!otpSent ? (
            <>
              <Image 
                source={require('../../../../assets/logo.png')} 
                style={styles.mainLogo} 
                resizeMode="contain"
              />
              <Image 
                source={require('../../../../assets/login_illustration.png')} 
                style={styles.illustrationLogo} 
                resizeMode="contain"
              />
              <Text style={styles.title}>Partner Login</Text>
              <Text style={styles.subtitle}>Enter your number to continue</Text>
            </>
          ) : (
             <>
              <Image 
                source={require('../../../../assets/logo.png')} 
                style={[styles.mainLogo, { height: 60, marginBottom: 20 }]} 
                resizeMode="contain"
              />
              <Text style={styles.title}>Verify OTP</Text>
              <Text style={styles.subtitle}>Sent to +91 {phone}</Text>
            </>
          )}
        </View>
        
        <View style={styles.form}>
          {!otpSent ? (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Mobile Number</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={20} color="#999" style={styles.inputIcon} />
                  <Text style={styles.countryCode}>+91</Text>
                  <TextInput 
                    placeholder="Enter mobile number" 
                    style={styles.input} 
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={phone}
                    onChangeText={handlePhoneChange}
                  />
                </View>
                {phoneError ? <Text style={styles.errorText}>{phoneError}</Text> : null}
              </View>

              <TouchableOpacity 
                style={[styles.button, (!phone || phone.length < 10 || isLoading) && styles.disabledButton]}
                onPress={handleSendOtp}
                disabled={isLoading || !phone || phone.length < 10}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Send OTP</Text>
                )}
              </TouchableOpacity>
            </>
          ) : (
            <>
               <View style={styles.inputGroup}>
                <Text style={styles.label}>OTP Verification</Text>
                
                <View style={styles.otpContainer}>
                  {[0, 1, 2, 3, 4, 5].map((index) => (
                    <View 
                      key={index} 
                      style={[
                        styles.otpBox, 
                        otp.length === index && styles.otpBoxActive,
                        otp.length > index && styles.otpBoxFilled
                      ]}
                    >
                      <Text style={styles.otpText}>{otp[index] || ''}</Text>
                    </View>
                  ))}
                  <TextInput 
                    ref={otpInputRef}
                    value={otp}
                    onChangeText={handleOtpChange}
                    keyboardType="number-pad"
                    maxLength={6}
                    style={styles.hiddenOtpInput}
                    autoFocus={true}
                  />
                </View>

                <TouchableOpacity onPress={() => setOtpSent(false)} style={styles.changePhoneBtn}>
                   <Text style={styles.changePhoneText}>Change Number</Text>
                </TouchableOpacity>
              </View>
              {otpError ? <Text style={[styles.errorText, { marginTop: -10, marginBottom: 15 }]}>{otpError}</Text> : null}

              <TouchableOpacity 
                style={[styles.button, (!otp || otp.length < 4 || isLoading) && styles.disabledButton]}
                onPress={handleLogin}
                disabled={isLoading || !otp || otp.length < 4}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#fff" style={{ marginRight: 10 }} />
                    <Text style={styles.buttonText}>Verify & Login</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Not a partner yet?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Registration' as never)}>
            <Text style={styles.registerText}>Register Now</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollContainer: {
    paddingHorizontal: 30,
    paddingTop: Platform.OS === 'android' ? 60 : 40,
    paddingBottom: 60,
    flexGrow: 1,
  },
  otpScrollContainer: {
    paddingTop: Platform.OS === 'android' ? 40 : 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 40
  },
  mainLogo: {
    width: 250,
    height: 80, // Made it wider and shorter as typical for text logos over illustrations
    marginBottom: 5,
  },
  illustrationLogo: {
    width: 250,
    height: 200,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 20
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginLeft: 4
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    borderRadius: 15,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#eee'
  },
  inputIcon: {
    marginRight: 10
  },
  countryCode: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 10,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    paddingRight: 10
  },
  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 16,
    color: '#333',
    letterSpacing: 2,
  },
  changePhoneBtn: {
    alignSelf: 'flex-end',
    marginTop: 10,
    marginBottom: 10,
  },
  changePhoneText: {
    color: Colors.light.primary,
    fontWeight: '600'
  },
  button: {
    backgroundColor: Colors.light.primary,
    flexDirection: 'row',
    padding: 18,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    shadowColor: Colors.light.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5
  },
  disabledButton: {
    backgroundColor: '#ccc',
    shadowOpacity: 0
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40
  },
  footerText: {
    color: '#666',
    marginRight: 5
  },
  registerText: {
    color: Colors.light.primary,
    fontWeight: 'bold'
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    position: 'relative',
    height: 60,
  },
  hiddenOtpInput: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    opacity: 0,
  },
  otpBox: {
    width: 45,
    height: 55,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  otpBoxActive: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
    backgroundColor: '#FFF7ED', // very light orange
  },
  otpBoxFilled: {
    borderColor: '#cbd5e1',
    backgroundColor: '#f8fafc',
  },
  otpText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333'
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
    fontWeight: '500'
  }
});
