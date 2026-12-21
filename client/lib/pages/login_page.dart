import 'package:dio/dio.dart';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../logic/auth_provider.dart';
import '../widgets/auth_cover.dart';
import 'register_page.dart';

class LoginPage extends ConsumerStatefulWidget {
  const LoginPage({super.key});

  @override
  ConsumerState<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends ConsumerState<LoginPage> {
  final _emailController = TextEditingController();
  final _passwordController = TextEditingController();

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final authState = ref.watch(authProvider);

    return AuthCover(
      form: AuthForm(
        email: _emailController,
        password: _passwordController,
        submitLabel: 'Log in',
        busy: authState.isLoading,
        error: authState.hasError ? _message(authState.error) : null,
        onSubmit: () => ref.read(authProvider.notifier).login(_emailController.text.trim(), _passwordController.text),
        onGoogle: () => _notAvailable(context),
        footer: AuthFooterLink(
          prompt: 'New here?',
          action: 'Create an account',
          onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => const RegisterPage())),
        ),
      ),
    );
  }
}

void _notAvailable(BuildContext context) {
  ScaffoldMessenger.of(context).showSnackBar(
    const SnackBar(content: Text('Google sign-in is not available yet. Use email and password.')),
  );
}

String _message(Object? error) {
  if (error is DioException) return error.message ?? 'Something went wrong';
  return error.toString().replaceFirst('Exception: ', '');
}
