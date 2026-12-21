import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

@immutable
class SyncePalette extends ThemeExtension<SyncePalette> {
  final Color paper;
  final Color surface;
  final Color surface2;
  final Color ink;
  final Color inkSoft;
  final Color muted;
  final Color hairline;
  final Color hairlineStrong;
  final Color blue;
  final Color blueText;
  final Color blueInk;
  final Color blueTint;
  final Color success;
  final Color successTint;
  final Color danger;
  final Color dangerTint;
  final Color warn;

  const SyncePalette({
    required this.paper,
    required this.surface,
    required this.surface2,
    required this.ink,
    required this.inkSoft,
    required this.muted,
    required this.hairline,
    required this.hairlineStrong,
    required this.blue,
    required this.blueText,
    required this.blueInk,
    required this.blueTint,
    required this.success,
    required this.successTint,
    required this.danger,
    required this.dangerTint,
    required this.warn,
  });

  static const light = SyncePalette(
    paper: Color(0xFFF6F4EE),
    surface: Color(0xFFFFFFFF),
    surface2: Color(0xFFFBFAF6),
    ink: Color(0xFF15171A),
    inkSoft: Color(0xFF43464B),
    muted: Color(0xFF7C786F),
    hairline: Color(0xFFE7E2D7),
    hairlineStrong: Color(0xFFD7D1C4),
    blue: Color(0xFF1D4ED8),
    blueText: Color(0xFF1D4ED8),
    blueInk: Color(0xFF12328F),
    blueTint: Color(0xFFE9EDFB),
    success: Color(0xFF2E7D32),
    successTint: Color(0xFFE8F2E6),
    danger: Color(0xFFB3261E),
    dangerTint: Color(0xFFFBEAEA),
    warn: Color(0xFF8A5A00),
  );

  static const dark = SyncePalette(
    paper: Color(0xFF121417),
    surface: Color(0xFF1A1D21),
    surface2: Color(0xFF202329),
    ink: Color(0xFFF1EFE9),
    inkSoft: Color(0xFFC8C6C0),
    muted: Color(0xFF9B978E),
    hairline: Color(0xFF2A2E34),
    hairlineStrong: Color(0xFF3A3F46),
    blue: Color(0xFF2F5BEA),
    blueText: Color(0xFF8AA4FF),
    blueInk: Color(0xFFB9C8FF),
    blueTint: Color(0x264C6CFF),
    success: Color(0xFF8FD18D),
    successTint: Color(0xFF1E2B1E),
    danger: Color(0xFFF2998F),
    dangerTint: Color(0xFF321B19),
    warn: Color(0xFFE0B25E),
  );

  static SyncePalette of(BuildContext context) =>
      Theme.of(context).extension<SyncePalette>() ?? light;

  @override
  SyncePalette copyWith({
    Color? paper,
    Color? surface,
    Color? surface2,
    Color? ink,
    Color? inkSoft,
    Color? muted,
    Color? hairline,
    Color? hairlineStrong,
    Color? blue,
    Color? blueText,
    Color? blueInk,
    Color? blueTint,
    Color? success,
    Color? successTint,
    Color? danger,
    Color? dangerTint,
    Color? warn,
  }) {
    return SyncePalette(
      paper: paper ?? this.paper,
      surface: surface ?? this.surface,
      surface2: surface2 ?? this.surface2,
      ink: ink ?? this.ink,
      inkSoft: inkSoft ?? this.inkSoft,
      muted: muted ?? this.muted,
      hairline: hairline ?? this.hairline,
      hairlineStrong: hairlineStrong ?? this.hairlineStrong,
      blue: blue ?? this.blue,
      blueText: blueText ?? this.blueText,
      blueInk: blueInk ?? this.blueInk,
      blueTint: blueTint ?? this.blueTint,
      success: success ?? this.success,
      successTint: successTint ?? this.successTint,
      danger: danger ?? this.danger,
      dangerTint: dangerTint ?? this.dangerTint,
      warn: warn ?? this.warn,
    );
  }

  @override
  SyncePalette lerp(ThemeExtension<SyncePalette>? other, double t) {
    if (other is! SyncePalette) return this;
    return SyncePalette(
      paper: Color.lerp(paper, other.paper, t)!,
      surface: Color.lerp(surface, other.surface, t)!,
      surface2: Color.lerp(surface2, other.surface2, t)!,
      ink: Color.lerp(ink, other.ink, t)!,
      inkSoft: Color.lerp(inkSoft, other.inkSoft, t)!,
      muted: Color.lerp(muted, other.muted, t)!,
      hairline: Color.lerp(hairline, other.hairline, t)!,
      hairlineStrong: Color.lerp(hairlineStrong, other.hairlineStrong, t)!,
      blue: Color.lerp(blue, other.blue, t)!,
      blueText: Color.lerp(blueText, other.blueText, t)!,
      blueInk: Color.lerp(blueInk, other.blueInk, t)!,
      blueTint: Color.lerp(blueTint, other.blueTint, t)!,
      success: Color.lerp(success, other.success, t)!,
      successTint: Color.lerp(successTint, other.successTint, t)!,
      danger: Color.lerp(danger, other.danger, t)!,
      dangerTint: Color.lerp(dangerTint, other.dangerTint, t)!,
      warn: Color.lerp(warn, other.warn, t)!,
    );
  }
}

class SynceRadius {
  static const xs = 6.0;
  static const sm = 10.0;
  static const md = 12.0;
  static const lg = 16.0;
  static const xl = 20.0;
  static const pill = 999.0;
}

class SynceSpace {
  static const x1 = 4.0;
  static const x2 = 8.0;
  static const x3 = 12.0;
  static const x4 = 16.0;
  static const x6 = 24.0;
  static const x8 = 32.0;
  static const x12 = 48.0;
}

class SynceText {
  static TextStyle display(Color color) => GoogleFonts.onest(
        fontSize: 32,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.8,
        color: color,
        height: 1.1,
      );

  static TextStyle heading(Color color) => GoogleFonts.onest(
        fontSize: 24,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.48,
        color: color,
        height: 1.15,
      );

  static TextStyle title(Color color) => GoogleFonts.onest(
        fontSize: 20,
        fontWeight: FontWeight.w600,
        color: color,
      );

  static TextStyle subtitle(Color color) => GoogleFonts.onest(
        fontSize: 16,
        fontWeight: FontWeight.w600,
        color: color,
      );

  static TextStyle body(Color color) => GoogleFonts.onest(
        fontSize: 14.5,
        fontWeight: FontWeight.w400,
        color: color,
        height: 1.5,
      );

  static TextStyle label(Color color) => GoogleFonts.onest(
        fontSize: 13,
        fontWeight: FontWeight.w500,
        color: color,
      );

  static TextStyle caption(Color color) => GoogleFonts.onest(
        fontSize: 12,
        fontWeight: FontWeight.w400,
        color: color,
      );

  static TextStyle mono(Color color, {double size = 13, FontWeight weight = FontWeight.w500}) =>
      GoogleFonts.jetBrainsMono(
        fontSize: size,
        fontWeight: weight,
        color: color,
      );

  static TextStyle code(Color color) => GoogleFonts.jetBrainsMono(
        fontSize: 22,
        fontWeight: FontWeight.w600,
        letterSpacing: 7.7,
        color: color,
      );

  static TextStyle wordmark(Color color) => GoogleFonts.onest(
        fontSize: 22,
        fontWeight: FontWeight.w700,
        letterSpacing: -0.44,
        color: color,
      );
}

class SynceTheme {
  static ThemeData light() => _build(Brightness.light, SyncePalette.light);
  static ThemeData dark() => _build(Brightness.dark, SyncePalette.dark);

  static ThemeData _build(Brightness brightness, SyncePalette p) {
    final colorScheme = ColorScheme(
      brightness: brightness,
      primary: p.blue,
      onPrimary: Colors.white,
      primaryContainer: p.blueTint,
      onPrimaryContainer: p.blueInk,
      secondary: p.ink,
      onSecondary: p.paper,
      secondaryContainer: p.surface2,
      onSecondaryContainer: p.ink,
      tertiary: p.blueText,
      onTertiary: p.surface,
      error: p.danger,
      onError: Colors.white,
      errorContainer: p.dangerTint,
      onErrorContainer: p.danger,
      surface: p.surface,
      onSurface: p.ink,
      surfaceContainerHighest: p.surface2,
      onSurfaceVariant: p.muted,
      outline: p.hairlineStrong,
      outlineVariant: p.hairline,
      shadow: p.ink,
      scrim: Colors.black,
      inverseSurface: p.ink,
      onInverseSurface: p.paper,
      inversePrimary: p.blueText,
    );

    final base = ThemeData(
      useMaterial3: true,
      brightness: brightness,
      colorScheme: colorScheme,
      scaffoldBackgroundColor: p.paper,
      fontFamily: GoogleFonts.onest().fontFamily,
      splashFactory: InkSparkle.splashFactory,
      extensions: [p],
    );

    final textTheme = TextTheme(
      displayLarge: SynceText.display(p.ink),
      headlineMedium: SynceText.heading(p.ink),
      titleLarge: SynceText.title(p.ink),
      titleMedium: SynceText.subtitle(p.ink),
      bodyLarge: SynceText.body(p.ink),
      bodyMedium: SynceText.body(p.inkSoft),
      bodySmall: SynceText.caption(p.muted),
      labelLarge: SynceText.label(p.ink),
      labelMedium: SynceText.label(p.inkSoft),
      labelSmall: SynceText.caption(p.muted),
    );

    return base.copyWith(
      textTheme: textTheme,
      primaryTextTheme: textTheme,
      appBarTheme: AppBarTheme(
        backgroundColor: p.paper,
        foregroundColor: p.ink,
        elevation: 0,
        scrolledUnderElevation: 0,
        surfaceTintColor: Colors.transparent,
        titleTextStyle: SynceText.wordmark(p.ink),
        iconTheme: IconThemeData(color: p.ink),
      ),
      dividerTheme: DividerThemeData(color: p.hairline, thickness: 1, space: 1),
      dialogTheme: DialogThemeData(
        backgroundColor: p.surface,
        surfaceTintColor: Colors.transparent,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(SynceRadius.xl),
          side: BorderSide(color: p.hairline),
        ),
        titleTextStyle: SynceText.title(p.ink),
        contentTextStyle: SynceText.body(p.muted),
      ),
      bottomSheetTheme: BottomSheetThemeData(
        backgroundColor: p.surface,
        surfaceTintColor: Colors.transparent,
        modalBackgroundColor: p.surface,
        shape: const RoundedRectangleBorder(
          borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
        ),
      ),
      snackBarTheme: SnackBarThemeData(
        backgroundColor: p.ink,
        contentTextStyle: SynceText.body(p.paper),
        actionTextColor: p.blueText,
        behavior: SnackBarBehavior.floating,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: p.surface,
        hintStyle: SynceText.body(p.muted),
        labelStyle: SynceText.label(p.muted),
        prefixIconColor: p.muted,
        suffixIconColor: p.muted,
        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(SynceRadius.md),
          borderSide: BorderSide(color: p.hairlineStrong),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(SynceRadius.md),
          borderSide: BorderSide(color: p.hairlineStrong),
        ),
        focusedBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(SynceRadius.md),
          borderSide: BorderSide(color: p.blue),
        ),
        errorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(SynceRadius.md),
          borderSide: BorderSide(color: p.danger),
        ),
        focusedErrorBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(SynceRadius.md),
          borderSide: BorderSide(color: p.danger),
        ),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: p.blue,
          foregroundColor: Colors.white,
          disabledBackgroundColor: p.hairline,
          disabledForegroundColor: p.muted,
          minimumSize: const Size(0, 44),
          padding: const EdgeInsets.symmetric(horizontal: 22),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
          textStyle: SynceText.label(Colors.white),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: p.blueText,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
          textStyle: SynceText.label(p.blueText),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: p.ink,
          side: BorderSide(color: p.hairlineStrong),
          minimumSize: const Size(0, 44),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
          textStyle: SynceText.label(p.ink),
        ),
      ),
      iconButtonTheme: IconButtonThemeData(
        style: IconButton.styleFrom(
          foregroundColor: p.ink,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
        ),
      ),
      progressIndicatorTheme: ProgressIndicatorThemeData(
        color: p.blue,
        linearTrackColor: p.hairline,
      ),
      listTileTheme: ListTileThemeData(
        iconColor: p.ink,
        textColor: p.ink,
        subtitleTextStyle: SynceText.caption(p.muted),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(SynceRadius.md)),
      ),
      pageTransitionsTheme: const PageTransitionsTheme(
        builders: {
          TargetPlatform.android: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.windows: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.linux: FadeForwardsPageTransitionsBuilder(),
          TargetPlatform.macOS: FadeForwardsPageTransitionsBuilder(),
        },
      ),
    );
  }
}
