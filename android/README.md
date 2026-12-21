# Pocket Music Android

Native Android WebView shell for the local Pocket Music player. The HTML, CSS and JavaScript are bundled as app assets; music is selected through Android's system document picker and remains on the device.

Build locally with Java 17 and Gradle 8.9:
`gradle assembleDebug`

The GitHub Actions workflow builds a debug-signed APK and publishes it as a GitHub Release asset. The APK is intended for personal sideload installation; it is not Play Store signed.

The APK release is published automatically after the GitHub Actions build completes.
