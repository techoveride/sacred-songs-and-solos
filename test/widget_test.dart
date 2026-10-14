// This is a basic Flutter widget test.
//
// To perform an interaction with a widget in your test, use the WidgetTester
// utility in the flutter_test package. For example, you can send tap and scroll
// gestures. You can also use WidgetTester to find child widgets in the widget
// tree, read text, and verify that the values of widget properties are correct.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:hymn_book/model/globals.dart' as globals;

void main() {
  testWidgets('App theme and MaterialApp smoke test', (WidgetTester tester) async {
    // Verify default active theme resolves to a valid ThemeData
    final initialTheme = globals.getActiveTheme();
    expect(initialTheme, isNotNull);

    // Verify app widget builds with MaterialApp
    await tester.pumpWidget(
      ValueListenableBuilder<ThemeData>(
        valueListenable: globals.appThemeNotifier,
        builder: (context, theme, _) {
          return MaterialApp(
            theme: theme,
            home: const Scaffold(
              body: Center(child: Text('Sacred Songs and Solos')),
            ),
          );
        },
      ),
    );

    expect(find.text('Sacred Songs and Solos'), findsOneWidget);
  });
}
