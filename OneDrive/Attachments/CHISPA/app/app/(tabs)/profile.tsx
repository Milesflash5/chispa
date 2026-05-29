import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { router } from 'expo-router';
import { SafeLayout } from '@/components/layout/SafeLayout';
import { theme, CEFR_COLORS, CEFR_DESCRIPTIONS } from '@/utils/theme';
import { useUserStore } from '@/stores/userStore';
import { setPlacementResult } from '@/services/database';

const DAILY_OPTIONS = [10, 15, 20, 30, 45, 60];
const WEEKLY_OPTIONS = [3, 4, 5, 6, 7];

export default function ProfileScreen() {
  const { user, updateName, updateGoals, loadUser } = useUserStore();
  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name ?? '');
  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [pendingDaily, setPendingDaily] = useState(user?.dailyTimeGoalMinutes ?? 20);
  const [pendingWeekly, setPendingWeekly] = useState(user?.weeklyGoalDays ?? 5);

  if (!user) return null;

  const handleSaveName = async () => {
    if (nameInput.trim()) {
      await updateName(nameInput.trim());
      setEditing(false);
    }
  };

  const handleSaveGoals = async () => {
    await updateGoals(pendingDaily, pendingWeekly);
    setGoalModalVisible(false);
  };

  const handleRetakePlacement = () => {
    Alert.alert(
      'Retake Placement Test',
      'This will reset your level placement. Your XP and progress will be kept.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Retake',
          style: 'destructive',
          onPress: async () => {
            // Clear placement flag then go to placement
            await setPlacementResult('A1'); // will be overwritten
            router.replace('/placement');
          },
        },
      ]
    );
  };

  const levelColor = CEFR_COLORS[user.cefrLevel];

  return (
    <SafeLayout>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
        </View>

        {/* Avatar / name */}
        <View style={styles.avatarSection}>
          <View style={[styles.avatar, { backgroundColor: theme.colors.primaryLight }]}>
            <Text style={styles.avatarEmoji}>🧑‍🎓</Text>
          </View>
          {editing ? (
            <View style={styles.nameEditRow}>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                style={styles.nameInput}
                autoFocus
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <Pressable style={styles.saveBtn} onPress={handleSaveName}>
                <Text style={styles.saveBtnText}>Save</Text>
              </Pressable>
            </View>
          ) : (
            <Pressable onPress={() => { setNameInput(user.name); setEditing(true); }}>
              <Text style={styles.name}>{user.name} ✎</Text>
            </Pressable>
          )}
          <View style={[styles.levelBadge, { backgroundColor: levelColor }]}>
            <Text style={styles.levelBadgeText}>
              {user.cefrLevel} · {CEFR_DESCRIPTIONS[user.cefrLevel]}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsGrid}>
          {[
            { label: 'Total XP', value: user.xp.toString(), emoji: '⭐' },
            { label: 'Day Streak', value: `${user.streakDays}`, emoji: '🔥' },
            { label: 'Level', value: user.cefrLevel, emoji: '📊' },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Learning Settings</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              label="Daily Practice Goal"
              value={`${user.dailyTimeGoalMinutes ?? 20} min/day`}
              emoji="⏱️"
              onPress={() => {
                setPendingDaily(user.dailyTimeGoalMinutes ?? 20);
                setPendingWeekly(user.weeklyGoalDays ?? 5);
                setGoalModalVisible(true);
              }}
            />
            <View style={styles.divider} />
            <SettingRow
              label="Weekly Goal"
              value={`${user.weeklyGoalDays ?? 5} days/week`}
              emoji="📅"
              onPress={() => {
                setPendingDaily(user.dailyTimeGoalMinutes ?? 20);
                setPendingWeekly(user.weeklyGoalDays ?? 5);
                setGoalModalVisible(true);
              }}
            />
            <View style={styles.divider} />
            <SettingRow
              label="Retake Placement Test"
              value="Reset level"
              emoji="📋"
              onPress={handleRetakePlacement}
            />
          </View>
        </View>

        {/* Goal editing modal */}
        <Modal visible={goalModalVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setGoalModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Goals</Text>
              <Pressable onPress={() => setGoalModalVisible(false)}>
                <Text style={styles.modalClose}>✕</Text>
              </Pressable>
            </View>

            <Text style={styles.modalSectionLabel}>Daily practice (minutes)</Text>
            <View style={styles.chipRow}>
              {DAILY_OPTIONS.map((v) => (
                <Pressable
                  key={v}
                  style={[styles.chip, pendingDaily === v && styles.chipSelected]}
                  onPress={() => setPendingDaily(v)}
                >
                  <Text style={[styles.chipText, pendingDaily === v && styles.chipTextSelected]}>
                    {v} min
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.modalSectionLabel}>Days per week</Text>
            <View style={styles.chipRow}>
              {WEEKLY_OPTIONS.map((v) => (
                <Pressable
                  key={v}
                  style={[styles.chip, pendingWeekly === v && styles.chipSelected]}
                  onPress={() => setPendingWeekly(v)}
                >
                  <Text style={[styles.chipText, pendingWeekly === v && styles.chipTextSelected]}>
                    {v} days
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable style={styles.modalSaveBtn} onPress={handleSaveGoals}>
              <Text style={styles.modalSaveBtnText}>Save Goals</Text>
            </Pressable>
          </View>
        </Modal>

        <View style={{ height: theme.spacing.xxxl }} />
      </ScrollView>
    </SafeLayout>
  );
}

function SettingRow({
  label,
  value,
  emoji,
  onPress,
}: {
  label: string;
  value: string;
  emoji: string;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.settingRow} onPress={onPress}>
      <Text style={styles.settingEmoji}>{emoji}</Text>
      <Text style={styles.settingLabel}>{label}</Text>
      <Text style={styles.settingValue}>{value}</Text>
      <Text style={styles.settingArrow}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: theme.spacing.lg,
    paddingBottom: 0,
  },
  title: {
    fontSize: theme.typography.sizes.xxl,
    fontWeight: theme.typography.weights.black,
    color: theme.colors.text,
  },

  avatarSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  avatarEmoji: { fontSize: 48 },
  name: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  nameInput: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
    borderBottomWidth: 2,
    borderBottomColor: theme.colors.primary,
    minWidth: 150,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 4,
  },
  saveBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
  },
  saveBtnText: {
    color: theme.colors.textInverse,
    fontWeight: theme.typography.weights.bold,
    fontSize: theme.typography.sizes.sm,
  },
  levelBadge: {
    borderRadius: theme.borderRadius.full,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    ...theme.shadows.xs,
  },
  levelBadgeText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },

  statsGrid: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  statEmoji: { fontSize: 24 },
  statValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  statLabel: {
    fontSize: 10,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.medium,
  },

  section: {
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },

  settingsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
  },
  settingEmoji: { fontSize: 22, width: 30 },
  settingLabel: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.medium,
    color: theme.colors.text,
  },
  settingValue: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.textSecondary,
  },
  settingArrow: {
    fontSize: 20,
    color: theme.colors.textMuted,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.borderLight,
    marginLeft: theme.spacing.lg + 30 + theme.spacing.md,
  },

  modalContainer: {
    flex: 1,
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.background,
    gap: theme.spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
  },
  modalTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: theme.typography.weights.extrabold,
    color: theme.colors.text,
  },
  modalClose: {
    fontSize: 20,
    color: theme.colors.textMuted,
    fontWeight: theme.typography.weights.bold,
  },
  modalSectionLabel: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.bold,
    color: theme.colors.text,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  chip: {
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  chipSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: theme.colors.primaryFaint,
  },
  chipText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: theme.typography.weights.semibold,
    color: theme.colors.text,
  },
  chipTextSelected: { color: theme.colors.primary },
  modalSaveBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderBottomWidth: 3,
    borderBottomColor: theme.colors.primaryDark,
    marginTop: theme.spacing.lg,
  },
  modalSaveBtnText: {
    color: theme.colors.textInverse,
    fontSize: theme.typography.sizes.md,
    fontWeight: theme.typography.weights.extrabold,
  },
});
