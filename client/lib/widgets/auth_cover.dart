import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';
import 'icons.dart';
import '../theme.dart';
import 'synce_ui.dart';

const _coverColor = Color(0xFF0C0D10);

const _covers = [
  'assets/books/clean-code.webp',
  'assets/books/thinking-fast-and-slow.webp',
  'assets/books/design-patterns.webp',
  'assets/books/deep-work.webp',
  'assets/books/compilers.webp',
  'assets/books/atomic-habits.webp',
  'assets/books/database-systems.webp',
  'assets/books/pragmatic-programmer.webp',
  'assets/books/introduction-to-algorithms.webp',
  'assets/books/computer-networks.webp',
  'assets/books/mythical-man-month.webp',
  'assets/books/art-of-computer-programming.webp',
];

class AuthCover extends StatelessWidget {
  final Widget form;
  final bool showTitle;

  const AuthCover({super.key, required this.form, this.showTitle = true});

  @override
  Widget build(BuildContext context) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    final content = wide
        ? Row(children: [
            Expanded(child: _ArtPane()),
            Expanded(child: _FormPane(form: form)),
          ])
        : Stack(children: [
            Positioned.fill(child: _Collage(columns: 3)),
            Positioned.fill(child: const _Shade()),
            Positioned.fill(
              child: SafeArea(
                child: SingleChildScrollView(
                  child: ConstrainedBox(
                    constraints: BoxConstraints(minHeight: MediaQuery.sizeOf(context).height - MediaQuery.paddingOf(context).vertical),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.end,
                      children: [
                        Padding(
                          padding: const EdgeInsets.fromLTRB(24, 40, 24, 32),
                          child: Column(children: [
                            _Mark(size: 48),
                            const SizedBox(height: 4),
                            const _Brand(),
                            if (showTitle) ...[
                              const SizedBox(height: 14),
                              const _Title(fontSize: 27),
                            ],
                            const SizedBox(height: 18),
                            form,
                          ]),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ]);

    return Scaffold(
      backgroundColor: _coverColor,
      body: SafeArea(child: content),
    );
  }
}

class _ArtPane extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Stack(children: [
      Positioned.fill(child: _Collage(columns: 4)),
      Positioned.fill(child: const _Shade(art: true)),
      Positioned.fill(
        child: Padding(
          padding: const EdgeInsets.all(40),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.end,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              _Mark(size: 48),
              const SizedBox(height: 4),
              const _Brand(alignLeft: true),
              const SizedBox(height: 14),
              const _Title(fontSize: 34, alignLeft: true, maxWidth: 14),
            ],
          ),
        ),
      ),
    ]);
  }
}

class _FormPane extends StatelessWidget {
  final Widget form;

  const _FormPane({required this.form});

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        color: _coverColor,
        border: Border(left: BorderSide(color: Colors.white.withValues(alpha: 0.08))),
      ),
      child: Center(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(48),
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 340),
            child: form,
          ),
        ),
      ),
    );
  }
}

class _Collage extends StatelessWidget {
  final int columns;

  const _Collage({required this.columns});

  @override
  Widget build(BuildContext context) {
    final rows = (_covers.length / columns).ceil();
    return LayoutBuilder(builder: (context, constraints) {
      return Column(
        children: [
          for (var row = 0; row < rows; row++)
            Expanded(
              child: Row(
                children: [
                  for (var col = 0; col < columns; col++)
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.all(5),
                        child: ClipRRect(
                          borderRadius: BorderRadius.circular(2),
                          child: Image.asset(
                            _covers[(row * columns + col) % _covers.length],
                            fit: BoxFit.cover,
                            errorBuilder: (_, __, ___) => const ColoredBox(color: Color(0xFF1B1E23)),
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
        ],
      );
    });
  }
}

class _Shade extends StatelessWidget {
  final bool art;

  const _Shade({this.art = false});

  @override
  Widget build(BuildContext context) {
    return DecoratedBox(
      decoration: BoxDecoration(
        gradient: LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          stops: art ? const [0, 0.4, 0.85] : const [0, 0.3, 0.5, 0.74],
          colors: art
              ? [
                  _coverColor.withValues(alpha: 0.15),
                  _coverColor.withValues(alpha: 0.3),
                  _coverColor.withValues(alpha: 0.95),
                ]
              : [
                  _coverColor.withValues(alpha: 0.12),
                  _coverColor.withValues(alpha: 0.3),
                  _coverColor.withValues(alpha: 0.92),
                  _coverColor,
                ],
        ),
      ),
    );
  }
}

class _Mark extends StatelessWidget {
  final double size;

  const _Mark({required this.size});

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      width: 64,
      height: 64,
      child: Center(
        child: Image.asset(
          'assets/synce-mark.png',
          width: size,
          errorBuilder: (_, __, ___) => Icon(Ph.books, color: Colors.white, size: size * 0.8),
        ),
      ),
    );
  }
}

class _Brand extends StatelessWidget {
  final bool alignLeft;

  const _Brand({this.alignLeft = false});

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: alignLeft ? Alignment.centerLeft : Alignment.center,
      child: Text(
        'Synce',
        style: SynceText.label(Colors.white).copyWith(fontSize: 15, fontWeight: FontWeight.w700, letterSpacing: 0.3),
      ),
    );
  }
}

class _Title extends StatelessWidget {
  final double fontSize;
  final bool alignLeft;
  final int maxWidth;

  const _Title({required this.fontSize, this.alignLeft = false, this.maxWidth = 20});

  @override
  Widget build(BuildContext context) {
    return Align(
      alignment: alignLeft ? Alignment.centerLeft : Alignment.center,
      child: ConstrainedBox(
        constraints: BoxConstraints(maxWidth: maxWidth * fontSize * 0.6),
        child: Text(
          'Every paper, on every device.',
          textAlign: alignLeft ? TextAlign.left : TextAlign.center,
          style: SynceText.heading(Colors.white).copyWith(fontSize: fontSize, height: 1.15, fontWeight: FontWeight.w700),
        ),
      ),
    );
  }
}

class AuthForm extends StatelessWidget {
  final TextEditingController email;
  final TextEditingController password;
  final String submitLabel;
  final bool busy;
  final String? error;
  final String? passwordError;
  final String? passwordHelper;
  final VoidCallback onSubmit;
  final VoidCallback onGoogle;
  final Widget footer;

  const AuthForm({
    super.key,
    required this.email,
    required this.password,
    required this.submitLabel,
    required this.busy,
    required this.onSubmit,
    required this.onGoogle,
    required this.footer,
    this.error,
    this.passwordError,
    this.passwordHelper,
  });

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return AutofillGroup(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          SizedBox(
            height: 48,
            child: FilledButton(
              onPressed: busy ? null : onGoogle,
              style: FilledButton.styleFrom(
                backgroundColor: Colors.white,
                foregroundColor: const Color(0xFF15171A),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
                textStyle: SynceText.label(const Color(0xFF15171A)).copyWith(fontSize: 14),
              ),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                SvgPicture.asset('assets/google-g.svg', width: 19, height: 19),
                const SizedBox(width: 8),
                const Text('Continue with Google'),
              ]),
            ),
          ),
          Padding(
            padding: const EdgeInsets.symmetric(vertical: 12),
            child: Row(children: [
              Expanded(child: Divider(color: Colors.white.withValues(alpha: 0.14))),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 10),
                child: Text('or with email',
                    style: SynceText.caption(Colors.white.withValues(alpha: 0.5)).copyWith(fontSize: 11.5)),
              ),
              Expanded(child: Divider(color: Colors.white.withValues(alpha: 0.14))),
            ]),
          ),
          SynceField(
            controller: email,
            hint: 'Email',
            icon: Ph.envelopeSimple,
            dark: true,
            keyboardType: TextInputType.emailAddress,
          ),
          const SizedBox(height: 10),
          SynceField(
            controller: password,
            hint: 'Password',
            icon: Ph.lockKey,
            dark: true,
            obscure: true,
            onSubmitted: (_) => onSubmit(),
          ),
          if (passwordError != null) ...[
            const SizedBox(height: 8),
            Text(passwordError!, style: SynceText.caption(p.danger)),
          ] else if (passwordHelper != null) ...[
            const SizedBox(height: 8),
            Text(passwordHelper!, style: SynceText.caption(Colors.white.withValues(alpha: 0.45))),
          ],
          if (error != null) ...[
            const SizedBox(height: 10),
            Text(error!, style: SynceText.caption(p.danger)),
          ],
          const SizedBox(height: 14),
          SizedBox(
            height: 48,
            child: FilledButton(
              onPressed: busy ? null : onSubmit,
              child: busy
                  ? const SizedBox(width: 18, height: 18, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
                  : Text(submitLabel),
            ),
          ),
          const SizedBox(height: 12),
          footer,
        ],
      ),
    );
  }
}

class AuthFooterLink extends StatelessWidget {
  final String prompt;
  final String action;
  final VoidCallback onTap;

  const AuthFooterLink({super.key, required this.prompt, required this.action, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Row(mainAxisAlignment: MainAxisAlignment.center, children: [
      Text(prompt, style: SynceText.caption(Colors.white.withValues(alpha: 0.6)).copyWith(fontSize: 12)),
      const SizedBox(width: 4),
      GestureDetector(
        onTap: onTap,
        child: Text(action,
            style: SynceText.caption(Colors.white).copyWith(fontSize: 12, fontWeight: FontWeight.w600)),
      ),
    ]);
  }
}
