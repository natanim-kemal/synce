import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'logic/auth_provider.dart';
import 'logic/control_providers.dart';
import 'pages/login_page.dart';
import 'shell/app_shell.dart';
import 'theme.dart';

void main() {
  runApp(ProviderScope(child: const SynceApp()));
}

class SynceApp extends ConsumerWidget {
  const SynceApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final authState = ref.watch(authProvider);
    final themeMode = ref.watch(themeModeProvider);

    return MaterialApp(
      title: 'Synce',
      theme: SynceTheme.light(),
      darkTheme: SynceTheme.dark(),
      themeMode: themeMode,
      home: authState.when(
        data: (isAuthenticated) => isAuthenticated ? const AppShell() : const LoginPage(),
        loading: () => Scaffold(
          body: Center(
            child: SizedBox(
              width: 22,
              height: 22,
              child: CircularProgressIndicator(strokeWidth: 2, color: SyncePalette.light.blue),
            ),
          ),
        ),
        error: (err, stack) => const LoginPage(),
      ),
      debugShowCheckedModeBanner: false,
    );
  }
}
