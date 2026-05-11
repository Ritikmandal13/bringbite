const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// Add directories causing ENOENT to the blockList
config.resolver.blockList = [
  ...(config.resolver.blockList || []),
  /node_modules[\\/]expo-modules-core[\\/]expo-module-gradle-plugin[\\/]build[\\/].*/,
  /node_modules[\\/]expo-modules-autolinking[\\/]android[\\/]expo-gradle-plugin[\\/]expo-autolinking-settings-plugin[\\/]build[\\/].*/,
];

// Use extraNodeModules to alias react-native-maps to our shim for web
const isWeb = process.argv.includes('--web') || process.argv.includes('web');

if (isWeb) {
  config.resolver.extraNodeModules = {
    ...config.resolver.extraNodeModules,
    'react-native-maps': path.resolve(__dirname, 'src/components/maps-shim.web.tsx'),
  };

  // Still use resolveRequest for internal utilities that might be imported by other native-heavy libs
  config.resolver.resolveRequest = (context, moduleName, platform) => {
    if (platform === 'web') {
      if (moduleName.includes('codegenNativeCommands') || moduleName.includes('codegenNativeComponent')) {
        return {
          type: 'sourceFile',
          filePath: path.resolve(__dirname, 'src/components/empty-shim.web.ts'),
        };
      }
    }
    return context.resolveRequest(context, moduleName, platform);
  };
}

module.exports = config;
