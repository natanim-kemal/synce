import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../logic/auth_provider.dart';
import '../widgets/auth_cover.dart';

class RegisterPage extends ConsumerStatefulWidget {
  const RegisterPage({super.key});

  @override
  ConsumerState<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends ConsumerState<RegisterPage> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  Future<void> _register() async {
    try {
      await ref.read(authProvider.notifier).register(_emailController.text.trim(), _passwordController.text);
      if (mounted) Navigator.of(context).popUntil((route) => route.isFirst);
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    return AuthCover(
      form: AuthForm(
        email: _emailController,
        password: _passwordController,
        submitLabel: 'Create account',
        busy: authState.isLoading,
        error: authState.hasError ? _message(authState.error) : null,
        onSubmit: _register,
        onGoogle: () => _notAvailable(context),
        footer: AuthFooterLink(
          prompt: 'Already have an account?',
          action: 'Log in',
          onTap: () => Navigator.of(context).pop(),
        ),
      ),
    );
  }
}

void _notAvailable(BuildContext context) {
  ScaffoldMessenger.of(context).showSnackBar(
    const SnackBar(content: Text('Google sign-up is not available yet. Use email and password.')),
  );
}

String _message(Object? error) {
  if (error is DioException) return error.message ?? 'Something went wrong';
  return error.toString().replaceFirst('Exception: ', '');
}
