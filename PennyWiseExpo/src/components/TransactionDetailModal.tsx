import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Switch,
  Image,
  Alert,
  Platform,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withSpring,
  withTiming,
  useSharedValue,
  runOnJS,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { useTheme, Colors } from '../theme';
import { Transaction } from '../types';
import { formatAmount } from '../utils/mockData';
import { useApp } from '../context/AppContext';

interface TransactionDetailModalProps {
  visible: boolean;
  transaction: Transaction | null;
  onClose: () => void;
  onSave: (transaction: Transaction) => void;
}

const getCategoryIcon = (icon: string): keyof typeof Feather.glyphMap => {
  const iconMap: Record<string, keyof typeof Feather.glyphMap> = {
    'shopping-bag': 'shopping-bag',
    'utensils': 'coffee',
    'car': 'truck',
    'briefcase': 'briefcase',
    'film': 'film',
    'file-text': 'file-text',
    'heart': 'heart',
    'shopping-cart': 'shopping-cart',
    'trending-up': 'trending-up',
    'dollar-sign': 'dollar-sign',
    'gift': 'gift',
    'laptop': 'monitor',
    'rotate-ccw': 'rotate-ccw',
    'percent': 'percent',
  };
  return iconMap[icon] || 'folder';
};

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  visible,
  transaction,
  onClose,
  onSave,
}) => {
  const { theme } = useTheme();
  const { transactions } = useApp();
  const [isExpense, setIsExpense] = useState(true);
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState('');
  const [note, setNote] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [showLinkPicker, setShowLinkPicker] = useState(false);
  const [linkedTransaction, setLinkedTransaction] = useState<Transaction | null>(null);
  const [linkType, setLinkType] = useState<'refund' | 'partial_refund'>('refund');

  const translateY = useSharedValue(1000);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible && transaction) {
      setIsExpense(transaction.type === 'expense');
      setTags([]);
      setNote('');
      setAttachments([]);
      setShowLinkPicker(false);
      // Load linked transaction if exists
      if (transaction.linkedTransactionId) {
        const linked = transactions.find(t => t.id === transaction.linkedTransactionId);
        setLinkedTransaction(linked || null);
        setLinkType(transaction.linkType || 'refund');
      } else {
        setLinkedTransaction(null);
      }
      translateY.value = withSpring(0, { damping: 20, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      translateY.value = withTiming(1000, { duration: 250 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible, transaction, transactions]);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const handleClose = () => {
    translateY.value = withTiming(1000, { duration: 250 }, () => {
      runOnJS(onClose)();
    });
    opacity.value = withTiming(0, { duration: 200 });
  };

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tag: string) => {
    setTags(tags.filter(t => t !== tag));
  };

  const handleSave = () => {
    if (transaction) {
      onSave({
        ...transaction,
        type: isExpense ? 'expense' : 'income',
        linkedTransactionId: linkedTransaction?.id,
        linkType: linkedTransaction ? linkType : undefined,
      });
    }
    handleClose();
  };

  const handleLinkTransaction = (txn: Transaction) => {
    setLinkedTransaction(txn);
    setShowLinkPicker(false);
  };

  const handleUnlink = () => {
    setLinkedTransaction(null);
  };

  // Get linkable transactions (expenses for refunds)
  const getLinkableTransactions = () => {
    if (!transaction) return [];
    // If current is income (refund), show expenses to link
    // If current is expense, show incomes (refunds) to link
    return transactions.filter(t =>
      t.id !== transaction.id &&
      t.type !== transaction.type &&
      !t.linkedTransactionId
    );
  };

  const handleAddImage = async () => {
    try {
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required',
          'Please allow access to your photo library to attach images.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Show options
      Alert.alert(
        'Add Attachment',
        'Choose how to add an image',
        [
          {
            text: 'Take Photo',
            onPress: async () => {
              const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
              if (cameraStatus.status !== 'granted') {
                Alert.alert('Permission Required', 'Camera access is needed to take photos.');
                return;
              }
              const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.8,
              });
              if (!result.canceled && result.assets[0]) {
                setAttachments([...attachments, result.assets[0].uri]);
              }
            },
          },
          {
            text: 'Choose from Library',
            onPress: async () => {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                quality: 0.8,
              });
              if (!result.canceled && result.assets[0]) {
                setAttachments([...attachments, result.assets[0].uri]);
              }
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to open image picker. Please try again.');
    }
  };

  const handleRemoveAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  if (!transaction) return null;

  const formatDateTime = (date: Date) => {
    return date.toLocaleString('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Modal visible={visible} transparent animationType="none">
      <View style={styles.container}>
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <TouchableOpacity style={styles.backdropTouch} onPress={handleClose} />
        </Animated.View>

        <Animated.View style={[styles.modal, { backgroundColor: theme.colors.background }, modalStyle]}>
          {/* Handle */}
          <View style={styles.handleContainer}>
            <View style={[styles.handle, { backgroundColor: theme.colors.divider }]} />
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.categoryIcon, { backgroundColor: `${transaction.categoryColor}20` }]}>
                <Feather
                  name={getCategoryIcon(transaction.categoryIcon)}
                  size={28}
                  color={transaction.categoryColor}
                />
              </View>
              <View style={styles.headerInfo}>
                <Text style={[styles.title, { color: theme.colors.text }]}>
                  {transaction.title}
                </Text>
                <Text style={[styles.category, { color: theme.colors.textSecondary }]}>
                  {transaction.category}
                </Text>
              </View>
              <Text
                style={[
                  styles.amount,
                  { color: isExpense ? theme.colors.expense : theme.colors.income },
                ]}
              >
                {isExpense ? '-' : '+'}{formatAmount(transaction.amount)}
              </Text>
            </View>

            {/* Date & Time */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.sectionRow}>
                <Feather name="clock" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.sectionText, { color: theme.colors.text }]}>
                  {formatDateTime(transaction.date)}
                </Text>
              </View>
            </View>

            {/* Transaction Type Toggle */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.toggleRow}>
                <View style={styles.toggleLeft}>
                  <Feather
                    name={isExpense ? 'arrow-down-left' : 'arrow-up-right'}
                    size={18}
                    color={isExpense ? theme.colors.expense : theme.colors.income}
                  />
                  <Text style={[styles.sectionText, { color: theme.colors.text }]}>
                    Mark as {isExpense ? 'Expense' : 'Income'}
                  </Text>
                </View>
                <Switch
                  value={isExpense}
                  onValueChange={setIsExpense}
                  trackColor={{ false: theme.colors.income, true: theme.colors.expense }}
                  thumbColor={Colors.white}
                />
              </View>
              <Text style={[styles.toggleHint, { color: theme.colors.textTertiary }]}>
                Toggle to change transaction type
              </Text>
            </View>

            {/* Original SMS */}
            {transaction.smsPreview && (
              <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
                <View style={styles.sectionHeader}>
                  <Feather name="message-square" size={18} color={theme.colors.textSecondary} />
                  <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                    Original SMS
                  </Text>
                </View>
                <View style={[styles.smsBox, { backgroundColor: theme.colors.divider }]}>
                  <Text style={[styles.smsText, { color: theme.colors.text }]}>
                    {transaction.smsPreview}
                  </Text>
                </View>
              </View>
            )}

            {/* Linked Transaction / Refund */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.sectionHeader}>
                <Feather name="link" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                  Linked Transaction
                </Text>
              </View>

              {linkedTransaction ? (
                <View>
                  <View style={[styles.linkedTxnCard, { backgroundColor: theme.colors.divider }]}>
                    <View style={[styles.linkedTxnIcon, { backgroundColor: `${linkedTransaction.categoryColor}20` }]}>
                      <Feather
                        name={getCategoryIcon(linkedTransaction.categoryIcon)}
                        size={18}
                        color={linkedTransaction.categoryColor}
                      />
                    </View>
                    <View style={styles.linkedTxnInfo}>
                      <Text style={[styles.linkedTxnTitle, { color: theme.colors.text }]} numberOfLines={1}>
                        {linkedTransaction.title}
                      </Text>
                      <Text style={[styles.linkedTxnAmount, { color: linkedTransaction.type === 'expense' ? theme.colors.expense : theme.colors.income }]}>
                        {linkedTransaction.type === 'expense' ? '-' : '+'}{formatAmount(linkedTransaction.amount)}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={handleUnlink} style={styles.unlinkBtn}>
                      <Feather name="x" size={18} color={theme.colors.textTertiary} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.linkTypeRow}>
                    <TouchableOpacity
                      style={[
                        styles.linkTypeBtn,
                        linkType === 'refund' && { backgroundColor: `${Colors.primaryGradientStart}20` },
                      ]}
                      onPress={() => setLinkType('refund')}
                    >
                      <Feather
                        name="rotate-ccw"
                        size={14}
                        color={linkType === 'refund' ? Colors.primaryGradientStart : theme.colors.textTertiary}
                      />
                      <Text style={{ color: linkType === 'refund' ? Colors.primaryGradientStart : theme.colors.textTertiary, fontSize: 12 }}>
                        Full Refund
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[
                        styles.linkTypeBtn,
                        linkType === 'partial_refund' && { backgroundColor: `${Colors.primaryGradientStart}20` },
                      ]}
                      onPress={() => setLinkType('partial_refund')}
                    >
                      <Feather
                        name="percent"
                        size={14}
                        color={linkType === 'partial_refund' ? Colors.primaryGradientStart : theme.colors.textTertiary}
                      />
                      <Text style={{ color: linkType === 'partial_refund' ? Colors.primaryGradientStart : theme.colors.textTertiary, fontSize: 12 }}>
                        Partial Refund
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : showLinkPicker ? (
                <View>
                  <Text style={[styles.linkPickerHint, { color: theme.colors.textSecondary }]}>
                    Select a transaction to link as refund:
                  </Text>
                  <ScrollView style={styles.linkPickerList} nestedScrollEnabled>
                    {getLinkableTransactions().slice(0, 5).map((txn) => (
                      <TouchableOpacity
                        key={txn.id}
                        style={[styles.linkPickerItem, { backgroundColor: theme.colors.divider }]}
                        onPress={() => handleLinkTransaction(txn)}
                      >
                        <View style={[styles.linkedTxnIcon, { backgroundColor: `${txn.categoryColor}20` }]}>
                          <Feather name={getCategoryIcon(txn.categoryIcon)} size={16} color={txn.categoryColor} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={[styles.linkPickerItemTitle, { color: theme.colors.text }]} numberOfLines={1}>
                            {txn.title}
                          </Text>
                          <Text style={[{ fontSize: 11, color: theme.colors.textTertiary }]}>
                            {txn.category}
                          </Text>
                        </View>
                        <Text style={{ color: txn.type === 'expense' ? theme.colors.expense : theme.colors.income, fontSize: 13, fontWeight: '600' }}>
                          {formatAmount(txn.amount)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                  <TouchableOpacity
                    style={styles.cancelLinkBtn}
                    onPress={() => setShowLinkPicker(false)}
                  >
                    <Text style={{ color: theme.colors.textSecondary, fontSize: 13 }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.linkButton, { backgroundColor: theme.colors.divider }]}
                  onPress={() => setShowLinkPicker(true)}
                >
                  <Feather name="link" size={18} color={Colors.primaryGradientStart} />
                  <Text style={{ color: Colors.primaryGradientStart, fontSize: 14, fontWeight: '500' }}>
                    Link as Refund
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Tags */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.sectionHeader}>
                <Feather name="tag" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                  Tags
                </Text>
              </View>
              <View style={styles.tagsContainer}>
                {tags.map((tag, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.tag, { backgroundColor: `${Colors.primaryGradientStart}20` }]}
                    onPress={() => handleRemoveTag(tag)}
                  >
                    <Text style={{ color: Colors.primaryGradientStart, fontSize: 13 }}>{tag}</Text>
                    <Feather name="x" size={14} color={Colors.primaryGradientStart} />
                  </TouchableOpacity>
                ))}
                <View style={[styles.addTagInput, { backgroundColor: theme.colors.divider }]}>
                  <TextInput
                    style={[styles.tagInput, { color: theme.colors.text }]}
                    placeholder="Add tag..."
                    placeholderTextColor={theme.colors.textTertiary}
                    value={newTag}
                    onChangeText={setNewTag}
                    onSubmitEditing={handleAddTag}
                  />
                  <TouchableOpacity onPress={handleAddTag}>
                    <Feather name="plus" size={18} color={Colors.primaryGradientStart} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Attachments */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.sectionHeader}>
                <Feather name="image" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                  Attachments ({attachments.length})
                </Text>
              </View>
              <View style={styles.attachmentsContainer}>
                {attachments.map((uri, index) => (
                  <View key={index} style={styles.attachmentThumb}>
                    <Image source={{ uri }} style={styles.attachmentImage} />
                    <TouchableOpacity
                      style={styles.removeAttachmentBtn}
                      onPress={() => handleRemoveAttachment(index)}
                    >
                      <View style={styles.removeAttachmentIcon}>
                        <Feather name="x" size={12} color={Colors.white} />
                      </View>
                    </TouchableOpacity>
                  </View>
                ))}
                <TouchableOpacity
                  style={[styles.addAttachment, { backgroundColor: theme.colors.divider }]}
                  onPress={handleAddImage}
                >
                  <Feather name="plus" size={24} color={theme.colors.textTertiary} />
                </TouchableOpacity>
              </View>
            </View>

            {/* Note */}
            <View style={[styles.section, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.sectionHeader}>
                <Feather name="edit-3" size={18} color={theme.colors.textSecondary} />
                <Text style={[styles.sectionLabel, { color: theme.colors.textSecondary }]}>
                  Note
                </Text>
              </View>
              <TextInput
                style={[styles.noteInput, { color: theme.colors.text, backgroundColor: theme.colors.divider }]}
                placeholder="Add a note..."
                placeholderTextColor={theme.colors.textTertiary}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Save Button */}
            <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
              <LinearGradient
                colors={[Colors.primaryGradientStart, Colors.primaryGradientEnd]}
                style={styles.saveButtonGradient}
              >
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  backdropTouch: {
    flex: 1,
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingHorizontal: 24,
  },
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 8,
  },
  categoryIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    marginLeft: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  category: {
    fontSize: 14,
  },
  amount: {
    fontSize: 22,
    fontWeight: '700',
  },
  section: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionText: {
    fontSize: 15,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  toggleHint: {
    fontSize: 12,
    marginTop: 8,
  },
  smsBox: {
    padding: 12,
    borderRadius: 10,
  },
  smsText: {
    fontSize: 13,
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  addTagInput: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  tagInput: {
    fontSize: 13,
    minWidth: 80,
  },
  attachmentsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  attachmentThumb: {
    width: 70,
    height: 70,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  attachmentImage: {
    width: '100%',
    height: '100%',
  },
  removeAttachmentBtn: {
    position: 'absolute',
    top: -4,
    right: -4,
    zIndex: 1,
  },
  removeAttachmentIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addAttachment: {
    width: 70,
    height: 70,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#E2E8F0',
  },
  noteInput: {
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    marginTop: 8,
  },
  saveButtonGradient: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  saveButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  linkedTxnCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },
  linkedTxnIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  linkedTxnInfo: {
    flex: 1,
  },
  linkedTxnTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  linkedTxnAmount: {
    fontSize: 13,
    fontWeight: '600',
  },
  unlinkBtn: {
    padding: 6,
  },
  linkTypeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  linkTypeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 14,
    borderRadius: 12,
  },
  linkPickerHint: {
    fontSize: 12,
    marginBottom: 10,
  },
  linkPickerList: {
    maxHeight: 180,
  },
  linkPickerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    marginBottom: 6,
    gap: 10,
  },
  linkPickerItemTitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  cancelLinkBtn: {
    alignItems: 'center',
    paddingVertical: 10,
  },
});
