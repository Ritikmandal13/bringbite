const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Add directories causing ENOENT to the blockList
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules[\\/]expo-modules-core[\\/]expo-module-gradle-plugin[\\/]build[\\/].*/,
  /node_modules[\\/]expo-modules-autolinking[\\/]android[\\/]expo-gradle-plugin[\\/]expo-autolinking-settings-plugin[\\/]build[\\/].*/,
];

module.exports = config;
