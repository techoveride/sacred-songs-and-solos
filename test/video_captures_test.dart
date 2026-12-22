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
import 'package:hymn_book/model/hymn.dart';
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
    File('design/video/raw/$name.png')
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
    for (final name in [
      'xyz.luan/audioplayers',
      'xyz.luan/audioplayers.global',
      'dev.flutter.pigeon.wakelock_plus_platform_interface.WakelockPlusApi.toggle',
      'dev.flutter.pigeon.wakelock_plus_platform_interface.WakelockPlusApi.isEnabled',
    ]) {
      messenger.setMockMethodCallHandler(MethodChannel(name), (call) async => null);
    }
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
  });

  testWidgets('video captures', (tester) async {
    debugDisableShadows = false;
    final db = DatabaseHelper();
    await tester.runAsync(() async {
      await db.getDB;
      globals.defaultHymn = await db.getHymnsList();
      for (final id in [1, 6, 12, 25, 40, 58, 77, 103]) {
        await db.setFavorite(id, true);
      }
      await db.setFavorite(2, false);
    });
    await ReadingSettingsNotifier.instance.init(await SharedPreferences.getInstance());
    await _setTheme(night: false);

    // Phone at 2x. Normal screens 412x892, tall pages for smooth scrolling.
    const phone = _Device('phone', Size(412, 892), 2);
    const tallList = _Device('phone', Size(412, 3400), 2);
    const tallReading = _Device('phone', Size(412, 2300), 2);

    await _pumpApp(tester, tallList, _app(const MasterDetailsScreen()));
    await _save(tester, tallList, 'list_tall');
    await _dispose(tester);

    Future<Hymns> hymn(int id) async => (await tester.runAsync(() => db.getHymnById(id)))!;

    final h1 = await hymn(1);
    final h2 = await hymn(2);
    await _pumpApp(tester, tallReading, _app(HymnDetails(isInTabletLayout: false, hymns: h1)));
    await _save(tester, tallReading, 'reading_tall');
    await _dispose(tester);

    await _pumpApp(tester, phone, _app(HymnDetails(isInTabletLayout: false, hymns: h1)));
    await _save(tester, phone, 'reading_h1_light');
    await _dispose(tester);

    await _pumpApp(tester, phone, _app(HymnDetails(isInTabletLayout: false, hymns: h2)));
    await _save(tester, phone, 'reading_h2_notfav');
    await _dispose(tester);

    final h2fav = await tester.runAsync(() async {
      await db.setFavorite(2, true);
      return db.getHymnById(2);
    });
    await _pumpApp(tester, phone, _app(HymnDetails(isInTabletLayout: false, hymns: h2fav!)));
    await _save(tester, phone, 'reading_h2_fav');
    await _dispose(tester);

    await _setTheme(night: true);
    await _pumpApp(tester, phone, _app(HymnDetails(isInTabletLayout: false, hymns: h1)));
    await _save(tester, phone, 'reading_h1_night');
    await _dispose(tester);
    await _setTheme(night: false);

    // Search typing steps.
    await _pumpApp(tester, phone, _app(const MasterDetailsScreen()));
    await _save(tester, phone, 'home');
    await tester.tap(find.byIcon(Icons.search));
    await _settle(tester);
    await _save(tester, phone, 'search_empty');
    for (final q in ['g', 'gr', 'gra', 'grace']) {
      await tester.enterText(find.byType(TextField).first, q);
      await _settle(tester);
      await _save(tester, phone, 'search_$q');
    }
    await _dispose(tester);

    // Favorites tab and sort dialog.
    await _pumpApp(tester, phone, _app(const MasterDetailsScreen()));
    await tester.tap(find.text('Favorite'));
    await _settle(tester);
    await _save(tester, phone, 'favorites');
    await tester.tap(find.text('All'));
    await _settle(tester);
    await tester.tap(find.byIcon(Icons.sort));
    await _settle(tester);
    await _save(tester, phone, 'sort');
    await _dispose(tester);

    // Tablet split view (10").
    const tablet = _Device('tablet', Size(800, 1280), 2);
    await _pumpApp(tester, tablet, _app(const MasterDetailsScreen()));
    await tester.tap(find.text('Come, Thou Almighty King').first, warnIfMissed: false);
    await _settle(tester);
    await _save(tester, tablet, 'tablet');
    await _dispose(tester);

    tester.view.reset();
    debugDisableShadows = true;
  }, skip: !_enabled, timeout: const Timeout(Duration(minutes: 8)));
}
