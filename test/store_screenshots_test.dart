// Renders the real app screens for the Google Play listing.
//
// Skipped in normal test runs. Generate with:
//   flutter test test/store_screenshots_test.dart --dart-define=SCREENSHOTS=true \
//     --dart-define=FONT_DIR=<flutter>/bin/cache/artifacts/material_fonts
// Raw captures go to design/store/screenshots/raw/<device>/.
import 'dart:io';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:hymn_book/model/db_helper.dart';
import 'package:hymn_book/model/globals.dart' as globals;
import 'package:hymn_book/state/reading_settings_notifier.dart';
import 'package:hymn_book/util/hymn_details.dart';
import 'package:hymn_book/util/main_details_screen.dart';
import 'package:hymn_book/util/settings.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:sqflite_common_ffi/sqflite_ffi.dart';

const _enabled = bool.fromEnvironment('SCREENSHOTS');
const _fontDir = String.fromEnvironment('FONT_DIR');

class _Device {
  const _Device(this.name, this.size, this.pixelRatio);
  final String name;
  final Size size; // logical pixels
  final double pixelRatio;
}

const _devices = [
  _Device('phone', Size(412, 892), 3),
  _Device('tablet7', Size(600, 960), 2),
  _Device('tablet10', Size(800, 1280), 2),
];

Future<void> _loadFonts() async {
  Future<ByteData> read(String file) async =>
      ByteData.sublistView(File('$_fontDir/$file').readAsBytesSync());
  final roboto = FontLoader('Roboto');
  for (final w in ['thin', 'light', 'regular', 'medium', 'bold', 'black']) {
    roboto.addFont(read('roboto-$w.ttf'));
  }
  await roboto.load();
  await (FontLoader('MaterialIcons')
        ..addFont(read('materialicons-regular.otf')))
      .load();
}

/// Same shell as MyApp in main.dart.
Widget _app(Widget home) {
  return ValueListenableBuilder<ThemeData>(
    valueListenable: globals.appThemeNotifier,
    builder: (context, theme, _) => MaterialApp(
      theme: theme,
      debugShowCheckedModeBanner: false,
      home: home,
    ),
  );
}

/// Lets real async work (sqflite ffi runs in an isolate) finish, then settles.
Future<void> _settle(WidgetTester tester) async {
  for (var i = 0; i < 4; i++) {
    await tester.runAsync(() => Future<void>.delayed(const Duration(milliseconds: 250)));
    await tester.pump(const Duration(milliseconds: 300));
  }
  await tester.pump(const Duration(seconds: 1));
  // Hide the snackbar the in-app-update check shows when its plugin is missing.
  final messenger = find.byType(ScaffoldMessenger);
  if (messenger.evaluate().isNotEmpty) {
    tester.state<ScaffoldMessengerState>(messenger.first).clearSnackBars();
    await tester.pump(const Duration(milliseconds: 400));
  }
  // Platform plugins (audio, wakelock, update checks, firebase) are absent in
  // tests; their async errors are irrelevant to the picture.
  while (tester.takeException() != null) {}
}

final GlobalKey _boundaryKey = GlobalKey();

Future<void> _pumpApp(WidgetTester tester, _Device device, Widget app) async {
  tester.view.physicalSize = device.size * device.pixelRatio;
  tester.view.devicePixelRatio = device.pixelRatio;
  await tester.pumpWidget(RepaintBoundary(key: _boundaryKey, child: app));
  await _settle(tester);
}

Future<void> _save(WidgetTester tester, _Device device, String name) async {
  await tester.runAsync(() async {
    final boundary =
        _boundaryKey.currentContext!.findRenderObject()! as RenderRepaintBoundary;
    final image = await boundary.toImage(pixelRatio: device.pixelRatio);
    final png = await image.toByteData(format: ui.ImageByteFormat.png);
    File('design/store/screenshots/raw/${device.name}/$name.png')
      ..createSync(recursive: true)
      ..writeAsBytesSync(png!.buffer.asUint8List());
  });
}

Future<void> _dispose(WidgetTester tester) async {
  await tester.pumpWidget(const SizedBox());
  while (tester.takeException() != null) {}
}

Future<void> _setTheme({required bool night}) async {
  globals.nightMode = night;
  globals.currentThemeKey = 'classic';
  globals.appThemeNotifier.value = globals.getActiveTheme();
}

void main() {
  setUpAll(() async {
    if (!_enabled) return;
    sqfliteFfiInit();
    databaseFactory = databaseFactoryFfi;
    SharedPreferences.setMockInitialValues({});
    await _loadFonts();
    final messenger = TestDefaultBinaryMessengerBinding.instance.defaultBinaryMessenger;
    // Plugins that have no implementation in the test host.
    for (final name in [
      'xyz.luan/audioplayers',
      'xyz.luan/audioplayers.global',
      'dev.flutter.pigeon.wakelock_plus_platform_interface.WakelockPlusApi.toggle',
      'dev.flutter.pigeon.wakelock_plus_platform_interface.WakelockPlusApi.isEnabled',
    ]) {
      messenger.setMockMethodCallHandler(MethodChannel(name), (call) async => null);
    }
    // Play in-app update check: report "no update available".
    messenger.setMockMethodCallHandler(
      const MethodChannel('de.ffuf.in_app_update/methods'),
      (call) async => <String, dynamic>{
        'updateAvailability': 1,
        'immediateAllowed': false,
        'flexibleAllowed': false,
        'availableVersionCode': null,
        'installStatus': 0,
        'packageName': 'com.hymnestry.sacred_songs_and_solos',
        'clientVersionStalenessDays': null,
        'updatePriority': 0,
      },
    );
    messenger.setMockMethodCallHandler(
      const MethodChannel('plugins.flutter.io/path_provider'),
      (call) async => Directory.systemTemp.path,
    );
    messenger.setMockMethodCallHandler(
      const MethodChannel('dev.fluttercommunity.plus/package_info'),
      (call) async => <String, dynamic>{
        'appName': 'Sacred Songs & Solos',
        'packageName': 'com.hymnestry.sacred_songs_and_solos',
        'version': '1.0.11',
        'buildNumber': '13',
        'buildSignature': '',
      },
    );
  });

  for (final device in _devices) {
    final isTablet = device.name != 'phone';

    testWidgets('store screenshots: ${device.name}', (tester) async {
      // The test binding turns shadows off, which paints elevation as solid black.
      debugDisableShadows = false;
      final db = DatabaseHelper();
      await tester.runAsync(() async {
        await db.getDB;
        globals.defaultHymn = await db.getHymnsList();
        // A few well-known favourites for the Favorite tab.
        for (final id in [1, 6, 12, 25, 40, 58, 77, 103]) {
          await db.setFavorite(id, true);
        }
      });
      await ReadingSettingsNotifier.instance.init(await SharedPreferences.getInstance());
      await _setTheme(night: false);

      // 01 - hymn list (tablet shows list + reading pane)
      await _pumpApp(tester, device, _app(const MasterDetailsScreen()));
      await _save(tester, device, '01_home');

      // 02 - reading screen (tablet: tap hymn 6 in the split view)
      if (isTablet) {
        await tester.tap(find.text('Come, Thou Almighty King').first, warnIfMissed: false);
        await _settle(tester);
        await _save(tester, device, '02_reading');
      }

      // 03 - Favorite tab
      await tester.tap(find.text('Favorite'));
      await _settle(tester);
      await _save(tester, device, '03_favorites');
      await _dispose(tester);

      if (!isTablet) {
        final hymn = await tester.runAsync(() => db.getHymnById(6));
        await _pumpApp(
          tester,
          device,
          _app(HymnDetails(isInTabletLayout: false, hymns: hymn!)),
        );
        await _save(tester, device, '02_reading');
        await _dispose(tester);
      }

      // 04 - night mode reading
      final night = await tester.runAsync(() => db.getHymnById(1));
      await _setTheme(night: true);
      await _pumpApp(
        tester,
        device,
        _app(isTablet
            ? const MasterDetailsScreen()
            : HymnDetails(isInTabletLayout: false, hymns: night!)),
      );
      await _save(tester, device, '04_night');
      await _dispose(tester);
      await _setTheme(night: false);

      // 05 - settings / themes
      await _pumpApp(tester, device, _app(const Settings()));
      await _save(tester, device, '05_settings');
      await _dispose(tester);

      // 06 - sort dialog
      await _pumpApp(tester, device, _app(const MasterDetailsScreen()));
      await tester.tap(find.byIcon(Icons.sort));
      await _settle(tester);
      await _save(tester, device, '06_sort');
      await _dispose(tester);

      // 07 - search
      await _pumpApp(tester, device, _app(const MasterDetailsScreen()));
      await tester.tap(find.byIcon(Icons.search));
      await _settle(tester);
      await tester.enterText(find.byType(TextField).first, 'grace');
      await _settle(tester);
      await _save(tester, device, '07_search');
      await _dispose(tester);

      tester.view.reset();
      debugDisableShadows = true; // the binding verifies this is restored
    }, skip: !_enabled, timeout: const Timeout(Duration(minutes: 5)));
  }
}
