import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/icons.dart';
import '../logic/control_providers.dart';
import '../theme.dart';
import '../widgets/synce_ui.dart';

class DevicesPage extends ConsumerWidget {
  const DevicesPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final devices = ref.watch(devicesProvider);
    final wide = MediaQuery.sizeOf(context).width >= 900;
    final list = devices.valueOrNull ?? const <DeviceItem>[];
    final pending = list.where((device) => device.isPending).length;

    final content = devices.when(
      data: (items) => items.isEmpty
          ? _DevicesEmpty(onPair: () => showPairDeviceDialog(context, ref))
          : ListView.separated(
              padding: EdgeInsets.fromLTRB(wide ? 0 : 20, 0, wide ? 0 : 20, 24),
              itemCount: items.length,
              separatorBuilder: (_, __) => Divider(height: 1, color: SyncePalette.of(context).hairline),
              itemBuilder: (context, index) => wide
                  ? _DeviceTableRow(device: items[index])
                  : _DeviceRow(device: items[index]),
            ),
      error: (err, _) => Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Text(err.toString(), textAlign: TextAlign.center, style: SynceText.body(SyncePalette.of(context).muted)),
        ),
      ),
      loading: () => const Center(child: CircularProgressIndicator()),
    );

    if (!wide) {
      return Column(children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: _PageTitle(
            title: 'Devices',
            meta: '${list.length} ${list.length == 1 ? 'device' : 'devices'}${pending > 0 ? ' · $pending waiting for approval' : ''}',
            onAdd: () => showPairDeviceDialog(context, ref),
          ),
        ),
        Expanded(child: content),
        Padding(
          padding: const EdgeInsets.fromLTRB(20, 0, 20, 18),
          child: Row(children: [
            Icon(Ph.info, size: 16, color: SyncePalette.of(context).muted),
            const SizedBox(width: 8),
            Expanded(
              child: Text('Devices join by pairing code, approved here.',
                  style: SynceText.caption(SyncePalette.of(context).muted)),
            ),
          ]),
        ),
      ]);
    }

    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1000),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(0, 20, 0, 12),
              child: Row(children: [
                Expanded(child: Text('Devices', style: SynceText.heading(SyncePalette.of(context).ink).copyWith(fontSize: 26))),
                SyncePrimaryButton('Pair device',
                    icon: Ph.plus, compact: true, onPressed: () => showPairDeviceDialog(context, ref)),
              ]),
            ),
            if (devices.valueOrNull?.isNotEmpty ?? false) _DeviceTableHeader(),
            Expanded(child: content),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 18),
              child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Text('Devices join by pairing code, approved here.', style: SynceText.caption(SyncePalette.of(context).muted)),
                Text('Pairing codes expire.', style: SynceText.caption(SyncePalette.of(context).muted)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

class _PageTitle extends StatelessWidget {
  final String title;
  final String meta;
  final VoidCallback onAdd;

  const _PageTitle({required this.title, required this.meta, required this.onAdd});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Padding(
        padding: const EdgeInsets.only(top: 18, bottom: 4),
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Expanded(child: Text(title, style: SynceText.heading(p.ink).copyWith(fontSize: 28, height: 1.1))),
          SynceIconButton(icon: Ph.plus, onPressed: onAdd),
        ]),
      ),
      Padding(
        padding: const EdgeInsets.only(top: 6, bottom: 10),
        child: Text(meta, style: SynceText.caption(p.muted)),
      ),
    ]);
  }
}

class _DeviceRow extends ConsumerWidget {
  final DeviceItem device;

  const _DeviceRow({required this.device});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final pending = device.isPending;
    return SynceRow(
      leading: SynceTile(icon: deviceIcon(device.platform), blue: pending),
      title: RowTitle(device.name, after: [_chip(device)]),
      subtitle: pending
          ? '${platformLabel(device.platform)} · waiting for approval'
          : '${platformLabel(device.platform)}${device.engineVersion != null ? ' · engine ${device.engineVersion}' : ''} · seen ${relativeTime(device.lastSeenAt)}',
      trailing: pending
          ? SyncePrimaryButton('Approve', compact: true, onPressed: () => showPairDeviceDialog(context, ref, device: device))
          : SyncePrimaryButton('Revoke', compact: true, danger: true, onPressed: () => _revoke(context, ref)),
    );
  }

  Future<void> _revoke(BuildContext context, WidgetRef ref) async {
    final confirmed = await showConfirmDialog(
      context,
      title: 'Revoke device?',
      body: '"${device.name}" will stop syncing and must pair again to reconnect.',
      confirmLabel: 'Revoke',
      danger: true,
    );
    if (confirmed == true) {
      try {
        await ref.read(devicesProvider.notifier).revoke(device.id);
      } catch (e) {
        if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Revoke failed: $e')));
      }
    }
  }
}

class _DeviceTableHeader extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final style = SynceText.caption(p.muted);
    return Container(
      height: 44,
      child: Row(children: [
        Expanded(child: Text('Device', style: style)),
        SizedBox(width: 120, child: Text('Status', style: style)),
        SizedBox(width: 120, child: Text('Last seen', style: style)),
        const SizedBox(width: 130),
      ]),
    );
  }
}

class _DeviceTableRow extends ConsumerWidget {
  final DeviceItem device;

  const _DeviceTableRow({required this.device});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final pending = device.isPending;
    return SizedBox(
      height: 56,
      child: Row(children: [
        Expanded(
          child: Row(children: [
            SynceTile(icon: deviceIcon(device.platform), blue: pending, size: 36),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
                Text(device.name,
                    maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: SynceText.label(p.ink).copyWith(fontSize: 13.5, fontWeight: FontWeight.w600)),
                Text(
                  pending
                      ? '${platformLabel(device.platform)} · waiting for approval'
                      : '${platformLabel(device.platform)}${device.engineVersion != null ? ' · engine ${device.engineVersion}' : ''}',
                  maxLines: 1, overflow: TextOverflow.ellipsis,
                  style: SynceText.caption(p.muted).copyWith(fontSize: 11.5),
                ),
              ]),
            ),
          ]),
        ),
        SizedBox(width: 120, child: Align(alignment: Alignment.centerLeft, child: _chip(device))),
        SizedBox(width: 120, child: Text(relativeTime(device.lastSeenAt), style: SynceText.caption(p.muted))),
        SizedBox(
          width: 130,
          child: Align(
            alignment: Alignment.centerRight,
            child: pending
                ? SyncePrimaryButton('Approve', compact: true, onPressed: () => showPairDeviceDialog(context, ref, device: device))
                : SyncePrimaryButton('Revoke', compact: true, danger: true, onPressed: () => _revoke(context, ref)),
          ),
        ),
      ]),
    );
  }

  Future<void> _revoke(BuildContext context, WidgetRef ref) async {
    final confirmed = await showConfirmDialog(
      context,
      title: 'Revoke device?',
      body: '"${device.name}" will stop syncing and must pair again to reconnect.',
      confirmLabel: 'Revoke',
      danger: true,
    );
    if (confirmed == true) {
      try {
        await ref.read(devicesProvider.notifier).revoke(device.id);
      } catch (e) {
        if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Revoke failed: $e')));
      }
    }
  }
}

Widget _chip(DeviceItem device) => switch (device.status) {
      'APPROVED' => const StatusChip('Approved', StatusTone.approved),
      'PENDING' => const StatusChip('Pending', StatusTone.pending),
      _ => const StatusChip('Revoked', StatusTone.revoked),
    };

class _DevicesEmpty extends StatelessWidget {
  final VoidCallback onPair;

  const _DevicesEmpty({required this.onPair});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 64, height: 64,
            decoration: BoxDecoration(
              color: p.surface2,
              borderRadius: BorderRadius.circular(SynceRadius.lg),
              border: Border.all(color: p.hairline),
            ),
            child: Icon(Ph.devices, size: 28, color: p.muted),
          ),
          const SizedBox(height: 12),
          Text('No devices yet', style: SynceText.subtitle(p.ink).copyWith(fontSize: 15)),
          const SizedBox(height: 4),
          Text('Run the Synce agent on a device to get a pairing code.',
              textAlign: TextAlign.center, style: SynceText.caption(p.muted).copyWith(fontSize: 12.5)),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: onPair,
            icon: const Icon(Ph.plus, size: 18),
            label: const Text('Pair device'),
          ),
        ]),
      ),
    );
  }
}

Future<void> showPairDeviceDialog(BuildContext context, WidgetRef ref, {DeviceItem? device}) {
  return showDialog<void>(
    context: context,
    builder: (_) => _PairDeviceDialog(device: device),
  );
}

class _PairDeviceDialog extends ConsumerStatefulWidget {
  final DeviceItem? device;

  const _PairDeviceDialog({this.device});

  @override
  ConsumerState<_PairDeviceDialog> createState() => _PairDeviceDialogState();
}

class _PairDeviceDialogState extends ConsumerState<_PairDeviceDialog> {
  final _controller = TextEditingController();
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _pair() async {
    final code = _controller.text.trim();
    if (code.isEmpty) {
      setState(() => _error = 'Enter the pairing code shown on the device.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref.read(devicesProvider.notifier).pair(code, deviceId: widget.device?.id);
      if (mounted) Navigator.pop(context);
    } catch (e) {
      if (mounted) setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return SynceDialog(
      title: 'Pair device',
      body: widget.device == null
          ? 'Enter the code shown by the Synce agent on the device you want to connect.'
          : 'Enter the code shown on ${widget.device!.name} to approve it.',
      actions: [
        TextButton(
          onPressed: _busy ? null : () => Navigator.pop(context),
          child: Text('Cancel', style: SynceText.label(p.blueText)),
        ),
        FilledButton(
          onPressed: _busy ? null : _pair,
          child: _busy
              ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
              : const Text('Pair'),
        ),
      ],
      child: SynceField(
        controller: _controller,
        hint: 'Pairing code',
        code: true,
        error: _error,
        onSubmitted: (_) => _pair(),
      ),
    );
  }
}
