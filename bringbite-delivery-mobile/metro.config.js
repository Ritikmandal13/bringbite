const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Fix for Windows path issues with node: protocol
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Skip node: protocol modules on Windows
  if (moduleName.startsWith('node:')) {
    return {
      type: 'empty',
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
