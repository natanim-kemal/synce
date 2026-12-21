import 'package:flutter/material.dart';
import 'icons.dart';
import '../theme.dart';

BoxDecoration sheetDecoration(BuildContext context, {Color? color, double radius = SynceRadius.lg}) {
  final p = SyncePalette.of(context);
  return BoxDecoration(
    color: color ?? p.surface,
    borderRadius: BorderRadius.circular(radius),
    border: Border.all(color: p.hairline),
    boxShadow: [
      BoxShadow(color: p.hairline, offset: const Offset(0, 2), blurRadius: 0),
      BoxShadow(color: p.hairline, offset: const Offset(0, 4), blurRadius: 0, spreadRadius: -1),
    ],
  );
}

class SynceTile extends StatelessWidget {
  final IconData icon;
  final bool blue;
  final double size;

  const SynceTile({super.key, required this.icon, this.blue = false, this.size = 42});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Container(
      width: size,
      height: size,
      decoration: BoxDecoration(
        color: blue ? p.blueTint : p.surface2,
        borderRadius: BorderRadius.circular(size < 40 ? 8 : SynceRadius.sm),
        border: Border.all(color: blue ? Colors.transparent : p.hairline),
      ),
      alignment: Alignment.center,
      child: Icon(icon, size: size * 0.48, color: blue ? p.blueInk : p.ink),
    );
  }
}

class StatusChip extends StatelessWidget {
  final String label;
  final StatusTone tone;

  const StatusChip(this.label, this.tone, {super.key});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final (Color bg, Color border, Color fg) = switch (tone) {
      StatusTone.approved => (p.blueTint, Colors.transparent, p.blueInk),
      StatusTone.pending => (Colors.transparent, p.hairlineStrong, p.inkSoft),
      StatusTone.revoked => (Colors.transparent, Colors.transparent, p.muted),
    };
    return Container(
      height: 22,
      padding: const EdgeInsets.symmetric(horizontal: 9),
      decoration: BoxDecoration(
        color: bg,
        borderRadius: BorderRadius.circular(SynceRadius.pill),
        border: Border.all(color: border),
      ),
      alignment: Alignment.center,
      child: Text(
        label.toUpperCase(),
        style: SynceText.caption(fg).copyWith(
          fontSize: 10.5,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.63,
        ),
      ),
    );
  }
}

enum StatusTone { approved, pending, revoked }

class SynceRow extends StatelessWidget {
  final Widget leading;
  final Widget title;
  final String? subtitle;
  final Widget? trailing;
  final VoidCallback? onTap;
  final EdgeInsetsGeometry padding;
  final double minHeight;

  const SynceRow({
    super.key,
    required this.leading,
    required this.title,
    this.subtitle,
    this.trailing,
    this.onTap,
    this.padding = const EdgeInsets.symmetric(vertical: 10),
    this.minHeight = 64,
  });

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final content = Padding(
      padding: padding,
      child: ConstrainedBox(
        constraints: BoxConstraints(minHeight: minHeight - padding.vertical),
        child: Row(
          children: [
            leading,
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                mainAxisAlignment: MainAxisAlignment.center,
                mainAxisSize: MainAxisSize.min,
                children: [
                  title,
                  if (subtitle != null) ...[
                    const SizedBox(height: 1),
                    Text(
                      subtitle!,
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                      style: SynceText.caption(p.muted),
                    ),
                  ],
                ],
              ),
            ),
            if (trailing != null) ...[const SizedBox(width: 8), trailing!],
          ],
        ),
      ),
    );
    if (onTap == null) return content;
    return InkWell(onTap: onTap, child: content);
  }
}

class RowTitle extends StatelessWidget {
  final String text;
  final List<Widget> after;
  final double size;

  const RowTitle(this.text, {super.key, this.after = const [], this.size = 14.5});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Row(
      children: [
        Flexible(
          child: Text(
            text,
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
            style: SynceText.body(p.ink).copyWith(fontSize: size, fontWeight: FontWeight.w600),
          ),
        ),
        for (final widget in after) ...[const SizedBox(width: 8), widget],
      ],
    );
  }
}

class SectionLabel extends StatelessWidget {
  final String text;
  final EdgeInsetsGeometry padding;

  const SectionLabel(this.text, {super.key, this.padding = const EdgeInsets.only(top: 22, bottom: 10)});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Padding(
      padding: padding,
      child: Text(text, style: SynceText.label(p.ink).copyWith(fontWeight: FontWeight.w600)),
    );
  }
}

class SynceIconButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback? onPressed;
  final String? tooltip;
  final Color? color;

  const SynceIconButton({super.key, required this.icon, this.onPressed, this.tooltip, this.color});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final button = IconButton(
      onPressed: onPressed,
      icon: Icon(icon, size: 22, color: color ?? p.ink),
      style: IconButton.styleFrom(
        minimumSize: const Size(40, 40),
        padding: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
      ),
    );
    return tooltip == null ? button : Tooltip(message: tooltip!, child: button);
  }
}

class SyncePrimaryButton extends StatelessWidget {
  final String label;
  final IconData? icon;
  final VoidCallback? onPressed;
  final bool compact;
  final bool danger;

  const SyncePrimaryButton(
    this.label, {
    super.key,
    this.icon,
    this.onPressed,
    this.compact = false,
    this.danger = false,
  });

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final style = compact
        ? FilledButton.styleFrom(
            minimumSize: const Size(0, 32),
            padding: const EdgeInsets.symmetric(horizontal: 12),
            textStyle: SynceText.label(Colors.white).copyWith(fontSize: 13),
          )
        : null;
    final child = icon == null
        ? Text(label)
        : Row(mainAxisSize: MainAxisSize.min, children: [Icon(icon, size: 18), const SizedBox(width: 8), Text(label)]);
    if (danger) {
      return TextButton(
        onPressed: onPressed,
        style: TextButton.styleFrom(
          foregroundColor: p.danger,
          minimumSize: Size(0, compact ? 32 : 44),
          padding: EdgeInsets.symmetric(horizontal: compact ? 12 : 16),
          textStyle: SynceText.label(p.danger).copyWith(fontSize: compact ? 13 : 14),
        ),
        child: child,
      );
    }
    return FilledButton(onPressed: onPressed, style: style, child: child);
  }
}

class SynceSecondaryButton extends StatelessWidget {
  final String label;
  final IconData? icon;
  final VoidCallback? onPressed;
  final bool compact;

  const SynceSecondaryButton(this.label, {super.key, this.icon, this.onPressed, this.compact = false});

  @override
  Widget build(BuildContext context) {
    return OutlinedButton(
      onPressed: onPressed,
      style: compact
          ? OutlinedButton.styleFrom(
              minimumSize: const Size(0, 32),
              padding: const EdgeInsets.symmetric(horizontal: 12),
              textStyle: SynceText.label(SyncePalette.of(context).ink).copyWith(fontSize: 13),
            )
          : null,
      child: icon == null
          ? Text(label)
          : Row(mainAxisSize: MainAxisSize.min, children: [Icon(icon, size: 18), const SizedBox(width: 8), Text(label)]),
    );
  }
}

class SynceDialog extends StatelessWidget {
  final String title;
  final String? body;
  final Widget? child;
  final List<Widget> actions;

  const SynceDialog({
    super.key,
    required this.title,
    this.body,
    this.child,
    this.actions = const [],
  });

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Dialog(
      insetPadding: const EdgeInsets.symmetric(horizontal: 20),
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 340),
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(title, style: SynceText.title(p.ink)),
              if (body != null) ...[
                const SizedBox(height: 10),
                Text(body!, style: SynceText.body(p.muted).copyWith(fontSize: 13.5)),
              ],
              if (child != null) ...[const SizedBox(height: 16), child!],
              if (actions.isNotEmpty) ...[
                const SizedBox(height: 18),
                Row(mainAxisAlignment: MainAxisAlignment.end, children: [
                  for (var i = 0; i < actions.length; i++) ...[
                    if (i > 0) const SizedBox(width: 8),
                    actions[i],
                  ],
                ]),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class SynceField extends StatelessWidget {
  final TextEditingController? controller;
  final String hint;
  final IconData? icon;
  final bool obscure;
  final bool code;
  final bool dark;
  final String? error;
  final TextInputType? keyboardType;
  final ValueChanged<String>? onSubmitted;
  final Widget? suffix;

  const SynceField({
    super.key,
    this.controller,
    required this.hint,
    this.icon,
    this.obscure = false,
    this.code = false,
    this.dark = false,
    this.error,
    this.keyboardType,
    this.onSubmitted,
    this.suffix,
  });

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final border = OutlineInputBorder(
      borderRadius: BorderRadius.circular(SynceRadius.md),
      borderSide: BorderSide(color: dark ? Colors.white24 : (error != null ? p.danger : p.hairlineStrong)),
    );
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        TextField(
          controller: controller,
          obscureText: obscure,
          keyboardType: keyboardType,
          onSubmitted: onSubmitted,
          textCapitalization: code ? TextCapitalization.characters : TextCapitalization.none,
          style: code
              ? SynceText.mono(dark ? Colors.white : p.ink, size: 16, weight: FontWeight.w600).copyWith(letterSpacing: 3)
              : SynceText.body(dark ? Colors.white : p.ink).copyWith(fontSize: 15),
          decoration: InputDecoration(
            hintText: hint,
            prefixIcon: icon == null ? null : Icon(icon, size: 19),
            suffixIcon: suffix,
            filled: true,
            fillColor: dark ? Colors.white10 : p.surface,
            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
            hintStyle: SynceText.body(dark ? Colors.white54 : p.muted).copyWith(fontSize: 15),
            border: border,
            enabledBorder: border,
            focusedBorder: border.copyWith(borderSide: BorderSide(color: dark ? Colors.white : p.blue)),
            errorBorder: border.copyWith(borderSide: BorderSide(color: p.danger)),
          ),
        ),
        if (error != null) ...[
          const SizedBox(height: 8),
          Text(error!, style: SynceText.caption(p.danger)),
        ],
      ],
    );
  }
}

class ProgressBar extends StatelessWidget {
  final double value;
  final bool complete;

  const ProgressBar({super.key, required this.value, this.complete = false});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Container(
      height: 6,
      decoration: BoxDecoration(color: p.hairline, borderRadius: BorderRadius.circular(SynceRadius.pill)),
      clipBehavior: Clip.antiAlias,
      child: FractionallySizedBox(
        alignment: Alignment.centerLeft,
        widthFactor: value.clamp(0, 1),
        child: Container(color: complete ? p.success : p.blue),
      ),
    );
  }
}

IconData deviceIcon(String platform) => switch (platform.toLowerCase()) {
      'android' => Ph.deviceMobile,
      'windows' => Ph.desktop,
      'linux' => Ph.hardDrives,
      'macos' => Ph.laptop,
      _ => Ph.devices,
    };

String platformLabel(String platform) => switch (platform.toLowerCase()) {
      'android' => 'Android',
      'windows' => 'Windows',
      'linux' => 'Linux',
      'macos' => 'macOS',
      _ => platform,
    };

Future<bool?> showConfirmDialog(
  BuildContext context, {
  required String title,
  required String body,
  required String confirmLabel,
  bool danger = false,
}) {
  final p = SyncePalette.of(context);
  return showDialog<bool>(
    context: context,
    builder: (dialogContext) => SynceDialog(
      title: title,
      body: body,
      actions: [
        TextButton(
          onPressed: () => Navigator.pop(dialogContext, false),
          child: Text('Cancel', style: SynceText.label(p.blueText)),
        ),
        danger
            ? TextButton(
                onPressed: () => Navigator.pop(dialogContext, true),
                style: TextButton.styleFrom(foregroundColor: p.danger),
                child: Text(confirmLabel, style: SynceText.label(p.danger)),
              )
            : FilledButton(
                onPressed: () => Navigator.pop(dialogContext, true),
                child: Text(confirmLabel),
              ),
      ],
    ),
  );
}

String relativeTime(DateTime? time) {
  if (time == null) return 'never';
  final diff = DateTime.now().difference(time);
  if (diff.inSeconds < 45) return 'just now';
  if (diff.inMinutes < 60) return '${diff.inMinutes} min ago';
  if (diff.inHours < 24) return '${diff.inHours} h ago';
  return '${diff.inDays} d ago';
}
