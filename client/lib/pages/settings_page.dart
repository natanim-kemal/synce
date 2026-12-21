import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/icons.dart';
import '../logic/auth_provider.dart';
import '../logic/control_providers.dart';
import '../shell/app_shell.dart';
import '../theme.dart';
import '../widgets/synce_ui.dart';

class SettingsPage extends ConsumerWidget {
  const SettingsPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    return wide ? const _DesktopSettings() : const _MobileSettings();
  }
}

class _MobileSettings extends ConsumerWidget {
  const _MobileSettings();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final email = ref.watch(accountEmailProvider).valueOrNull;
    final devices = ref.watch(devicesProvider).valueOrNull ?? const <DeviceItem>[];
    final pending = ref.watch(pendingDevicesProvider).length;
    final folders = ref.watch(foldersProvider).valueOrNull ?? const <FolderItem>[];

    return ListView(
      padding: const EdgeInsets.fromLTRB(20, 18, 20, 24),
      children: [
        Text('Settings', style: SynceText.heading(p.ink).copyWith(fontSize: 28, height: 1.1)),
        const SizedBox(height: 18),
        _AccountHead(email: email ?? 'Signed in', subtitle: _devicesSubtitle(devices.length, pending)),
        const SectionLabel('Sync', padding: EdgeInsets.only(top: 22, bottom: 10)),
        _SettingsCard(children: [
          _EngineRow(),
          _NavRow(
            icon: Ph.devices,
            title: 'Devices',
            subtitle: _devicesSubtitle(devices.length, pending),
            onTap: () => ref.read(navigationProvider.notifier).state = 1,
          ),
          _NavRow(
            icon: Ph.folderSimple,
            title: 'Folders',
            subtitle: '${folders.length} ${folders.length == 1 ? 'folder' : 'folders'}',
            onTap: () => ref.read(navigationProvider.notifier).state = 2,
          ),
        ]),
        const SectionLabel('Appearance'),
        const _SettingsCard(children: [_ThemeRow()]),
        const SectionLabel('About'),
        const _SettingsCard(children: [
          _InfoRow(icon: Ph.info, title: 'Version', subtitle: '0.1.3'),
        ]),
        const SizedBox(height: 22),
        Center(
          child: SyncePrimaryButton('Sign out', icon: Ph.signOut, danger: true, onPressed: () => _signOut(context, ref)),
        ),
      ],
    );
  }
}

class _DesktopSettings extends ConsumerWidget {
  const _DesktopSettings();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final email = ref.watch(accountEmailProvider).valueOrNull;
    final devices = ref.watch(devicesProvider).valueOrNull ?? const <DeviceItem>[];
    final pending = ref.watch(pendingDevicesProvider).length;
    final folders = ref.watch(foldersProvider).valueOrNull ?? const <FolderItem>[];

    return Align(
      alignment: Alignment.topCenter,
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1000),
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 20),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text('Settings', style: SynceText.heading(p.ink).copyWith(fontSize: 26)),
            const SizedBox(height: 12),
            Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  const SectionLabel('Sync', padding: EdgeInsets.only(top: 8, bottom: 10)),
                  _SettingsCard(children: [
                    _EngineRow(),
                    _NavRow(
                      icon: Ph.devices,
                      title: 'Devices',
                      subtitle: _devicesSubtitle(devices.length, pending),
                      onTap: () => ref.read(navigationProvider.notifier).state = 1,
                    ),
                    _NavRow(
                      icon: Ph.folderSimple,
                      title: 'Folders',
                      subtitle: '${folders.length} ${folders.length == 1 ? 'folder' : 'folders'}',
                      onTap: () => ref.read(navigationProvider.notifier).state = 2,
                    ),
                  ]),
                  const SectionLabel('Appearance'),
                  const _SettingsCard(children: [_ThemeRow()]),
                ]),
              ),
              const SizedBox(width: 32),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
                  const SectionLabel('Account', padding: EdgeInsets.only(top: 8, bottom: 10)),
                  _SettingsCard(children: [
                    _InfoRow(
                      icon: Ph.userCircle,
                      title: email ?? 'Signed in',
                      subtitle: 'Signed in · ${_devicesSubtitle(devices.length, pending)}',
                      avatar: true,
                    ),
                  ]),
                  const SectionLabel('About'),
                  const _SettingsCard(children: [
                    _InfoRow(icon: Ph.info, title: 'Version', subtitle: '0.1.3'),
                  ]),
                  const SizedBox(height: 22),
                  Align(
                    alignment: Alignment.centerLeft,
                    child: SyncePrimaryButton('Sign out',
                        icon: Ph.signOut, danger: true, onPressed: () => _signOut(context, ref)),
                  ),
                ]),
              ),
            ]),
          ]),
        ),
      ),
    );
  }
}

String _devicesSubtitle(int devices, int pending) =>
    '$devices ${devices == 1 ? 'device' : 'devices'}${pending > 0 ? ' · $pending waiting' : ''}';

Future<void> _signOut(BuildContext context, WidgetRef ref) async {
  await ref.read(authProvider.notifier).logout();
}

class _AccountHead extends StatelessWidget {
  final String email;
  final String subtitle;

  const _AccountHead({required this.email, required this.subtitle});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Row(children: [
      Container(
        width: 54,
        height: 54,
        decoration: BoxDecoration(color: p.blueTint, borderRadius: BorderRadius.circular(SynceRadius.pill)),
        child: Icon(Ph.userCircle, size: 26, color: p.blueInk),
      ),
      const SizedBox(width: 14),
      Expanded(
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(email, maxLines: 1, overflow: TextOverflow.ellipsis, style: SynceText.subtitle(p.ink)),
          Text('Signed in · $subtitle', style: SynceText.caption(p.muted)),
        ]),
      ),
    ]);
  }
}

class _SettingsCard extends StatelessWidget {
  final List<Widget> children;

  const _SettingsCard({required this.children});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Container(
      decoration: BoxDecoration(
        color: p.surface,
        borderRadius: BorderRadius.circular(SynceRadius.lg),
        border: Border.all(color: p.hairline),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(children: [
        for (var i = 0; i < children.length; i++) ...[
          if (i > 0) Divider(height: 1, color: p.hairline),
          children[i],
        ],
      ]),
    );
  }
}

class _EngineRow extends ConsumerWidget {
  const _EngineRow();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final state = ref.watch(syncStateProvider);
    final paused = state.valueOrNull == 'PAUSED';
    final lastSync = ref.watch(lastSyncProvider);

    return SynceRow(
      minHeight: 58,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      leading: SynceTile(icon: Ph.arrowsClockwise, blue: true, size: 36),
      title: RowTitle('Sync engine', size: 14),
      subtitle: '${paused ? 'Paused' : 'Running'} · synced ${relativeTime(lastSync)}',
      trailing: SynceSecondaryButton(
        paused ? 'Resume' : 'Pause',
        compact: true,
        onPressed: () => ref.read(syncStateProvider.notifier).toggle(),
      ),
    );
  }
}

class _NavRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _NavRow({required this.icon, required this.title, required this.subtitle, required this.onTap});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return SynceRow(
      minHeight: 58,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      onTap: onTap,
      leading: SynceTile(icon: icon, size: 36),
      title: RowTitle(title, size: 14),
      subtitle: subtitle,
      trailing: Icon(Ph.caretRight, size: 16, color: p.muted),
    );
  }
}

class _InfoRow extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final bool avatar;

  const _InfoRow({required this.icon, required this.title, required this.subtitle, this.avatar = false});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return SynceRow(
      minHeight: 58,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      leading: avatar
          ? Container(
              width: 36,
              height: 36,
              decoration: BoxDecoration(color: p.blueTint, borderRadius: BorderRadius.circular(SynceRadius.pill)),
              child: Icon(icon, size: 18, color: p.blueInk),
            )
          : SynceTile(icon: icon, size: 36),
      title: RowTitle(title, size: 14),
      subtitle: subtitle,
    );
  }
}

class _ThemeRow extends ConsumerWidget {
  const _ThemeRow();

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final mode = ref.watch(themeModeProvider);
    const options = [ThemeMode.system, ThemeMode.light, ThemeMode.dark];
    const labels = ['System', 'Light', 'Dark'];

    return SynceRow(
      minHeight: 58,
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
      leading: SynceTile(icon: Ph.sunHorizon, size: 36),
      title: RowTitle('Theme', size: 14),
      trailing: Container(
        padding: const EdgeInsets.all(3),
        decoration: BoxDecoration(
          border: Border.all(color: p.hairline),
          borderRadius: BorderRadius.circular(12),
        ),
        child: Row(children: [
          for (var i = 0; i < options.length; i++)
            GestureDetector(
              onTap: () => ref.read(themeModeProvider.notifier).set(options[i]),
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: mode == options[i] ? p.blue : Colors.transparent,
                  borderRadius: BorderRadius.circular(SynceRadius.sm),
                ),
                child: Text(
                  labels[i],
                  style: SynceText.caption(mode == options[i] ? Colors.white : p.muted).copyWith(fontSize: 11.5),
                ),
              ),
            ),
        ]),
      ),
    );
  }
}
