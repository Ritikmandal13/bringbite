import { COMPANY } from '../Constants/constants';

// Version information from build.gradle
export const APP_VERSION = {
  versionName: '1.1',
  versionCode: 5,
  buildNumber: 5,
  appName: 'BringMart Partner',
  packageName: 'com.bringmart.delivery_partner',
  company: COMPANY.name,
};

export const getVersionString = () => {
  return `Version ${APP_VERSION.versionName} (Build ${APP_VERSION.versionCode})`;
};

export const getFullVersionInfo = () => {
  return {
    versionName: APP_VERSION.versionName,
    versionCode: APP_VERSION.versionCode,
    buildNumber: APP_VERSION.buildNumber,
    versionString: getVersionString(),
  };
};
