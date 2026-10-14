import 'package:flutter_test/flutter_test.dart';
import 'package:hymn_book/util/version_utils.dart';

void main() {
  test('compares segments numerically', () {
    expect(isNewerVersion('1.10.0', '1.9.0'), isTrue);
    expect(isNewerVersion('1.2.2', '1.2.1'), isTrue);
    expect(isNewerVersion('2.0', '1.9.9'), isTrue);
  });
  test('equal or older is not newer', () {
    expect(isNewerVersion('1.2.1', '1.2.1'), isFalse);
    expect(isNewerVersion('1.2.1+14', '1.2.1+13'), isFalse);
    expect(isNewerVersion('1.9.0', '1.10.0'), isFalse);
  });
  test('invalid input is never newer', () {
    expect(isNewerVersion('', '1.0.0'), isFalse);
    expect(isNewerVersion('abc', '1.0.0'), isFalse);
  });
}
