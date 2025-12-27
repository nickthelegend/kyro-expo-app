// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const defaultConfig = getDefaultConfig(__dirname);

// Configure extraNodeModules for Node.js polyfills
defaultConfig.resolver.extraNodeModules = {
  ...defaultConfig.resolver.extraNodeModules,
  ...require('node-libs-react-native'),
};

// Handle package exports for specific libraries that have incompatibilities
const resolveRequestWithPackageExports = (context, moduleName, platform) => {
  // Disable package exports for isows (viem dependency) as it's incompatible
  if (moduleName === 'isows') {
    const ctx = {
      ...context,
      unstable_enablePackageExports: false,
    };
    return ctx.resolveRequest(ctx, moduleName, platform);
  }

  // Disable package exports for zustand
  if (moduleName.startsWith('zustand')) {
    const ctx = {
      ...context,
      unstable_enablePackageExports: false,
    };
    return ctx.resolveRequest(ctx, moduleName, platform);
  }

  // Use browser version for jose
  if (moduleName === 'jose') {
    const ctx = {
      ...context,
      unstable_conditionNames: ['browser'],
    };
    return ctx.resolveRequest(ctx, moduleName, platform);
  }

  return context.resolveRequest(context, moduleName, platform);
};

defaultConfig.resolver.resolveRequest = resolveRequestWithPackageExports;

module.exports = defaultConfig;
