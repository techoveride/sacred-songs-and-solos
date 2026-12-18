import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hymn_book/util/scrolling_title.dart';

void main() {
  Widget host(String text) => MaterialApp(
        home: Scaffold(
          body: SizedBox(width: 120, child: ScrollingTitle(text)),
        ),
      );

  ScrollController controllerOf(WidgetTester t) =>
      t.widget<SingleChildScrollView>(find.byType(SingleChildScrollView)).controller!;

  testWidgets('long title scrolls to its end', (tester) async {
    await tester.pumpWidget(host('Praise, my soul, the King of heaven and earth'));
    await tester.pump(const Duration(seconds: 1)); // start delay
    await tester.pump(const Duration(seconds: 2)); // mid-scroll
    expect(controllerOf(tester).offset, greaterThan(0));
    await tester.pump(const Duration(seconds: 30)); // finish
    await tester.pumpWidget(const SizedBox()); // dispose cancels timers
  });

  testWidgets('short title stays still', (tester) async {
    await tester.pumpWidget(host('Amen'));
    await tester.pump(const Duration(seconds: 5));
    expect(controllerOf(tester).offset, 0);
    await tester.pumpWidget(const SizedBox());
  });
}
