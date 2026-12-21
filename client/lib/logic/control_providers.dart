import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../data/api_client.dart';

class DeviceItem {
  final String id;
  final String name;
  final String platform;
  final String status;
  final String? engineVersion;
  final DateTime? lastSeenAt;
  final DateTime? approvedAt;

  const DeviceItem({
    required this.id,
    required this.name,
    required this.platform,
    required this.status,
    this.engineVersion,
    this.lastSeenAt,
    this.approvedAt,
  });

  factory DeviceItem.fromJson(Map<String, dynamic> json) => DeviceItem(
        id: json['id'] as String,
        name: json['name'] as String,
        platform: json['platform'] as String,
        status: json['status'] as String,
        engineVersion: json['engineVersion'] as String?,
        lastSeenAt: json['lastSeenAt'] == null ? null : DateTime.parse(json['lastSeenAt'] as String),
        approvedAt: json['approvedAt'] == null ? null : DateTime.parse(json['approvedAt'] as String),
      );

  bool get isPending => status == 'PENDING';
  bool get isApproved => status == 'APPROVED';
}

class FolderItem {
  final String id;
  final String name;
  final DateTime createdAt;

  const FolderItem({required this.id, required this.name, required this.createdAt});

  factory FolderItem.fromJson(Map<String, dynamic> json) => FolderItem(
        id: json['id'] as String,
        name: json['name'] as String,
        createdAt: DateTime.parse(json['createdAt'] as String),
      );
}

final devicesProvider = StateNotifierProvider<DevicesNotifier, AsyncValue<List<DeviceItem>>>((ref) {
  return DevicesNotifier(ref.read(apiClientProvider));
});

class DevicesNotifier extends StateNotifier<AsyncValue<List<DeviceItem>>> {
  final ApiClient _api;

  DevicesNotifier(this._api) : super(const AsyncValue.loading()) {
    refresh();
  }

  Future<void> refresh() async {
    try {
      final devices = (await _api.getDevices()).map(DeviceItem.fromJson).toList();
      state = AsyncValue.data(devices);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> pair(String code, {String? deviceId}) async {
    await _api.pairDevice(code, deviceId: deviceId);
    await refresh();
  }

  Future<void> revoke(String deviceId) async {
    await _api.revokeDevice(deviceId);
    await refresh();
  }
}

final pendingDevicesProvider = Provider<List<DeviceItem>>((ref) {
  return ref.watch(devicesProvider).maybeWhen(
        data: (devices) => devices.where((device) => device.isPending).toList(),
        orElse: () => const [],
      );
});

final foldersProvider = StateNotifierProvider<FoldersNotifier, AsyncValue<List<FolderItem>>>((ref) {
  return FoldersNotifier(ref.read(apiClientProvider));
});

class FoldersNotifier extends StateNotifier<AsyncValue<List<FolderItem>>> {
  final ApiClient _api;

  FoldersNotifier(this._api) : super(const AsyncValue.loading()) {
    refresh();
  }

  Future<void> refresh() async {
    try {
      final folders = (await _api.getFolders()).map(FolderItem.fromJson).toList();
      state = AsyncValue.data(folders);
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> create(String name) async {
    await _api.createFolder(name);
    await refresh();
  }

  Future<void> remove(String folderId) async {
    await _api.deleteFolder(folderId);
    await refresh();
  }
}

final syncStateProvider = StateNotifierProvider<SyncStateNotifier, AsyncValue<String>>((ref) {
  return SyncStateNotifier(ref.read(apiClientProvider));
});

class SyncStateNotifier extends StateNotifier<AsyncValue<String>> {
  final ApiClient _api;

  SyncStateNotifier(this._api) : super(const AsyncValue.loading()) {
    refresh();
  }

  Future<void> refresh() async {
    try {
      state = AsyncValue.data(await _api.getSyncState());
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }

  Future<void> toggle() async {
    final current = state.valueOrNull ?? 'RUNNING';
    final action = current == 'PAUSED' ? 'resume' : 'pause';
    try {
      state = AsyncValue.data(await _api.setSyncState(action));
    } catch (e, st) {
      state = AsyncValue.error(e, st);
    }
  }
}

final themeModeProvider = StateNotifierProvider<ThemeModeNotifier, ThemeMode>((ref) {
  return ThemeModeNotifier();
});

class ThemeModeNotifier extends StateNotifier<ThemeMode> {
  ThemeModeNotifier() : super(ThemeMode.system) {
    _load();
  }

  Future<void> _load() async {
    final prefs = await SharedPreferences.getInstance();
    final stored = prefs.getString('theme_mode');
    state = switch (stored) {
      'light' => ThemeMode.light,
      'dark' => ThemeMode.dark,
      _ => ThemeMode.system,
    };
  }

  Future<void> set(ThemeMode mode) async {
    state = mode;
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString('theme_mode', mode.name);
  }
}

final accountEmailProvider = FutureProvider<String?>((ref) => ref.read(apiClientProvider).email());

final lastSyncProvider = StateProvider<DateTime?>((ref) => null);
