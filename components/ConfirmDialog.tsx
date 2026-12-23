import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SPACING, TYPOGRAPHY } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from './Button';

/** 全角（ＯＫ）や小文字、前後の空白は、そのまま受け入れる。 */
const isOk = (text: string): boolean => text.normalize('NFKC').trim().toUpperCase() === 'OK';

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  /** 実行ボタンの文字。 */
  confirmTitle: string;
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

/** 元に戻せない操作の前に、OK と入力してもらう。 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  title,
  message,
  confirmTitle,
  onConfirm,
  onCancel,
}) => {
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const ink = { color: colors.primary[800] };

  useEffect(() => {
    if (visible) setText('');
  }, [visible]);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        {/* 小さな画面でキーボードが出ても、ボタンまで届くようにする */}
        <ScrollView
          style={[styles.dialog, { backgroundColor: colors.background.ivory }]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          accessibilityViewIsModal
        >
          <Text style={[styles.title, ink]} accessibilityRole="header">{title}</Text>
          <Text style={[styles.message, ink]}>{message}</Text>
          <Text style={[styles.message, styles.guide, ink]}>よければ、下に OK と入力してください。</Text>
          <TextInput
            style={[styles.input, ink, { borderColor: colors.primary[300], backgroundColor: colors.background.cream }]}
            value={text}
            onChangeText={setText}
            placeholder="OK"
            placeholderTextColor={colors.primary[400]}
            autoCapitalize="characters"
            autoCorrect={false}
            accessibilityLabel="OK と入力"
          />
          <Button title={confirmTitle} onPress={confirm} disabled={!isOk(text)} loading={busy} variant="secondary" fullWidth />
          <Button title="やめる" onPress={onCancel} disabled={busy} variant="outline" fullWidth />
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(0, 0, 0, 0.5)' },
  dialog: { width: '100%', maxWidth: 420, alignSelf: 'center', flexGrow: 0, flexShrink: 1, borderRadius: 22 },
  content: { padding: 20, gap: 12 },
  title: { fontSize: 20, lineHeight: 30, fontWeight: '700' },
  message: { fontSize: 15, lineHeight: 24 },
  guide: { fontWeight: '700' },
  input: { minHeight: 52, paddingHorizontal: SPACING.md, borderWidth: 1.5, borderRadius: 16, fontSize: TYPOGRAPHY.fontSize.lg, textAlign: 'center' },
});
