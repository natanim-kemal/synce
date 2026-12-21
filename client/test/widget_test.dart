import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:google_fonts/google_fonts.dart';

import 'package:synce/main.dart';
import 'package:synce/logic/auth_provider.dart';

class _Unauthenticated extends AuthNotifier {
  _Unauthenticated(super.ref);

  @override
  Future<void> checkAuthStatus() async {
    state = const AsyncValue.data(false);
  }
}

void main() {
  setUp(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets('shows the login screen when there is no session', (WidgetTester tester) async {
    await tester.pumpWidget(
      ProviderScope(
        overrides: [authProvider.overrideWith((ref) => _Unauthenticated(ref))],
        child: const SynceApp(),
      ),
    );
    await tester.pump();

    expect(find.text('Continue with Google'), findsOneWidget);
    expect(find.text('Log in'), findsOneWidget);
    expect(find.text('Create an account'), findsOneWidget);
  });
}
