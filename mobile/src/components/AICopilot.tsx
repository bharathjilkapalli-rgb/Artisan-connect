import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, ScrollView, ActivityIndicator, Image } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../theme';
import { chatAPI } from '../services/api';
import { useLanguage } from '../context/LanguageContext';
import { useUser } from '../context/UserContext';

export default function AICopilot() {
  const [visible, setVisible] = useState(false);
  const [input, setInput] = useState('');
  const { t, language } = useLanguage();
  const { user } = useUser();
  const [messages, setMessages] = useState<{role: string; text: string}[]>([
    { role: 'assistant', text: 'नमस्ते! मैं Vishwas AI हूँ। आपकी क्या सहायता कर सकता हूँ?\n\nHello! I am Vishwas AI. How can I help you today?' }
  ]);
  const [loading, setLoading] = useState(false);

  if (!user.id) return null;

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const context = `User: ${user.name || 'Artisan'}, Craft: ${user.craftCategory || 'General'}, Products: ${user.products?.length || 0}`;
      const result = await chatAPI.send(input, language, context);
      setMessages(prev => [...prev, { role: 'assistant', text: result.data.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', text: `${t('I can help you with')}:\n• ${t('Adding products')}\n• ${t('Pricing suggestions')}\n• ${t('Business insights')}\n\n${t('Please try again.')}` }]);
    }
    setLoading(false);
  };

  const suggestions = [
    t('Add a new product'),
    t('Show my best products'),
    t('Suggest a price'),
    t('How are my sales?'),
  ];

  return (
    <>
      <TouchableOpacity style={styles.fab} onPress={() => setVisible(true)}>
        <Image source={require('../../assets/logo2.png')} style={styles.fabLogo} />
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>{t('Ask Vishwas')}</Text>
                <Text style={styles.modalSubtitle}>{t('AI Business Assistant')}</Text>
              </View>
              <TouchableOpacity onPress={() => setVisible(false)}>
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.messagesContainer}>
              {messages.map((msg, i) => (
                <View key={i} style={[styles.messageBubble, msg.role === 'user' ? styles.userBubble : styles.assistantBubble]}>
                  <Text style={[styles.messageText, msg.role === 'user' && styles.userMessageText]}>
                    {msg.text}
                  </Text>
                </View>
              ))}
              {loading && (
                <View style={styles.assistantBubble}>
                  <ActivityIndicator color={COLORS.primary} size="small" />
                </View>
              )}
            </ScrollView>

            {messages.length <= 1 && (
              <View style={styles.suggestions}>
                {suggestions.map((s, i) => (
                  <TouchableOpacity key={i} style={styles.suggestionChip} onPress={() => { setInput(s); }}>
                    <Text style={styles.suggestionText}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={input}
                onChangeText={setInput}
                placeholder={t('Ask me anything...')}
                placeholderTextColor={COLORS.textSecondary}
                onSubmitEditing={sendMessage}
                returnKeyType="send"
              />
              <TouchableOpacity style={styles.sendButton} onPress={sendMessage}>
                <Text style={styles.sendIcon}>→</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 90,
    left: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: COLORS.primary,
    ...SHADOWS.lg,
    zIndex: 100,
  },
  fabLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  fabIcon: { fontSize: 24, color: COLORS.textWhite },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    maxHeight: '85%',
    paddingBottom: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.base,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: { fontSize: FONTS.lg, fontWeight: 'bold', color: COLORS.text },
  modalSubtitle: { fontSize: FONTS.sm, color: COLORS.textSecondary },
  closeIcon: { fontSize: 20, color: COLORS.textSecondary, padding: SPACING.sm },
  messagesContainer: { padding: SPACING.base, maxHeight: 400 },
  messageBubble: {
    maxWidth: '80%',
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    marginBottom: SPACING.sm,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surfaceAlt,
    borderBottomLeftRadius: 4,
  },
  messageText: { fontSize: FONTS.md, color: COLORS.text, lineHeight: 22 },
  userMessageText: { color: COLORS.textWhite },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.base,
    paddingBottom: SPACING.sm,
  },
  suggestionChip: {
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.primary + '30',
  },
  suggestionText: { fontSize: FONTS.sm, color: COLORS.primary },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.base,
    paddingTop: SPACING.sm,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.base,
    paddingVertical: SPACING.md,
    fontSize: FONTS.md,
    color: COLORS.text,
    marginRight: SPACING.sm,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: { fontSize: 20, color: COLORS.textWhite, fontWeight: 'bold' },
});
