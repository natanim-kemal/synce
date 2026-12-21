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
  String? _passwordError;

  @override
  void dispose() {
    _emailController.dispose();
    _passwordController.dispose();
    super.dispose();
  }

  static String? _passwordProblem(String password) {
    final problems = <String>[];
    if (password.length < 10) problems.add('at least 10 characters');
    if (!RegExp(r'[a-z]').hasMatch(password)) problems.add('a lowercase letter');
    if (!RegExp(r'[A-Z]').hasMatch(password)) problems.add('an uppercase letter');
    if (!RegExp(r'\d').hasMatch(password)) problems.add('a number');
    if (!RegExp(r'[^A-Za-z0-9]').hasMatch(password)) problems.add('a symbol');
    if (problems.isEmpty) return null;
    return 'Password needs ${problems.join(', ')}.';
  }

  Future<void> _register() async {
    final problem = _passwordProblem(_passwordController.text);
    setState(() => _passwordError = problem);
    if (problem != null) return;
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
        passwordError: _passwordError,
        passwordHelper: '10+ characters with upper, lower, number and symbol.',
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
