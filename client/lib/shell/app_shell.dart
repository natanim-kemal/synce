import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/icons.dart';
import '../logic/control_providers.dart';
import '../logic/sync_provider.dart';
import '../pages/devices_page.dart';
import '../pages/folders_page.dart';
import '../pages/home_page.dart';
import '../pages/settings_page.dart';
import '../theme.dart';
import '../widgets/synce_ui.dart';

final navigationProvider = StateProvider<int>((ref) => 0);

class AppShell extends ConsumerWidget {
  const AppShell({super.key});

  static const _pages = [HomePage(), DevicesPage(), FoldersPage(), SettingsPage()];

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final index = ref.watch(navigationProvider);
    final wide = MediaQuery.sizeOf(context).width >= 900;

    return Scaffold(
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            if (wide) const _DesktopTopBar(),
            Expanded(child: IndexedStack(index: index, children: _pages)),
          ],
        ),
      ),
      bottomNavigationBar: wide ? null : const _MobileDock(),
    );
  }
}

class _UploadAction extends ConsumerWidget {
  const _UploadAction({this.expanded = false});

  final bool expanded;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    if (expanded) {
      return FilledButton(
        onPressed: () => ref.read(syncProvider.notifier).pickAndUploadFile(),
        style: FilledButton.styleFrom(
          minimumSize: const Size(0, 32),
          padding: const EdgeInsets.symmetric(horizontal: 12),
          textStyle: SynceText.label(Colors.white).copyWith(fontSize: 13),
        ),
        child: Row(mainAxisSize: MainAxisSize.min, children: [
          const Icon(Ph.uploadSimple, size: 16),
          const SizedBox(width: 6),
          const Text('Upload'),
        ]),
      );
    }
    return Material(
      color: p.blue,
      borderRadius: BorderRadius.circular(SynceRadius.xl),
      child: InkWell(
        borderRadius: BorderRadius.circular(SynceRadius.xl),
        onTap: () => ref.read(syncProvider.notifier).pickAndUploadFile(),
        child: const SizedBox(
          width: 52,
          height: 52,
          child: Icon(Ph.uploadSimple, color: Colors.white, size: 22),
        ),
      ),
    );
  }
}

class _MobileDock extends ConsumerWidget {
  const _MobileDock();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final index = ref.watch(navigationProvider);

    Widget tab(int i, IconData icon) {
      final active = index == i;
      return InkWell(
        borderRadius: BorderRadius.circular(SynceRadius.md),
        onTap: () => ref.read(navigationProvider.notifier).state = i,
        child: Container(
          width: 44,
          height: 40,
          decoration: BoxDecoration(
            color: active ? p.blue : Colors.transparent,
            borderRadius: BorderRadius.circular(SynceRadius.md),
          ),
          child: Icon(icon, size: 20, color: active ? Colors.white : p.muted),
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 10, 20, 18),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Container(
            padding: const EdgeInsets.all(5),
            decoration: BoxDecoration(
              color: p.surface,
              borderRadius: BorderRadius.circular(SynceRadius.xl),
              border: Border.all(color: p.hairline),
              boxShadow: [
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.04),
                  offset: const Offset(0, 2),
                  blurRadius: 4,
                ),
                BoxShadow(
                  color: Colors.black.withValues(alpha: 0.08),
                  offset: const Offset(0, 12),
                  blurRadius: 32,
                ),
              ],
            ),
            child: Row(children: [
              tab(0, Ph.house),
              tab(1, Ph.devices),
              tab(2, Ph.folderSimple),
              tab(3, Ph.gearSix),
            ]),
          ),
          const SizedBox(width: 8),
          const _UploadAction(),
        ],
      ),
    );
  }
}

class _DesktopTopBar extends ConsumerWidget {
  const _DesktopTopBar();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final index = ref.watch(navigationProvider);
    const labels = ['Library', 'Devices', 'Folders', 'Settings'];

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1000),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Container(
            height: 68,
            decoration: BoxDecoration(border: Border(bottom: BorderSide(color: p.hairline))),
            child: Row(children: [
              Text('Synce', style: SynceText.wordmark(p.ink)),
              const SizedBox(width: 20),
              for (var i = 0; i < labels.length; i++)
                Padding(
                  padding: const EdgeInsets.only(right: 2),
                  child: TextButton(
                    onPressed: () => ref.read(navigationProvider.notifier).state = i,
                    style: TextButton.styleFrom(
                      foregroundColor: index == i ? p.blueInk : p.muted,
                      backgroundColor: index == i ? p.blueTint : Colors.transparent,
                      padding: const EdgeInsets.symmetric(horizontal: 12),
                      minimumSize: const Size(0, 36),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(10)),
                      textStyle: SynceText.label(index == i ? p.blueInk : p.muted),
                    ),
                    child: Text(labels[i]),
                  ),
                ),
              const Spacer(),
              const SyncControlButton(),
              SynceIconButton(
                icon: Ph.gearSix,
                tooltip: 'Settings',
                onPressed: () => ref.read(navigationProvider.notifier).state = 3,
              ),
              const SizedBox(width: 8),
              const _UploadAction(expanded: true),
            ]),
          ),
        ),
      ),
    );
  }
}

class SyncControlButton extends ConsumerWidget {
  const SyncControlButton({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final paused = ref.watch(syncStateProvider).valueOrNull == 'PAUSED';
    return SynceIconButton(
      icon: paused ? Ph.play : Ph.pause,
      tooltip: paused ? 'Resume sync' : 'Pause sync',
      color: paused ? p.blueText : p.ink,
      onPressed: () => ref.read(syncStateProvider.notifier).toggle(),
    );
  }
}

class SyncThread extends ConsumerWidget {
  final EdgeInsetsGeometry margin;

  const SyncThread({super.key, this.margin = EdgeInsets.zero});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final paused = ref.watch(syncStateProvider).valueOrNull == 'PAUSED';
    return Container(
      height: 2,
      margin: margin,
      decoration: BoxDecoration(
        color: paused ? p.hairline : p.blue,
        borderRadius: BorderRadius.circular(2),
      ),
    );
  }
}

class SyncMeta extends ConsumerWidget {
  final String trailing;
  final EdgeInsetsGeometry padding;

  const SyncMeta({super.key, required this.trailing, this.padding = const EdgeInsets.only(top: 12, bottom: 2)});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final paused = ref.watch(syncStateProvider).valueOrNull == 'PAUSED';
    final lastSync = ref.watch(lastSyncProvider);
    final label = paused ? 'Sync paused' : 'Synced ${relativeTime(lastSync)}';
    return Padding(
      padding: padding,
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: SynceText.caption(paused ? p.inkSoft : p.muted)),
          Text(trailing, style: SynceText.mono(p.muted, size: 11)),
        ],
      ),
    );
  }
}
