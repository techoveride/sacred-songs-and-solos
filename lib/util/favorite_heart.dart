import 'package:flutter/material.dart';

/// Filled red heart with a white outline so it stays visible on red
/// (or any coloured) backgrounds such as the red theme's app bar.
class FavoriteHeart extends StatelessWidget {
  const FavoriteHeart({super.key, this.size = 24, this.outline = 2});

  final double size;
  final double outline;

  @override
  Widget build(BuildContext context) {
    final outer = size + outline * 2;
    return SizedBox(
      width: outer,
      height: outer,
      child: Stack(
        alignment: Alignment.center,
        children: [
          Icon(Icons.favorite, size: outer, color: Colors.white),
          Icon(Icons.favorite, size: size, color: Colors.redAccent),
        ],
      ),
    );
  }
}
