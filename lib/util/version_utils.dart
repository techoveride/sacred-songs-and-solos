/// Returns true when [remote] is a higher semantic version than [current].
/// Ignores build metadata (`+13`) and pre-release suffixes (`-beta`), and
/// compares each dotted segment numerically so `1.10.0` > `1.9.0`.
bool isNewerVersion(String remote, String current) {
  final r = _segments(remote);
  final c = _segments(current);
  if (r.isEmpty || c.isEmpty) return false;
  final length = r.length > c.length ? r.length : c.length;
  for (var i = 0; i < length; i++) {
    final a = i < r.length ? r[i] : 0;
    final b = i < c.length ? c[i] : 0;
    if (a != b) return a > b;
  }
  return false;
}

List<int> _segments(String version) {
  final core = version.trim().split(RegExp(r'[+-]')).first;
  if (core.isEmpty) return const [];
  final parts = core.split('.').map(int.tryParse).toList();
  if (parts.any((p) => p == null)) return const [];
  return parts.cast<int>();
}
