import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hymn_book/util/app_dialog.dart';
import 'package:hymn_book/util/pro_upgrade_dialog.dart';

void main() {
  Future<void> pumpAt(WidgetTester tester, Widget dialog,
      {required Size size, double textScale = 1.0}) async {
    tester.view.physicalSize = size;
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);
    addTearDown(tester.view.resetDevicePixelRatio);
    await tester.pumpWidget(MaterialApp(
      builder: (context, child) => MediaQuery(
        data: MediaQuery.of(context).copyWith(textScaler: TextScaler.linear(textScale)),
        child: child!,
      ),
      home: Scaffold(body: Center(child: dialog)),
    ));
    await tester.pump();
  }

  const sizes = [Size(320, 568), Size(360, 640), Size(320, 568)];
  const scales = [1.0, 1.3, 1.5];

  for (var i = 0; i < sizes.length; i++) {
    final size = sizes[i];
    final scale = scales[i];
    testWidgets('Pro dialog actions fit at $size x$scale', (tester) async {
      await pumpAt(tester, const ProUpgradeDialogContent(),
          size: size, textScale: scale);
      expect(tester.takeException(), isNull);
    });

    testWidgets('long price label does not overflow at $size x$scale',
        (tester) async {
      await pumpAt(
        tester,
        AppDialog(
          icon: Icons.star,
          title: 'Upgrade to Pro',
          content: const SizedBox(height: 40),
          actions: [
            TextButton(onPressed: () {}, child: const Text('Restore Purchases')),
            FilledButton.icon(
              onPressed: () {},
              icon: const Icon(Icons.shopping_bag_outlined, size: 18),
              label: const Text('Get Pro (NGN 12,500.00)'),
            ),
          ],
        ),
        size: size,
        textScale: scale,
      );
      expect(tester.takeException(), isNull);
    });
  }
}
