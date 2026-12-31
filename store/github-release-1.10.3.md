# Shikai v1.10.3

Android version code 16. The launcher icon is the normal Shikai mark again.

## What's new

- **Normal launcher icon.** The Christmas Santa hat icon is gone.
- **Snowfall and Santa hats** are gone.
- **Rotate an access token** in Settings without removing the old one first.
- **About** links Terms of Service next to Privacy Policy.
- **Sign-out** names what leaves the device.
- **Token fields** stay usable when empty, explain a missing token, and can show or hide the pasted value.
- **Settings** no longer shows the development test-alert row now that notification alerts are in production.
- **Release builds** no longer declare the overlay permission.

## Install

- Google Play: https://play.google.com/store/apps/details?id=com.atharvdange618.Shikai
- GitHub APKs: attach the per-ABI release APKs from `npm run android:assemble` after `npx expo prebuild --clean`. GitHub APK installs do not receive OTA updates. Install the matching APK over the current one.
