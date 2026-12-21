import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/icons.dart';
import '../data/database.dart';
import '../logic/control_providers.dart';
import '../logic/sync_provider.dart';
import '../shell/app_shell.dart';
import '../theme.dart';
import '../widgets/synce_ui.dart';
import '../widgets/upload_progress_card.dart';

class HomePage extends ConsumerWidget {
  const HomePage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final wide = MediaQuery.sizeOf(context).width >= 900;
    final filesState = ref.watch(syncProvider);
    final fileCount = filesState.valueOrNull?.length ?? 0;

    return wide
        ? _DesktopLibrary(filesState: filesState, fileCount: fileCount)
        : _MobileLibrary(filesState: filesState, fileCount: fileCount);
  }
}

class _MobileLibrary extends ConsumerWidget {
  final AsyncValue<List<LocalFile>> filesState;
  final int fileCount;

  const _MobileLibrary({required this.filesState, required this.fileCount});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    final pending = ref.watch(pendingDevicesProvider);

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 20),
          child: Column(
            children: [
              SizedBox(
                height: 60,
                child: Row(children: [
                  Expanded(child: Text('Synce', style: SynceText.wordmark(p.ink))),
                  const SyncControlButton(),
                  SynceIconButton(
                    icon: Ph.gearSix,
                    tooltip: 'Settings',
                    onPressed: () => ref.read(navigationProvider.notifier).state = 3,
                  ),
                ]),
              ),
              const SyncThread(),
              SyncMeta(trailing: '$fileCount ${fileCount == 1 ? 'file' : 'files'}'),
              if (pending.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(top: 14),
                  child: _PendingBanner(device: pending.first),
                ),
            ],
          ),
        ),
        const UploadProgressList(),
        Expanded(
          child: filesState.when(
            data: (files) => files.isEmpty
                ? _EmptyLibrary(onUpload: () => ref.read(syncProvider.notifier).pickAndUploadFile())
                : ListView.separated(
                    padding: const EdgeInsets.fromLTRB(20, 6, 20, 24),
                    itemCount: files.length,
                    separatorBuilder: (_, __) => Divider(height: 1, color: p.hairline),
                    itemBuilder: (context, index) => _FileRow(file: files[index]),
                  ),
            error: (err, _) => _LibraryError(message: err.toString()),
            loading: () => const Center(child: CircularProgressIndicator()),
          ),
        ),
      ],
    );
  }
}

class _PendingBanner extends ConsumerWidget {
  final DeviceItem device;

  const _PendingBanner({required this.device});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 12, 12, 12),
      decoration: BoxDecoration(
        color: p.blueTint,
        borderRadius: BorderRadius.circular(SynceRadius.md),
      ),
      child: Row(children: [
        Icon(deviceIcon(device.platform), size: 20, color: p.blueInk),
        const SizedBox(width: 12),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Text('${device.name} wants to pair',
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: SynceText.label(p.blueInk).copyWith(fontWeight: FontWeight.w600)),
            Text(platformLabel(device.platform) + ' · waiting for approval',
                style: SynceText.caption(p.blueInk.withValues(alpha: 0.8))),
          ]),
        ),
        const SizedBox(width: 8),
        SizedBox(
          height: 32,
          child: FilledButton(
            onPressed: () => ref.read(navigationProvider.notifier).state = 1,
            style: FilledButton.styleFrom(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              textStyle: SynceText.label(Colors.white).copyWith(fontSize: 13),
            ),
            child: const Text('Review'),
          ),
        ),
      ]),
    );
  }
}

class _FileRow extends ConsumerWidget {
  final LocalFile file;

  const _FileRow({required this.file});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    return InkWell(
      onTap: () => _open(context, ref),
      onLongPress: () => showFileActions(context, ref, file),
      onSecondaryTap: () => showFileActions(context, ref, file),
      child: SynceRow(
        leading: const SynceTile(icon: Ph.filePdf),
        title: RowTitle(file.originalName),
        subtitle: 'Last modified ${_formatDate(file.lastModified)}',
        trailing: Text(_formatFileSize(file.size), style: SynceText.mono(p.muted, size: 11)),
      ),
    );
  }

  Future<void> _open(BuildContext context, WidgetRef ref) async {
    try {
      await ref.read(syncProvider.notifier).openFile(file);
    } catch (e) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Could not open file: $e')));
      }
    }
  }
}

void showFileActions(BuildContext context, WidgetRef ref, LocalFile file) {
  final p = SyncePalette.of(context);
  showModalBottomSheet(
    context: context,
    builder: (sheetContext) => SafeArea(
      child: Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          const SizedBox(height: 10),
          Container(
            width: 36,
            height: 4,
            decoration: BoxDecoration(color: p.hairlineStrong, borderRadius: BorderRadius.circular(2)),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(24, 16, 24, 8),
            child: Align(
              alignment: Alignment.centerLeft,
              child: Text(file.originalName,
                  maxLines: 1, overflow: TextOverflow.ellipsis, style: SynceText.subtitle(p.ink)),
            ),
          ),
          _SheetItem(
            icon: Ph.arrowSquareOut,
            label: 'Open',
            onTap: () async {
              Navigator.pop(sheetContext);
              try {
                await ref.read(syncProvider.notifier).openFile(file);
              } catch (e) {
                if (context.mounted) {
                  ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Could not open file: $e')));
                }
              }
            },
          ),
          _SheetItem(
            icon: Ph.trash,
            label: 'Delete',
            danger: true,
            onTap: () async {
              Navigator.pop(sheetContext);
              final confirmed = await showConfirmDialog(
                context,
                title: 'Delete file?',
                body: 'Delete "${file.originalName}"? This removes it from every device.',
                confirmLabel: 'Delete',
                danger: true,
              );
              if (confirmed == true) {
                try {
                  await ref.read(syncProvider.notifier).deleteFile(file.id);
                } catch (e) {
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Delete failed: $e')));
                  }
                }
              }
            },
          ),
        ]),
      ),
    ),
  );
}

class _SheetItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool danger;

  const _SheetItem({required this.icon, required this.label, required this.onTap, this.danger = false});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final color = danger ? p.danger : p.ink;
    return InkWell(
      onTap: onTap,
      child: SizedBox(
        height: 52,
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Row(children: [
            Icon(icon, size: 20, color: color),
            const SizedBox(width: 14),
            Text(label, style: SynceText.body(color).copyWith(fontWeight: FontWeight.w500)),
          ]),
        ),
      ),
    );
  }
}

class _EmptyLibrary extends StatelessWidget {
  final VoidCallback onUpload;

  const _EmptyLibrary({required this.onUpload});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Container(
            width: 64,
            height: 64,
            decoration: BoxDecoration(
              color: p.surface2,
              borderRadius: BorderRadius.circular(SynceRadius.lg),
              border: Border.all(color: p.hairline),
            ),
            child: Icon(Ph.books, size: 28, color: p.muted),
          ),
          const SizedBox(height: 12),
          Text('No PDF files yet', style: SynceText.subtitle(p.ink).copyWith(fontSize: 15)),
          const SizedBox(height: 4),
          ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 260),
            child: Text(
              'Upload a PDF from this device, or let one of your paired devices bring it over.',
              textAlign: TextAlign.center,
              style: SynceText.caption(p.muted).copyWith(fontSize: 12.5),
            ),
          ),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: onUpload,
            icon: const Icon(Ph.uploadSimple, size: 18),
            label: const Text('Upload PDF'),
          ),
        ]),
      ),
    );
  }
}

class _LibraryError extends StatelessWidget {
  final String message;

  const _LibraryError({required this.message});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(24),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Icon(Ph.warningCircle, size: 28, color: p.danger),
          const SizedBox(height: 8),
          Text(message, textAlign: TextAlign.center, style: SynceText.body(p.muted)),
        ]),
      ),
    );
  }
}

class _DesktopLibrary extends ConsumerWidget {
  final AsyncValue<List<LocalFile>> filesState;
  final int fileCount;

  const _DesktopLibrary({required this.filesState, required this.fileCount});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    return Center(
      child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 1000),
        child: Padding(
          padding: const EdgeInsets.symmetric(horizontal: 24),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            SyncMeta(
              trailing: '$fileCount ${fileCount == 1 ? 'file' : 'files'}',
              padding: const EdgeInsets.only(top: 12, bottom: 2),
            ),
            const UploadProgressList(),
            const SizedBox(height: 10),
            _DesktopHeader(),
            Expanded(
              child: filesState.when(
                data: (files) => files.isEmpty
                    ? _EmptyLibrary(onUpload: () => ref.read(syncProvider.notifier).pickAndUploadFile())
                    : ListView.separated(
                        itemCount: files.length,
                        separatorBuilder: (_, __) => Divider(height: 1, color: p.hairline),
                        itemBuilder: (context, index) => _DesktopFileRow(file: files[index]),
                      ),
                error: (err, _) => _LibraryError(message: err.toString()),
                loading: () => const Center(child: CircularProgressIndicator()),
              ),
            ),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 18),
              child: Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                Text('$fileCount files', style: SynceText.caption(p.muted)),
                Row(children: [
                  Icon(Ph.cloudCheck, size: 16, color: p.blueInk),
                  const SizedBox(width: 6),
                  Text('All devices up to date', style: SynceText.caption(p.blueInk)),
                ]),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

class _DesktopHeader extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Container(
      height: 44,
      margin: const EdgeInsets.only(top: 10),
      child: Row(children: [
        Expanded(child: Text('Name', style: SynceText.caption(p.muted))),
        SizedBox(width: 150, child: Text('Last modified', style: SynceText.caption(p.muted))),
        SizedBox(width: 110, child: Text('Size', textAlign: TextAlign.right, style: SynceText.caption(p.muted))),
      ]),
    );
  }
}

class _DesktopFileRow extends StatelessWidget {
  final LocalFile file;

  const _DesktopFileRow({required this.file});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return InkWell(
      onTap: () {},
      child: SizedBox(
        height: 56,
        child: Row(children: [
          Expanded(
            child: Row(children: [
              SynceTile(icon: Ph.filePdf, size: 36),
              const SizedBox(width: 12),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
                  Text(file.originalName,
                      maxLines: 1, overflow: TextOverflow.ellipsis, style: SynceText.label(p.ink).copyWith(fontSize: 13.5, fontWeight: FontWeight.w600)),
                  Text('Version ${file.version}', style: SynceText.caption(p.muted).copyWith(fontSize: 11.5)),
                ]),
              ),
            ]),
          ),
          SizedBox(width: 150, child: Text(_formatDate(file.lastModified), style: SynceText.caption(p.muted))),
          SizedBox(
            width: 110,
            child: Text(_formatFileSize(file.size), textAlign: TextAlign.right, style: SynceText.mono(p.muted, size: 11)),
          ),
        ]),
      ),
    );
  }
}

String _formatDate(DateTime date) {
  final now = DateTime.now();
  final today = DateTime(now.year, now.month, now.day);
  final fileDate = DateTime(date.year, date.month, date.day);
  if (fileDate == today) {
    return 'today, ${date.hour.toString().padLeft(2, '0')}:${date.minute.toString().padLeft(2, '0')}';
  }
  return '${date.month}/${date.day}/${date.year}';
}

String _formatFileSize(int bytes) {
  if (bytes < 1024) return '$bytes B';
  if (bytes < 1024 * 1024) return '${(bytes / 1024).toStringAsFixed(1)} KB';
  if (bytes < 1024 * 1024 * 1024) return '${(bytes / (1024 * 1024)).toStringAsFixed(1)} MB';
  return '${(bytes / (1024 * 1024 * 1024)).toStringAsFixed(1)} GB';
}
