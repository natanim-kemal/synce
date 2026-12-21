import 'dart:io';
import 'dart:math';
import 'package:dio/dio.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:path/path.dart';

final apiClientProvider = Provider((ref) => ApiClient());

class ApiClient {
  late final Dio _dio;
  final _storage = const FlutterSecureStorage();
  final String baseUrl = const String.fromEnvironment(
    'SYNCE_API_URL',
    defaultValue: 'http://127.0.0.1:3000',
  );

  ApiClient() {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 30),
      receiveTimeout: const Duration(seconds: 60),
    ));

    _dio.interceptors.add(InterceptorsWrapper(
      onRequest: (options, handler) async {
        final token = await _storage.read(key: 'auth_token');
        if (token != null) {
          options.headers['Authorization'] = 'Bearer $token';
        }
        return handler.next(options);
      },
      onError: (DioException e, handler) {
        if (e.response?.statusCode == 401) {
          _storage.delete(key: 'auth_token');
        }
        
        // Extract human-readable message from NestJS response
        String message;
        if (e.response == null && e.type != DioExceptionType.cancel) {
          message = 'Cannot reach the Synce server. Check your connection and try again.';
        } else {
          message = e.message ?? 'Unknown error';
          if (e.response?.data != null && e.response?.data is Map) {
            final data = e.response?.data as Map;
            if (data.containsKey('message')) {
              final msg = data['message'];
              if (msg is List) {
                message = msg.join(', ');
              } else {
                message = msg.toString();
              }
            }
          }
        }
        
        final newError = DioException(
          requestOptions: e.requestOptions,
          response: e.response,
          type: e.type,
          error: message,
          message: message,
        );
        
        return handler.next(newError);
      },
    ));
  }

  Future<String?> getToken() => _storage.read(key: 'auth_token');

  Future<void> logout() async {
    await _storage.delete(key: 'auth_token');
    await _storage.delete(key: 'auth_email');
  }

  Future<void> login(String email, String password) async {
    final response = await _dio.post('/auth/login', data: {'email': email, 'password': password});
    final token = response.data['accessToken'];
    await _storage.write(key: 'auth_token', value: token);
    await saveEmail(email);
  }

  Future<void> register(String email, String password) async {
    final response = await _dio.post('/auth/register', data: {'email': email, 'password': password});
    final token = response.data['accessToken'];
    await _storage.write(key: 'auth_token', value: token);
    await saveEmail(email);
  }

  Future<void> uploadFile(
    File file, 
    String deviceId, 
    {void Function(int sent, int total)? onProgress}
  ) async {
    String fileName = basename(file.path);
    FormData formData = FormData.fromMap({
      "file": await MultipartFile.fromFile(file.path, filename: fileName),
      "deviceId": deviceId,
    });
    
    await _dio.post(
      '/files/upload', 
      data: formData,
      onSendProgress: onProgress,
    );
  }

  Future<Map<String, dynamic>> getSyncChanges(DateTime since) async {
    final response = await _dio.get('/sync/changes', queryParameters: {
      'since': since.toUtc().toIso8601String(),
    });
    return response.data;
  }

  Future<void> deleteFile(String fileId) async {
    await _dio.delete('/files/$fileId');
  }

  Future<void> downloadFile(String fileId, String savePath, {void Function(int count, int total)? onProgress}) async {
    print('Downloading from: ${baseUrl}/files/download/$fileId to $savePath');
    await _dio.download(
      '/files/download/$fileId',
      savePath,
      onReceiveProgress: (count, total) {
        if (total > 0) {
          print('Download progress: ${(count / total * 100).toStringAsFixed(0)}%');
        }
        onProgress?.call(count, total);
      },
    );
  }

  Future<String> deviceId() async {
    final existing = await _storage.read(key: 'device_id');
    if (existing != null) return existing;
    final random = Random.secure();
    final id = 'client-${List.generate(16, (_) => random.nextInt(256).toRadixString(16).padLeft(2, '0')).join()}';
    await _storage.write(key: 'device_id', value: id);
    return id;
  }

  Future<String?> email() => _storage.read(key: 'auth_email');

  Future<void> saveEmail(String value) => _storage.write(key: 'auth_email', value: value);

  Future<List<Map<String, dynamic>>> getDevices() async {
    final response = await _dio.get('/sync/devices');
    return (response.data as List).cast<Map<String, dynamic>>();
  }

  Future<Map<String, dynamic>> pairDevice(String code, {String? deviceId}) async {
    final path = deviceId == null ? '/sync/devices/pair' : '/sync/devices/$deviceId/pair';
    final response = await _dio.post(path, data: {'code': code});
    return response.data as Map<String, dynamic>;
  }

  Future<void> revokeDevice(String deviceId) => _dio.delete('/sync/devices/$deviceId');

  Future<List<Map<String, dynamic>>> getFolders() async {
    final response = await _dio.get('/sync/folders');
    return (response.data as List).cast<Map<String, dynamic>>();
  }

  Future<Map<String, dynamic>> createFolder(String name) async {
    final response = await _dio.post('/sync/folders', data: {'name': name});
    return response.data as Map<String, dynamic>;
  }

  Future<void> deleteFolder(String folderId) => _dio.delete('/sync/folders/$folderId');

  Future<String> getSyncState() async {
    final response = await _dio.get('/sync/state');
    return response.data['state'] as String;
  }

  Future<String> setSyncState(String action) async {
    final response = await _dio.post('/sync/$action');
    return response.data['state'] as String;
  }
}
