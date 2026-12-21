import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../logic/upload_progress_provider.dart';
import '../theme.dart';
import 'synce_ui.dart';

class UploadProgressCard extends ConsumerWidget {
  final String fileId;

  const UploadProgressCard({super.key, required this.fileId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final uploadState = ref.watch(uploadProgressProvider);
    final progress = uploadState[fileId];
    if (progress == null) return const SizedBox.shrink();

    final p = SyncePalette.of(context);
    return Container(
      margin: const EdgeInsets.only(bottom: 10),
      padding: const EdgeInsets.all(16),
      decoration: sheetDecoration(context),
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisSize: MainAxisSize.min, children: [
        Text(
          progress.fileName,
          maxLines: 1,
          overflow: TextOverflow.ellipsis,
          style: SynceText.label(p.ink).copyWith(fontSize: 14, fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 12),
        Row(children: [
          Expanded(child: ProgressBar(value: progress.progress, complete: progress.isComplete)),
          const SizedBox(width: 12),
          SizedBox(
            width: 48,
            child: progress.isComplete
                ? Text('done', textAlign: TextAlign.right, style: SynceText.mono(p.success, size: 11, weight: FontWeight.w600))
                : Text('${progress.percentage}%', textAlign: TextAlign.right, style: SynceText.mono(p.ink, size: 11, weight: FontWeight.w600)),
          ),
        ]),
        if (!progress.isComplete) ...[
          const SizedBox(height: 6),
          Align(
            alignment: Alignment.centerRight,
            child: TextButton(
              onPressed: () => ref.read(uploadProgressProvider.notifier).cancelUpload(fileId),
              style: TextButton.styleFrom(
                minimumSize: const Size(0, 30),
                padding: const EdgeInsets.symmetric(horizontal: 8),
                textStyle: SynceText.label(p.muted).copyWith(fontSize: 12),
              ),
              child: const Text('Cancel'),
            ),
          ),
        ],
      ]),
    );
  }
}

class UploadProgressList extends ConsumerWidget {
  const UploadProgressList({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final uploads = ref.watch(uploadProgressProvider);
    if (uploads.isEmpty) return const SizedBox.shrink();

    return Padding(
      padding: const EdgeInsets.fromLTRB(20, 14, 20, 0),
      child: Column(
        children: uploads.keys.map((fileId) => UploadProgressCard(fileId: fileId)).toList(),
      ),
    );
  }
}
