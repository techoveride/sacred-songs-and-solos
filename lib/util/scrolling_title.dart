import 'dart:async';

import 'package:flutter/material.dart';

/// One-line title that scrolls sideways when it is too long to fit, so the
/// full text can be read. Short titles stay still.
class ScrollingTitle extends StatefulWidget {
  const ScrollingTitle(this.text, {super.key});

  final String text;

  @override
  State<ScrollingTitle> createState() => _ScrollingTitleState();
}

class _ScrollingTitleState extends State<ScrollingTitle> {
  static const _pause = Duration(seconds: 1);
  static const _msPerPixel = 25;

  final _controller = ScrollController();
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _schedule();
  }

  @override
  void didUpdateWidget(ScrollingTitle old) {
    super.didUpdateWidget(old);
    if (old.text != widget.text) {
      if (_controller.hasClients) _controller.jumpTo(0);
      _schedule();
    }
  }

  void _schedule() {
    _timer?.cancel();
    _timer = Timer(_pause, _scroll);
  }

  Future<void> _scroll() async {
    if (!mounted || !_controller.hasClients) return;
    final max = _controller.position.maxScrollExtent;
    if (max <= 0) return; // fits: nothing to scroll
    await _controller.animateTo(
      max,
      duration: Duration(milliseconds: (max * _msPerPixel).round()),
      curve: Curves.linear,
    );
    if (!mounted) return;
    _timer = Timer(_pause, () {
      if (!mounted || !_controller.hasClients) return;
      _controller.jumpTo(0);
      _schedule();
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      controller: _controller,
      scrollDirection: Axis.horizontal,
      child: Text(widget.text, maxLines: 1, softWrap: false),
    );
  }
}
