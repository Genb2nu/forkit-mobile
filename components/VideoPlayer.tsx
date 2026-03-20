// ============================================================
// ForkIt  VideoPlayer
// YouTube via WebView iframe, Facebook badge, video_note
// ============================================================
import { View, Text, StyleSheet, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { Colors } from '@/constants/Colors';
import { detectVideoType, buildEmbedUrl } from '@/lib/video';

interface VideoPlayerProps {
  videoUrl: string;
  videoNote?: string | null;
}

export default function VideoPlayer({ videoUrl, videoNote }: VideoPlayerProps) {
  const type = detectVideoType(videoUrl);
  if (!type) return null;

  const embedUrl = buildEmbedUrl(videoUrl);

  // YouTube: use WebView with iframe HTML (expo-video doesn't support YT)
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #0f0d0a; }
        .container { position: relative; width: 100%; padding-top: 56.25%; }
        iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; border-radius: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <iframe
          src="${embedUrl}"
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
        ></iframe>
      </div>
    </body>
    </html>
  `;

  return (
    <View style={styles.wrapper}>
      {/* Section label */}
      <Text style={styles.sectionLabel}>Video</Text>

      {/* 16:9 WebView container */}
      <View style={styles.videoContainer}>
        <WebView
          source={{ html }}
          style={styles.webview}
          scrollEnabled={false}
          javaScriptEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={Platform.OS === 'android'}
          originWhitelist={['*']}
        />
      </View>

      {/* Platform badge */}
      <View style={styles.badgeRow}>
        <View style={[styles.platformBadge, type === 'youtube' ? styles.ytBadge : styles.fbBadge]}>
          <Text style={styles.badgeText}>
            {type === 'youtube' ? ' YouTube' : ' Facebook'}
          </Text>
        </View>
      </View>

      {/* Video note callout */}
      {videoNote ? (
        <View style={styles.noteBox}>
          <Text style={styles.noteText}> {videoNote}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    marginTop: 20,
    gap: 10,
  },
  sectionLabel: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 13,
    color: Colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: Colors.bg3,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  badgeRow: {
    flexDirection: 'row',
  },
  platformBadge: {
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  ytBadge: {
    backgroundColor: 'rgba(239,68,68,0.15)',
  },
  fbBadge: {
    backgroundColor: 'rgba(59,89,152,0.15)',
  },
  badgeText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 11,
    color: Colors.cream,
  },
  noteBox: {
    backgroundColor: 'rgba(249,115,22,0.08)',
    borderLeftWidth: 3,
    borderLeftColor: Colors.fire,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  noteText: {
    fontFamily: 'DMSans_400Regular',
    fontSize: 13,
    color: 'rgba(245,240,232,0.8)',
    lineHeight: 19,
  },
});