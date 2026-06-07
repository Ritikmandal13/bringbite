export type PartnerType = 'RESTAURANT' | 'TIFFIN';

export interface Step1Data {
  partnerType: PartnerType;
  restaurantName: string;
  profileImage: any;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  primaryContact: string;
  area: string;
  city: string;
  shopNo: string;
  floor: string;
  state: string;
  pincode: string;
  landmark: string;
}

export interface Step2Data {
  panNumber: string;
  panName: string;
  panFile: any;
  gstRegistered: 'yes' | 'no';
  gstNumber: string;
  fssaiNumber: string;
  fssaiExpiry: string;
  fssaiFile: any;
  accountNumber: string;
  reAccountNumber: string;
  ifsc: string;
  accountType: string;
  accountHolder: string;
}

export interface Step3Data {
  phone: string;
  otp: string;
  password: string;
  confirmPassword: string;
}
