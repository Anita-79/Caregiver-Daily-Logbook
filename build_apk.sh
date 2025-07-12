#!/bin/bash

# Flutter APK Build Script
# This script completes the Android SDK setup and builds your Flutter APK

set -e  # Exit on any error

echo "🚀 Flutter APK Build Script"
echo "=========================="

# Set environment variables
export ANDROID_HOME=/opt/android-sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# Step 1: Complete Android SDK installation
echo "📦 Installing Android SDK components..."
cd /opt/android-sdk/cmdline-tools/latest/bin

# Install essential components
echo "Installing platform-tools..."
./sdkmanager --install "platform-tools" > /dev/null 2>&1 || echo "⚠️  Platform-tools installation may have issues"

echo "Installing Android API 33..."
./sdkmanager --install "platforms;android-33" > /dev/null 2>&1 || echo "⚠️  Android 33 installation may have issues"

echo "Installing build-tools..."
./sdkmanager --install "build-tools;33.0.0" > /dev/null 2>&1 || echo "⚠️  Build-tools installation may have issues"

echo "✅ Android SDK components installation completed"

# Step 2: Configure Flutter
echo "🔧 Configuring Flutter..."
/opt/flutter/bin/flutter config --android-sdk /opt/android-sdk
echo "✅ Flutter configured"

# Step 3: Check Flutter doctor
echo "🔍 Checking Flutter setup..."
/opt/flutter/bin/flutter doctor

# Step 4: Navigate to Flutter project
echo "📁 Navigating to Flutter project..."
cd /workspace/my_flutter_app

# Step 5: Get dependencies
echo "📦 Getting Flutter dependencies..."
/opt/flutter/bin/flutter pub get

# Step 6: Clean previous builds
echo "🧹 Cleaning previous builds..."
/opt/flutter/bin/flutter clean

# Step 7: Build APK
echo "🏗️  Building APK..."
echo "Building debug APK (faster for testing)..."

# Try to build debug APK
if /opt/flutter/bin/flutter build apk --debug; then
    echo "✅ Debug APK built successfully!"
    echo "📍 APK location: build/app/outputs/flutter-apk/app-debug.apk"
    
    # Show APK details
    if [ -f "build/app/outputs/flutter-apk/app-debug.apk" ]; then
        APK_SIZE=$(du -h build/app/outputs/flutter-apk/app-debug.apk | cut -f1)
        echo "📏 APK size: $APK_SIZE"
        echo "📱 Ready to install on Android device!"
    fi
else
    echo "❌ Debug APK build failed"
    echo "💡 Check the error messages above for troubleshooting"
    exit 1
fi

# Optional: Build release APK
echo ""
echo "🎯 Building release APK (optimized for distribution)..."
if /opt/flutter/bin/flutter build apk --release; then
    echo "✅ Release APK built successfully!"
    echo "📍 APK location: build/app/outputs/flutter-apk/app-release.apk"
    
    # Show APK details
    if [ -f "build/app/outputs/flutter-apk/app-release.apk" ]; then
        APK_SIZE=$(du -h build/app/outputs/flutter-apk/app-release.apk | cut -f1)
        echo "📏 APK size: $APK_SIZE"
        echo "📱 Ready for distribution!"
    fi
else
    echo "⚠️  Release APK build failed, but debug APK is available"
fi

echo ""
echo "🎉 Build process completed!"
echo "📋 Summary:"
echo "   - Debug APK: build/app/outputs/flutter-apk/app-debug.apk"
echo "   - Release APK: build/app/outputs/flutter-apk/app-release.apk (if successful)"
echo ""
echo "🔄 To install on Android device:"
echo "   1. Transfer APK file to your Android device"
echo "   2. Enable 'Unknown Sources' in device settings"
echo "   3. Install the APK file"
echo ""
echo "🚀 Happy Flutter development!"