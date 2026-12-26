# Friendra

Friendra is a Flutter mobile app for trusted friends to connect, share
locations with consent, and communicate safely.

## Current features

- Firebase email/password sign-in and account creation
- Persistent Firebase login sessions
- Friend requests with accept, decline, refresh, and remove actions
- Reciprocal connected-friend records
- Opt-in live location sharing with an immediate stop control
- Interactive OpenStreetMap view with friend location markers
- Map pan, pinch zoom, refresh, and recenter controls
- Material 3 navigation for Map, Updates, Chat, Profile, and Friends

Location sharing is off by default. A user must explicitly enable it, grant
device permission, and can stop sharing at any time. Location data is removed
from the user's active location record when sharing is stopped.

## Technology

- Flutter
- Firebase Authentication
- Firebase Realtime Database
- `flutter_map` with OpenStreetMap tiles
- `geolocator`

Planned features include Firebase Storage photo/video updates, Firebase Cloud
Messaging notifications, and Realtime Database chat.

## Firebase setup

This project is configured for the `friendra-9e18b` Firebase project using
FlutterFire-generated platform configuration. Enable Email/Password in:

**Firebase Console > Authentication > Sign-in providers**

Realtime Database rules are stored in [`database.rules.json`](database.rules.json)
and can be deployed with:

```bash
firebase deploy --only database
```

### Privacy rollout

Coordinate the rules deployment with the updated client. Old versions lose
access. Legacy friend lists, connections, requests, directory entries and
locations remain stored but inaccessible to clients. Do not import them as
proof of consent. Users must reconnect and explicitly start sharing again.

- Verify email before sending or accepting an invitation. Signing in with
  an unverified account requests a verification link. Refresh after verification.
- Accepting consumes an invite and creates both private friendsV2 entries
  in one database update. Removing either side deletes both and records
  server timestamps under revokedAt to invalidate outstanding invitations.
  Decline stale invitations and send a fresh request to reconnect.
- Only the owner can write users/{uid}/locationV2. Mutual friends may read
  shared locations. Removal blocks new server reads. Previously downloaded
  coordinates cannot be recalled. The map refreshes every five seconds.

Run node test/privacy.mjs with the Realtime Database emulator listening
on 127.0.0.1 port 19001. This resets only the local demo-friendra namespace.

Do not add service-account keys, private certificates, or other secrets to the
repository. Firebase client configuration is not a service-account credential,
but production deployments should still use the correct Firebase project and
security rules.

## Getting started

Install Flutter and Android tooling, then run:

```bash
flutter pub get
flutter analyze
flutter test
flutter run
```

For Android, the debug APK is generated at:

```text
build/app/outputs/flutter-apk/app-debug.apk
```

Install it on a connected emulator or device with:

```bash
adb install -r build/app/outputs/flutter-apk/app-debug.apk
```

The primary development emulator is `Medium_Phone_API_37.0`. Emulator GPU
context errors are normally Android Emulator rendering issues rather than
Friendra application errors; software rendering or a different AVD can help.