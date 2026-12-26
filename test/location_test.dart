import 'dart:async';

import 'package:flutter/material.dart';
import 'package:flutter_map/flutter_map.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:friendra/main.dart';

class _Locations extends LocalFriendsService {
  Future<List<FriendLocation>> response = Future.value([]);

  @override
  Future<List<FriendLocation>> loadFriendLocations() => response;
}

void main() {
  testWidgets('a delayed refresh cannot restore a removed friend',
      (tester) async {
    const friend = Friend(
      name: 'Alice',
      email: 'alice@example.com',
      status: 'Connected',
      color: Colors.blue,
    );
    const active = FriendLocation(
      friend: friend,
      latitude: 1,
      longitude: 2,
      isSharing: true,
    );
    const paused = FriendLocation(
      friend: friend,
      latitude: null,
      longitude: null,
      isSharing: false,
    );
    final service = _Locations()..response = Future.value([active]);
    await tester.pumpWidget(MaterialApp(
      home: FriendraHome(friendsService: service, onSignOut: () {}),
    ));
    await tester.pumpAndSettle();
    int markers() =>
        tester.widget<MarkerLayer>(find.byType(MarkerLayer)).markers.length;
    expect(markers(), 1);

    Future<void> refresh(Future<List<FriendLocation>> response) async {
      service.response = response;
      await tester.pump(const Duration(seconds: 5));
      await tester.pump();
    }

    await refresh(Future.value([paused]));
    expect(markers(), 0);
    await refresh(Future.value([active]));
    expect(markers(), 1);
    final slow = Completer<List<FriendLocation>>();
    await refresh(slow.future);
    await refresh(Future.value([]));
    expect(markers(), 0);
    slow.complete([active]);
    await tester.pump();
    await tester.pump();
    expect(markers(), 0);
    expect(find.text('Alice'), findsNothing);
  });
}
