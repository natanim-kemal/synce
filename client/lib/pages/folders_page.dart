import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../widgets/icons.dart';
import '../logic/control_providers.dart';
import '../theme.dart';
import '../widgets/synce_ui.dart';

class FoldersPage extends ConsumerWidget {
  const FoldersPage({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final folders = ref.watch(foldersProvider);
    final wide = MediaQuery.sizeOf(context).width >= 900;
    final list = folders.valueOrNull ?? const <FolderItem>[];

    final content = folders.when(
      data: (items) => items.isEmpty
          ? _FoldersEmpty(onCreate: () => showNewFolderDialog(context, ref))
          : ListView.separated(
              padding: EdgeInsets.fromLTRB(wide ? 0 : 20, 0, wide ? 0 : 20, 24),
              itemCount: items.length,
              separatorBuilder: (_, __) => Divider(height: 1, color: SyncePalette.of(context).hairline),
              itemBuilder: (context, index) =>
                  wide ? _FolderTableRow(folder: items[index]) : _FolderRow(folder: items[index]),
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
          child: _FoldersTitle(
            meta: '${list.length} ${list.length == 1 ? 'folder' : 'folders'} · synced to every approved device',
            onAdd: () => showNewFolderDialog(context, ref),
          ),
        ),
        Expanded(child: content),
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
                Expanded(child: Text('Folders', style: SynceText.heading(SyncePalette.of(context).ink).copyWith(fontSize: 26))),
                SyncePrimaryButton('New folder',
                    icon: Ph.plus, compact: true, onPressed: () => showNewFolderDialog(context, ref)),
              ]),
            ),
            if (folders.valueOrNull?.isNotEmpty ?? false) _FolderTableHeader(),
            Expanded(child: content),
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 18),
              child: Row(children: [
                Text('${list.length} folders · every approved device syncs all folders.',
                    style: SynceText.caption(SyncePalette.of(context).muted)),
              ]),
            ),
          ]),
        ),
      ),
    );
  }
}

class _FoldersTitle extends StatelessWidget {
  final String meta;
  final VoidCallback onAdd;

  const _FoldersTitle({required this.meta, required this.onAdd});

  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    return Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
      Padding(
        padding: const EdgeInsets.only(top: 18, bottom: 4),
        child: Row(crossAxisAlignment: CrossAxisAlignment.end, children: [
          Expanded(child: Text('Folders', style: SynceText.heading(p.ink).copyWith(fontSize: 28, height: 1.1))),
          SynceIconButton(icon: Ph.plus, onPressed: onAdd),
        ]),
      ),
      Padding(
        padding: const EdgeInsets.only(top: 6, bottom: 10),
        child: Text(meta, maxLines: 1, overflow: TextOverflow.ellipsis, style: SynceText.caption(p.muted)),
      ),
    ]);
  }
}

class _FolderRow extends ConsumerWidget {
  final FolderItem folder;

  const _FolderRow({required this.folder});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    return SynceRow(
      leading: const SynceTile(icon: Ph.folderSimple),
      title: RowTitle(folder.name),
      subtitle: 'Created ${_shortDate(folder.createdAt)} · id ${folder.id.substring(0, 6)}',
      trailing: SynceIconButton(
        icon: Ph.trash,
        color: p.muted,
        onPressed: () => _delete(context, ref),
      ),
    );
  }

  Future<void> _delete(BuildContext context, WidgetRef ref) async {
    final confirmed = await showConfirmDialog(
      context,
      title: 'Delete folder?',
      body: '"${folder.name}" will be removed from every device. Files already synced stay where they are.',
      confirmLabel: 'Delete',
      danger: true,
    );
    if (confirmed == true) {
      try {
        await ref.read(foldersProvider.notifier).remove(folder.id);
      } catch (e) {
        if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Delete failed: $e')));
      }
    }
  }
}

class _FolderTableHeader extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    final p = SyncePalette.of(context);
    final style = SynceText.caption(p.muted);
    return Container(
      height: 44,
      child: Row(children: [
        Expanded(child: Text('Folder', style: style)),
        SizedBox(width: 140, child: Text('Created', style: style)),
        SizedBox(width: 170, child: Text('Folder ID', style: style)),
        const SizedBox(width: 50),
      ]),
    );
  }
}

class _FolderTableRow extends ConsumerWidget {
  final FolderItem folder;

  const _FolderTableRow({required this.folder});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final p = SyncePalette.of(context);
    return SizedBox(
      height: 56,
      child: Row(children: [
        Expanded(
          child: Row(children: [
            const SynceTile(icon: Ph.folderSimple, size: 36),
            const SizedBox(width: 12),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.center, children: [
                Text(folder.name,
                    maxLines: 1, overflow: TextOverflow.ellipsis,
                    style: SynceText.label(p.ink).copyWith(fontSize: 13.5, fontWeight: FontWeight.w600)),
                Text('Synced to every approved device', style: SynceText.caption(p.muted).copyWith(fontSize: 11.5)),
              ]),
            ),
          ]),
        ),
        SizedBox(width: 140, child: Text(_shortDate(folder.createdAt), style: SynceText.caption(p.muted))),
        SizedBox(width: 170, child: Text(folder.id.substring(0, 6), style: SynceText.mono(p.muted, size: 10.5))),
        SizedBox(
          width: 50,
          child: Align(
            alignment: Alignment.centerRight,
            child: SynceIconButton(
              icon: Ph.trash,
              color: p.muted,
              onPressed: () async {
                final confirmed = await showConfirmDialog(
                  context,
                  title: 'Delete folder?',
                  body: '"${folder.name}" will be removed from every device.',
                  confirmLabel: 'Delete',
                  danger: true,
                );
                if (confirmed == true) {
                  try {
                    await ref.read(foldersProvider.notifier).remove(folder.id);
                  } catch (e) {
                    if (context.mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('Delete failed: $e')));
                  }
                }
              },
            ),
          ),
        ),
      ]),
    );
  }
}

class _FoldersEmpty extends StatelessWidget {
  final VoidCallback onCreate;

  const _FoldersEmpty({required this.onCreate});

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
            child: Icon(Ph.folderSimple, size: 28, color: p.muted),
          ),
          const SizedBox(height: 12),
          Text('No folders yet', style: SynceText.subtitle(p.ink).copyWith(fontSize: 15)),
          const SizedBox(height: 4),
          Text('Folders are named sync roots shared with every approved device.',
              textAlign: TextAlign.center, style: SynceText.caption(p.muted).copyWith(fontSize: 12.5)),
          const SizedBox(height: 18),
          FilledButton.icon(
            onPressed: onCreate,
            icon: const Icon(Ph.plus, size: 18),
            label: const Text('New folder'),
          ),
        ]),
      ),
    );
  }
}

Future<void> showNewFolderDialog(BuildContext context, WidgetRef ref) {
  return showDialog<void>(context: context, builder: (_) => const _NewFolderDialog());
}

class _NewFolderDialog extends ConsumerStatefulWidget {
  const _NewFolderDialog();

  @override
  ConsumerState<_NewFolderDialog> createState() => _NewFolderDialogState();
}

class _NewFolderDialogState extends ConsumerState<_NewFolderDialog> {
  final _controller = TextEditingController();
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  Future<void> _create() async {
    final name = _controller.text.trim();
    if (name.isEmpty) {
      setState(() => _error = 'Give the folder a name.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await ref.read(foldersProvider.notifier).create(name);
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
      title: 'New folder',
      body: 'Folders sync to every approved device. Name it like a drawer you would keep.',
      actions: [
        TextButton(
          onPressed: _busy ? null : () => Navigator.pop(context),
          child: Text('Cancel', style: SynceText.label(p.blueText)),
        ),
        FilledButton(
          onPressed: _busy ? null : _create,
          child: _busy
              ? const SizedBox(width: 16, height: 16, child: CircularProgressIndicator(strokeWidth: 2, color: Colors.white))
              : const Text('Create'),
        ),
      ],
      child: SynceField(
        controller: _controller,
        hint: 'Folder name',
        error: _error,
        onSubmitted: (_) => _create(),
      ),
    );
  }
}

String _shortDate(DateTime date) =>
    '${date.month.toString().padLeft(2, '0')}/${date.day.toString().padLeft(2, '0')}/${date.year}';
