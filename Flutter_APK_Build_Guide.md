# Flutter APK Build Guide

## Overview
This guide will help you build Android APK files from your Flutter project. Here's what we've set up and the complete process.

## Current Setup Status ✅
- **Flutter SDK**: Installed at `/opt/flutter/bin/flutter` (version 3.24.5)
- **Java JDK**: Installed OpenJDK 17 (required for Android builds)
- **Android SDK**: Partially installed at `/opt/android-sdk`
- **Sample Flutter Project**: Created at `/workspace/my_flutter_app`

## Step-by-Step Guide

### 1. Prerequisites
Before building APKs, ensure you have:
- Flutter SDK installed
- Java JDK 17 or later
- Android SDK with required components
- A Flutter project

### 2. Setting Up Flutter Environment

```bash
# Add Flutter to PATH
export PATH="$PATH:/opt/flutter/bin"

# Check Flutter installation
flutter --version
```

### 3. Setting Up Android SDK

```bash
# Set Android SDK environment variables
export ANDROID_HOME=/opt/android-sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# Accept Android SDK licenses
cd /opt/android-sdk/cmdline-tools/latest/bin
yes | ./sdkmanager --licenses

# Install required SDK components
./sdkmanager --install "platform-tools" "platforms;android-33" "build-tools;33.0.0"
```

### 4. Configure Flutter for Android

```bash
# Configure Flutter to use Android SDK
flutter config --android-sdk /opt/android-sdk

# Check Flutter configuration
flutter doctor
```

### 5. Building APK

Navigate to your Flutter project directory and build the APK:

```bash
cd /workspace/my_flutter_app

# Build debug APK (faster, for testing)
flutter build apk --debug

# Build release APK (optimized for distribution)
flutter build apk --release

# Build APK for specific architecture
flutter build apk --target-platform android-arm64
```

### 6. APK Location

Once built successfully, your APK files will be located at:
- **Debug APK**: `build/app/outputs/flutter-apk/app-debug.apk`
- **Release APK**: `build/app/outputs/flutter-apk/app-release.apk`

## Common Issues and Solutions

### Issue 1: "No Android SDK found"
**Solution**: Ensure ANDROID_HOME is properly set:
```bash
export ANDROID_HOME=/opt/android-sdk
flutter config --android-sdk /opt/android-sdk
```

### Issue 2: "Android licenses not accepted"
**Solution**: Accept all licenses:
```bash
cd /opt/android-sdk/cmdline-tools/latest/bin
yes | ./sdkmanager --licenses
```

### Issue 3: "Gradle build failed"
**Solution**: Update Gradle wrapper:
```bash
cd android
./gradlew wrapper --gradle-version=8.7
```

### Issue 4: Java version conflicts
**Solution**: Use Java 17 which is compatible with modern Flutter:
```bash
java -version  # Should show Java 17
```

## Complete Build Command

Here's the complete command to build your APK:

```bash
#!/bin/bash
# Set environment variables
export ANDROID_HOME=/opt/android-sdk
export PATH=$PATH:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools

# Navigate to Flutter project
cd /workspace/my_flutter_app

# Build APK
flutter build apk --release
```

## Testing Your APK

1. **Install on Android device**: Transfer the APK file to your Android device and install it
2. **Use Android emulator**: 
   ```bash
   flutter run
   ```
3. **Test on physical device**:
   ```bash
   flutter install
   ```

## Next Steps

1. **Complete Android SDK installation** (if not finished)
2. **Run `flutter doctor`** to check for any remaining issues
3. **Build your APK** using the commands above
4. **Test the APK** on an Android device

## Project Structure

Your Flutter project should have this structure:
```
my_flutter_app/
├── android/           # Android-specific files
├── lib/
│   └── main.dart     # Main Flutter app code
├── pubspec.yaml      # Flutter dependencies
└── build/
    └── app/
        └── outputs/
            └── flutter-apk/
                ├── app-debug.apk
                └── app-release.apk
```

## Additional Tips

- Use `flutter clean` before building if you encounter issues
- Check `flutter doctor` regularly to ensure proper setup
- Debug APKs are larger but faster to build
- Release APKs are optimized and smaller for distribution
- Always test your APK on real devices before distribution

## Troubleshooting Commands

```bash
# Check Flutter setup
flutter doctor -v

# Clean build cache
flutter clean

# Get project dependencies
flutter pub get

# Check Android SDK components
sdkmanager --list

# Update Flutter
flutter upgrade
```

## Current Status
We have successfully:
- ✅ Installed Flutter SDK
- ✅ Installed Java JDK 17
- ✅ Downloaded Android SDK
- ✅ Created sample Flutter project
- ✅ Accepted Android SDK licenses
- ⏳ **Next**: Complete Android SDK component installation

**To continue**: Run the Android SDK installation commands above to complete the setup, then build your APK!