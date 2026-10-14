import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:google_mobile_ads/google_mobile_ads.dart';
import '../state/purchase_notifier.dart';
import 'ad_helper.dart';

/// Anchored adaptive banner sized to the width of the pane it is placed in
/// (not the whole screen), so it also fits split/tablet layouts.
class AnchoredAdaptiveAd extends StatefulWidget {
  const AnchoredAdaptiveAd({Key? key}) : super(key: key);

  @override
  State<AnchoredAdaptiveAd> createState() => _AnchoredAdaptiveAdState();
}

class _AnchoredAdaptiveAdState extends State<AnchoredAdaptiveAd> {
  BannerAd? _ad;
  bool _isLoaded = false;
  int? _loadedWidth;
  int? _loadingWidth;

  bool get _isMobile => !kIsWeb && (Platform.isAndroid || Platform.isIOS);

  @override
  void dispose() {
    _ad?.dispose();
    _ad = null;
    super.dispose();
  }

  void _releaseAd() {
    _ad?.dispose();
    _ad = null;
    _isLoaded = false;
    _loadedWidth = null;
  }

  /// Loads a banner sized for [width], replacing any existing one.
  Future<void> _loadAd(int width) async {
    if (!_isMobile || width <= 0 || PurchaseNotifier.instance.isPro) return;
    if (_loadingWidth == width || _loadedWidth == width) return;
    _loadingWidth = width;

    final AnchoredAdaptiveBannerAdSize? size =
        await AdSize.getAnchoredAdaptiveBannerAdSize(
            MediaQuery.orientationOf(context), width);
    if (!mounted || _loadingWidth != width) return;
    if (size == null) {
      debugPrint('Unable to get height of anchored banner.');
      _loadingWidth = null;
      return;
    }

    _releaseAd();
    if (mounted) setState(() {});

    final ad = BannerAd(
      adUnitId: AdHelper.bannerAdUnitId,
      size: size,
      request: const AdRequest(nonPersonalizedAds: true),
      listener: BannerAdListener(
        onAdLoaded: (Ad loaded) {
          if (!mounted || _ad != loaded) {
            loaded.dispose();
            return;
          }
          setState(() {
            _isLoaded = true;
            _loadedWidth = width;
            _loadingWidth = null;
          });
        },
        onAdFailedToLoad: (Ad failed, LoadAdError error) {
          debugPrint('Anchored adaptive banner failedToLoad: $error');
          failed.dispose();
          if (_ad == failed) _ad = null;
          _loadingWidth = null;
        },
      ),
    );
    _ad = ad;
    await ad.load();
  }

  @override
  Widget build(BuildContext context) {
    if (!_isMobile) return const SizedBox.shrink();

    return ListenableBuilder(
      listenable: PurchaseNotifier.instance,
      builder: (context, _) {
        if (PurchaseNotifier.instance.isPro) {
          if (_ad != null) {
            WidgetsBinding.instance.addPostFrameCallback((_) {
              if (mounted) setState(_releaseAd);
            });
          }
          return const SizedBox.shrink();
        }
        return LayoutBuilder(
          builder: (context, constraints) {
            final width = constraints.maxWidth.isFinite
                ? constraints.maxWidth.truncate()
                : MediaQuery.sizeOf(context).width.truncate();
            // Reload when the pane width (rotation, split view) changes.
            if (_loadedWidth != width && _loadingWidth != width) {
              WidgetsBinding.instance
                  .addPostFrameCallback((_) => _loadAd(width));
            }
            final ad = _ad;
            if (!_isLoaded || ad == null) return const SizedBox.shrink();
            return SizedBox(
              width: ad.size.width.toDouble(),
              height: ad.size.height.toDouble() + 4,
              child: Align(
                alignment: Alignment.topCenter,
                child: AdWidget(ad: ad),
              ),
            );
          },
        );
      },
    );
  }
}
