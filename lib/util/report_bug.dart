import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter_email_sender/flutter_email_sender.dart';
import 'package:image_picker/image_picker.dart';
import 'package:hymn_book/model/globals.dart' as globals;
import 'package:package_info_plus/package_info_plus.dart';

class ReportBug extends StatefulWidget {
  const ReportBug({super.key});

  @override
  State<ReportBug> createState() => _ReportBugState();
}

class _ReportBugState extends State<ReportBug> {
  final _formKey = GlobalKey<FormState>();
  final _titleController = TextEditingController();
  final _descriptionController = TextEditingController();

  /// Screenshot/photo attachments: at most [_maxAttachments] images of up to
  /// [_maxAttachmentBytes] each, after resizing and compression.
  static const int _maxAttachments = 3;
  static const int _maxAttachmentBytes = 5 * 1024 * 1024;
  final ImagePicker _imagePicker = ImagePicker();
  final List<XFile> _attachments = [];

  String _selectedCategory = "Bug / Crash";
  bool _isSending = false;
  String _appVersion = globals.app_version;

  final List<String> _categories = [
    "Bug / Crash",
    "Audio / Tune Issue",
    "Lyric Typo / Error",
    "Feature Suggestion",
  ];

  @override
  void initState() {
    super.initState();
    _loadAppVersion();
  }

  /// Reads the installed build's version (e.g. "1.0.3 (5)") so reports always match pubspec.yaml.
  Future<void> _loadAppVersion() async {
    final info = await PackageInfo.fromPlatform();
    if (!mounted) return;
    setState(() => _appVersion = "${info.version} (${info.buildNumber})");
  }

  @override
  void dispose() {
    _titleController.dispose();
    _descriptionController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colorScheme = theme.colorScheme;

    final String platformName = Platform.isAndroid
        ? "Android"
        : Platform.isIOS
            ? "iOS"
            : "Mobile";

    return Scaffold(
      appBar: AppBar(
        title: const Text("Report an Issue"),
        centerTitle: true,
      ),
      body: Form(
        key: _formKey,
        child: ListView(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
          children: <Widget>[
            // Header Info Card
            Card(
              elevation: 1,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
              color: colorScheme.errorContainer.withValues(alpha: 0.25),
              child: Padding(
                padding: const EdgeInsets.all(18),
                child: Row(
                  children: [
                    Container(
                      padding: const EdgeInsets.all(10),
                      decoration: BoxDecoration(
                        color: colorScheme.errorContainer,
                        shape: BoxShape.circle,
                      ),
                      child: Icon(Icons.bug_report_outlined, color: colorScheme.onErrorContainer, size: 26),
                    ),
                    const SizedBox(width: 14),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            "Help Us Improve",
                            style: theme.textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            "Encountered a crash, typo, or audio problem? Let us know so we can fix it promptly.",
                            style: theme.textTheme.bodySmall?.copyWith(height: 1.3),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 20),

            // Issue Category
            Text(
              "ISSUE CATEGORY",
              style: TextStyle(
                fontSize: 12,
                fontWeight: FontWeight.bold,
                letterSpacing: 1.2,
                color: colorScheme.primary,
              ),
            ),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _categories.map((category) {
                final isSelected = _selectedCategory == category;
                return ChoiceChip(
                  label: Text(category),
                  selected: isSelected,
                  onSelected: (selected) {
                    if (selected) {
                      setState(() => _selectedCategory = category);
                    }
                  },
                );
              }).toList(),
            ),
            const SizedBox(height: 20),

            // Brief Title
            TextFormField(
              controller: _titleController,
              decoration: InputDecoration(
                labelText: "Short Summary",
                hintText: "e.g., Hymn #42 stanza 2 typo, Audio cuts off",
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                prefixIcon: const Icon(Icons.title),
              ),
              validator: (value) {
                if (value == null || value.trim().isEmpty) {
                  return "Please provide a brief summary";
                }
                return null;
              },
            ),
            const SizedBox(height: 16),

            // Description
            TextFormField(
              controller: _descriptionController,
              maxLines: 5,
              decoration: InputDecoration(
                labelText: "Detailed Description",
                hintText: "Describe what happened, the hymn number, or steps to reproduce the issue...",
                alignLabelWithHint: true,
                border: OutlineInputBorder(borderRadius: BorderRadius.circular(12)),
                prefixIcon: const Padding(
                  padding: EdgeInsets.only(bottom: 80),
                  child: Icon(Icons.description_outlined),
                ),
              ),
              validator: (value) {
                if (value == null || value.trim().isEmpty) {
                  return "Please provide a description of the issue";
                }
                return null;
              },
            ),
            const SizedBox(height: 16),

            // Screenshot / photo attachments
            _buildAttachments(theme),
            const SizedBox(height: 16),

            // Auto-diagnostics Note
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              decoration: BoxDecoration(
                color: colorScheme.surfaceContainerHighest.withValues(alpha: 0.4),
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: theme.dividerColor.withValues(alpha: 0.15)),
              ),
              child: Row(
                children: [
                  Icon(Icons.info_outline, size: 18, color: theme.hintColor),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      "Device diagnostic data ($platformName \u2022 App v$_appVersion) will be automatically attached to help us debug.",
                      style: theme.textTheme.bodySmall?.copyWith(fontSize: 11, height: 1.3),
                    ),
                  ),
                ],
              ),
            ),
            const SizedBox(height: 24),

            // Submit Button
            SizedBox(
              height: 50,
              child: FilledButton.icon(
                style: FilledButton.styleFrom(
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                ),
                onPressed: _isSending ? null : _submitReport,
                icon: _isSending
                    ? const SizedBox(
                        width: 18,
                        height: 18,
                        child: CircularProgressIndicator.adaptive(strokeWidth: 2),
                      )
                    : const Icon(Icons.send_rounded),
                label: Text(
                  _isSending ? "Preparing Email..." : "Submit Report via Email",
                  style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                ),
              ),
            ),
            const SizedBox(height: 24),
          ],
        ),
      ),
    );
  }

  Widget _buildAttachments(ThemeData theme) {
    final canAddMore = _attachments.length < _maxAttachments;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (_attachments.isNotEmpty) ...[
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              for (final file in _attachments)
                Stack(
                  clipBehavior: Clip.none,
                  children: [
                    ClipRRect(
                      borderRadius: BorderRadius.circular(10),
                      child: Image.file(
                        File(file.path),
                        width: 84,
                        height: 84,
                        fit: BoxFit.cover,
                        cacheWidth: 252,
                      ),
                    ),
                    Positioned(
                      top: -8,
                      right: -8,
                      child: Material(
                        color: theme.colorScheme.error,
                        shape: const CircleBorder(),
                        child: InkWell(
                          customBorder: const CircleBorder(),
                          onTap: _isSending
                              ? null
                              : () => setState(() => _attachments.remove(file)),
                          child: Padding(
                            padding: const EdgeInsets.all(4),
                            child: Icon(Icons.close,
                                size: 14, color: theme.colorScheme.onError),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
            ],
          ),
          const SizedBox(height: 10),
        ],
        OutlinedButton.icon(
          style: OutlinedButton.styleFrom(
            minimumSize: const Size.fromHeight(46),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
          ),
          onPressed: canAddMore && !_isSending ? _pickAttachments : null,
          icon: const Icon(Icons.add_photo_alternate_outlined),
          label: Text(
            "Add screenshot or photo (${_attachments.length}/$_maxAttachments)",
          ),
        ),
        const SizedBox(height: 4),
        Text(
          "Optional. Up to $_maxAttachments images, ${_maxAttachmentBytes ~/ (1024 * 1024)} MB each.",
          style: theme.textTheme.bodySmall?.copyWith(fontSize: 11),
        ),
      ],
    );
  }

  /// Picks screenshots/photos from the gallery, downscaled and compressed so
  /// they stay small enough to email, and rejects any still over the limit.
  Future<void> _pickAttachments() async {
    final remaining = _maxAttachments - _attachments.length;
    if (remaining <= 0) return;

    List<XFile> picked;
    try {
      picked = await _imagePicker.pickMultiImage(
        maxWidth: 1920,
        maxHeight: 1920,
        imageQuality: 80,
        limit: remaining,
      );
    } catch (e) {
      debugPrint("Image picker error: $e");
      _showMessage("Couldn't open your photos. Please try again.");
      return;
    }
    if (picked.isEmpty || !mounted) return;

    final accepted = <XFile>[];
    var tooLarge = 0;
    for (final file in picked.take(remaining)) {
      if (await file.length() <= _maxAttachmentBytes) {
        accepted.add(file);
      } else {
        tooLarge++;
      }
    }
    if (!mounted) return;

    setState(() => _attachments.addAll(accepted));
    if (tooLarge > 0) {
      _showMessage(tooLarge == 1
          ? "1 image was larger than ${_maxAttachmentBytes ~/ (1024 * 1024)} MB and wasn't added."
          : "$tooLarge images were larger than ${_maxAttachmentBytes ~/ (1024 * 1024)} MB and weren't added.");
    } else if (picked.length > remaining) {
      _showMessage("Only $_maxAttachments images can be attached.");
    }
  }

  void _showMessage(String message) {
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  Future<void> _submitReport() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }

    setState(() => _isSending = true);

    final title = _titleController.text.trim();
    final description = _descriptionController.text.trim();
    final platform = Platform.isAndroid ? "Android" : Platform.isIOS ? "iOS" : "Other";
    final appVer = _appVersion.isNotEmpty
        ? _appVersion
        : (await PackageInfo.fromPlatform()).version;

    final emailBody = """
Category: $_selectedCategory
Title: $title

Description:
$description

----------------------------------------
System Diagnostics:
Platform: $platform
App Version: $appVer
Night Mode: ${globals.nightMode}
Active Theme: ${globals.currentThemeKey}
Timestamp: ${DateTime.now().toIso8601String()}
Attachments: ${_attachments.length} image(s)
----------------------------------------
""";

    final Email email = Email(
      body: emailBody,
      subject: '[$_selectedCategory] $title',
      recipients: ['techoveridehub@gmail.com'],
      attachmentPaths: _attachments.map((file) => file.path).toList(),
      isHTML: false,
    );

    try {
      await FlutterEmailSender.send(email);
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text("Email client launched! Please tap send to deliver your report."),
            duration: Duration(seconds: 4),
          ),
        );
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text("Could not open email app: $e")),
        );
      }
    } finally {
      if (mounted) {
        setState(() => _isSending = false);
      }
    }
  }
}
