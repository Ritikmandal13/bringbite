import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen, IntroductionScreen, LoginScreen, OtpVerificationScreen, SignupScreen, ProfileCaptureScreen, CameraCaptureScreen, AadharVerificationScreen, PanVerificationScreen, ImagePreviewScreen, DocumentCaptureScreen, DrivingLicenseVerificationScreen, VehicleRCVerificationScreen } from '../Screens/auth/index';
import { MainScreen, DashboardScreen, EarningsScreen, TransactionsScreen, OrdersScreen, ActiveOrdersScreen, StoreDetailsScreen, OrderDetailsScreen, UserDetailsScreen, OrderItemsScreen, DefaultOrderPage, ProfileScreen, SettingsScreen, EditPersonalInfoScreen, GigsScreen, GigsBookingScreen, WithdrawRequestScreen, WithdrawSuccessScreen, WithdrawHistoryScreen, CashDepositScreen, PaymentMethodsScreen, PaymentSuccessScreen, DepositHistoryScreen, PrivacyPolicyScreen, TermsAndConditionsScreen, AboutScreen, HelpCenterScreen, ContactSupportScreen, ProductVerificationScreen, CompleteOrderScreen, OrderCompleteSuccessScreen, TripHistoryScreen, TripDetailsScreen, EarningsHistoryScreen, NotificationScreen, ReturnRequestsScreen, ReturnRequestDetailsScreen, MyTicketsScreen, TicketDetailsScreen } from '../Screens/main/index';
import RegistrationSuccessScreen from '../Screens/main/RegistrationSuccessScreen';
import { ToastProvider } from '../Components';

const Stack = createNativeStackNavigator();

interface AppNavigatorProps {
  initialRoute?: string;
}

const AppNavigator: React.FC<AppNavigatorProps> = ({ initialRoute = "Splash" }) => {
  return (
    <ToastProvider>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Introduction" component={IntroductionScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OtpVerification" component={OtpVerificationScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="ProfileCapture" component={ProfileCaptureScreen} />
        <Stack.Screen name="CameraCapture" component={CameraCaptureScreen} />
        <Stack.Screen name="AadharVerification" component={AadharVerificationScreen} />
        <Stack.Screen name="PanVerification" component={PanVerificationScreen} />
        <Stack.Screen name="ImagePreview" component={ImagePreviewScreen} />
        <Stack.Screen name="DocumentCapture" component={DocumentCaptureScreen} />
        <Stack.Screen name="DrivingLicenseVerification" component={DrivingLicenseVerificationScreen} />
        <Stack.Screen name="VehicleRCVerification" component={VehicleRCVerificationScreen} />
        <Stack.Screen name="RegistrationSuccess" component={RegistrationSuccessScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Earnings" component={EarningsScreen} />
        <Stack.Screen name="Transactions" component={TransactionsScreen} />
        <Stack.Screen name="Orders" component={OrdersScreen} />
        <Stack.Screen name="ActiveOrders" component={ActiveOrdersScreen} />
        <Stack.Screen name="StoreDetails" component={StoreDetailsScreen} />
        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
        <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
        <Stack.Screen name="OrderItems" component={OrderItemsScreen} />
        <Stack.Screen name="DefaultOrderPage" component={DefaultOrderPage} />
        <Stack.Screen name="ProductVerification" component={ProductVerificationScreen} />
        <Stack.Screen name="CompleteOrder" component={CompleteOrderScreen} />
        <Stack.Screen name="OrderCompleteSuccess" component={OrderCompleteSuccessScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="EditPersonalInfo" component={EditPersonalInfoScreen} />
        <Stack.Screen name="Gigs" component={GigsScreen} />
        <Stack.Screen name="GigsBooking" component={GigsBookingScreen} />
        <Stack.Screen name="WithdrawRequest" component={WithdrawRequestScreen} />
        <Stack.Screen name="WithdrawSuccess" component={WithdrawSuccessScreen} />
        <Stack.Screen name="WithdrawHistory" component={WithdrawHistoryScreen} />
        <Stack.Screen name="CashDeposit" component={CashDepositScreen} />
        <Stack.Screen name="PaymentMethods" component={PaymentMethodsScreen} />
        <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
        <Stack.Screen name="DepositHistory" component={DepositHistoryScreen} />
        <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicyScreen} />
        <Stack.Screen name="TermsAndConditions" component={TermsAndConditionsScreen} />
        <Stack.Screen name="About" component={AboutScreen} />
        <Stack.Screen name="HelpCenter" component={HelpCenterScreen} />
        <Stack.Screen name="ContactSupport" component={ContactSupportScreen} />
        <Stack.Screen name="MyTickets" component={MyTicketsScreen} />
        <Stack.Screen name="TicketDetails" component={TicketDetailsScreen} />
        <Stack.Screen name="TripHistory" component={TripHistoryScreen} />
        <Stack.Screen name="TripDetails" component={TripDetailsScreen} />
        <Stack.Screen name="EarningsHistory" component={EarningsHistoryScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />
        <Stack.Screen name="ReturnRequests" component={ReturnRequestsScreen} />
        <Stack.Screen name="ReturnRequestDetails" component={ReturnRequestDetailsScreen} />
        <Stack.Screen name="Main" component={MainScreen} />
        {/* Add other screens here */}
      </Stack.Navigator>
    </ToastProvider>
  );
};

export default AppNavigator;
