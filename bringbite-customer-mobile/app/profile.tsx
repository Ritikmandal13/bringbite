import React, { useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { 
  Package, MapPin, CreditCard, Heart, Settings, 
  ChevronRight, ChevronLeft, LogOut, Star, Edit2, Bell, Shield, HelpCircle, Camera, Coffee, Gift
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../src/store/store";
import { logout } from "../src/store/slices/userSlice";
import { LinearGradient } from "expo-linear-gradient";
import triggerHaptic from "../src/utils/haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const insets = useSafeAreaInsets();
  const { user } = useSelector((state: RootState) => state.user);

  // Remove forced redirect so guest users can stay without getting bounced

  const displayUser = {
    name: user?.name || "Ritik Mandal",
    email: user?.email || "ritikrajmandal8@gmail.com",
    avatar: user?.name ? user.name.split(' ').map(n => n[0]).join('') : "R",
    memberSince: "Jan 2024"
  };

  const handleSignOut = () => {
    triggerHaptic('medium');
    dispatch(logout());
  };

  const menuItems = [
    { id: 'orders', icon: Package, label: 'My Orders' },
    { id: 'favorites', icon: Heart, label: 'Favorites' },
    { id: 'addresses', icon: MapPin, label: 'Addresses' },
    { id: 'payments', icon: CreditCard, label: 'Payments' },
  ];

  const stats = [
    { label: 'Orders', value: '24' },
    { label: 'Saved', value: '₹2,840' },
    { label: 'Reviews', value: '4 ★' },
  ];

  const sections = [
    {
      title: "TIFFIN PLANS",
      items: [
        { label: 'My Active Plans', icon: Coffee, route: '/tiffin/active-plans' },
        { label: 'Plan History', icon: Package, route: '/tiffin/plan-history' },
      ]
    },
    {
      title: "ACCOUNT SETTINGS",
      items: [
        { label: 'Edit Profile', icon: Edit2 },
        { label: 'Notifications', icon: Bell },
        { label: 'Privacy & Security', icon: Shield },
        { label: 'Help & Support', icon: HelpCircle },
      ]
    },
    {
      title: "REFERRAL",
      items: [
        { label: 'Invite Friends, Get ₹50', icon: Gift },
      ]
    }
  ];

  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 }}>
          <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFF3EE', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 48, opacity: 0.6 }}>👤</Text>
          </View>
          <Text style={{ fontSize: 20, fontWeight: '800', color: '#1C1C2E', marginBottom: 8 }}>Account & Profile</Text>
          <Text style={{ fontSize: 14, color: '#888888', textAlign: 'center', lineHeight: 20, marginBottom: 24 }}>
              Login with your mobile number to view and update your profile, orders, and addresses.
          </Text>
          <TouchableOpacity
              onPress={() => router.push('/auth')}
              activeOpacity={0.9}
              style={{ height: 48, paddingHorizontal: 32, borderRadius: 100, backgroundColor: '#E8500A', alignItems: 'center', justifyContent: 'center' }}
          >
              <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Login with Mobile</Text>
          </TouchableOpacity>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>
        
        {/* Header with LinearGradient */}
        <LinearGradient 
          colors={['#03081F', '#FF8A00']} 
          start={{ x: 0, y: 0 }} 
          end={{ x: 1, y: 1.5 }}
          style={{ paddingTop: (insets.top || 12) + 12 }}
          className="pb-14 px-6 rounded-b-[40px] shadow-2xl relative"
        >
          <TouchableOpacity onPress={() => router.back()} className="mb-6 self-start p-2 -ml-2 rounded-full border border-white/10 bg-white/5">
            <ChevronLeft size={24} color="white" />
          </TouchableOpacity>
          
          <View className="flex-row items-center">
            {/* Avatar with Camera Icon overlap */}
            <View className="relative">
              <View className="w-20 h-20 bg-black/30 rounded-[28px] items-center justify-center border-2 border-white/30 shadow-lg">
                <Text className="text-white font-black text-3xl italic">{displayUser.avatar}</Text>
              </View>
              <TouchableOpacity className="absolute -bottom-1 -right-1 bg-[#03081F] p-2 rounded-xl border border-white/20 shadow-sm">
                <Camera size={14} color="white" />
              </TouchableOpacity>
            </View>

            <View className="ml-5 flex-1">
              <Text className="text-white font-black text-2xl tracking-tighter uppercase italic">{displayUser.name}</Text>
              <Text className="text-white/80 font-bold text-xs mt-0.5">{displayUser.email}</Text>
              
              <View className="flex-row items-center mt-2">
                <View className="self-start flex-row items-center bg-black/40 px-3 py-1.5 rounded-full border border-white/10">
                  <Star size={10} color="#FF8A00" fill="#FF8A00" />
                  <Text className="text-white font-extrabold text-[9px] uppercase tracking-widest ml-1.5">Premium Member</Text>
                </View>
                <Text className="text-white/60 font-medium text-[10px] ml-2.5">Since {displayUser.memberSince}</Text>
              </View>
            </View>
            
            <TouchableOpacity className="absolute right-0 top-1 w-10 h-10 bg-white/10 rounded-xl items-center justify-center border border-white/10">
              <Edit2 size={16} color="white" />
            </TouchableOpacity>
          </View>

          {/* Context Line for Premium Contexts */}
          <View className="absolute bottom-2 left-6">
            <Text className="text-white/60 font-semibold text-[10px]">⭐ Free delivery applied on all orders.</Text>
          </View>
        </LinearGradient>

        {/* Stats Strip */}
        <View className="flex-row justify-between px-6 py-4 bg-white mx-5 -mt-6 rounded-3xl shadow-md divide-x divide-gray-100">
          {stats.map((stat, i) => (
            <View key={i} className="flex-1 items-center justify-center">
              <Text className="text-dark font-black text-lg tracking-tight">{stat.value}</Text>
              <Text className="text-gray-400 font-bold text-[10px] uppercase tracking-wider mt-0.5">{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Quick Actions Grid layout container */}
        <View className="flex-row flex-wrap justify-between px-5 mt-6">
          {menuItems.map((item) => (
            <TouchableOpacity 
              key={item.id}
              activeOpacity={0.9}
              onPress={() => {
                triggerHaptic('light');
                const routes = { 'orders': '/orders', 'addresses': '/addresses' };
                if (routes[item.id]) router.push(routes[item.id]);
              }}
              className="w-[48%] bg-white p-5 rounded-[28px] mb-4 shadow-sm border border-gray-50 items-center justify-center"
            >
              <View className="w-12 h-12 rounded-2xl items-center justify-center mb-3 bg-orange-50/50 shadow-inner">
                <item.icon size={22} color="#FF8A00" strokeWidth={2.5} />
              </View>
              <Text className="text-dark font-black text-[11px] uppercase tracking-widest">{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dynamic Sections (Tiffin, Account, Referral) */}
        {sections.map((sec, secIndex) => (
          <View key={secIndex} className="px-5 mt-5">
            <Text className="text-gray-400 font-black text-xs mb-3 uppercase tracking-widest ml-1">{sec.title}</Text>
            <View className="bg-white rounded-[28px] overflow-hidden border border-gray-100 shadow-sm">
              {sec.items.map((item, index) => (
                <TouchableOpacity 
                  key={item.label}
                  onPress={() => {
                     triggerHaptic('light');
                     if (item.route) router.push(item.route);
                  }}
                  className={`flex-row items-center justify-between p-5 ${index !== sec.items.length - 1 ? 'border-b border-gray-50' : ''}`}
                >
                  <View className="flex-row items-center">
                    <View className="w-10 h-10 bg-orange-50/30 rounded-xl items-center justify-center mr-4">
                      <item.icon size={18} color="#FF8A00" />
                    </View>
                    <Text className="text-dark font-bold text-[14px] tracking-tight">{item.label}</Text>
                  </View>
                  <ChevronRight size={18} color="#D1D5DB" />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}

        {/* Footnote with minimalist signout */}
        <View className="items-center mt-10 mb-8">
          <Text className="text-gray-400 font-semibold text-[12px] mb-2">App Version 1.0.0</Text>
          <TouchableOpacity onPress={handleSignOut} className="py-2 px-4">
            <Text className="text-red-500 font-black text-sm uppercase tracking-widest">Sign Out</Text>
          </TouchableOpacity>
        </View>

        <View className="h-10" />
      </ScrollView>
    </View>
  );
}
