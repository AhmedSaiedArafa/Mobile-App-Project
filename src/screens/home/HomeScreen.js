import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { useAppState } from '../../state/AppState';
import * as transactionsApi from '../../services/api/transactions';
import { ActionTile, BalanceCard, Button, CircleButton, Screen, SectionHeader, ThemeToggle, TransactionRow } from '../../components';

export default function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, loc } = useI18n();
  const { unreadCount, user } = useAppState();
  const [recentTx, setRecentTx] = useState(null);
  const [txError, setTxError] = useState(false);
  const [txLoading, setTxLoading] = useState(true);

  const loadRecent = useCallback(async () => {
    setTxLoading(true);
    setTxError(false);
    try {
      const res = await transactionsApi.getTransactions({ limit: 4 });
      const list = (res.data || res || []).map(mapTx);
      setRecentTx(list);
    } catch {
      setTxError(true);
    } finally {
      setTxLoading(false);
    }
  }, []);

  useEffect(() => { loadRecent(); }, [loadRecent]);

  const actions = [
    { key: 'send', testID: 'action-send', icon: 'paper-plane', accent: 'purple', title: t('home.sendMoney'), onPress: () => navigation.navigate('Transfer') },
    { key: 'bills', testID: 'action-bills', icon: 'wallet', accent: 'green', title: t('home.payBills'), onPress: () => navigation.navigate('BillCategories') },
    { key: 'accounts', testID: 'action-accounts', icon: 'business', accent: 'blue', title: t('home.manageAccounts'), onPress: () => navigation.navigate('Accounts') },
    { key: 'history', testID: 'action-history', icon: 'time', accent: 'orange', title: t('home.history'), onPress: () => navigation.navigate('TransactionHistory') },
  ];

  return (
    <Screen>
      <View className="flex-row items-center justify-between mb-5">
        <View className="flex-row items-center gap-3">
          <Pressable onPress={() => navigation.navigate('Profile')} className="w-[54px] h-[54px] rounded-full items-center justify-center border-[3px] bg-primary-soft border-surface active:opacity-70">
            <Ionicons name="person" size={26} color={colors.onSoft} />
          </Pressable>
          <View>
            <Text className="text-sm text-muted">{t('home.greeting')}</Text>
            <Text className="text-[22px] font-extrabold mt-0.5 text-ink">{loc(user, 'fullName')} </Text>
            <Text className="text-[13px] mt-1 text-muted">{t('home.tagline')}</Text>
          </View>
        </View>
        <View className="flex-row items-center gap-3">
          <ThemeToggle size={44} />
          <CircleButton icon="notifications-outline" badge={unreadCount > 0} size={44} onPress={() => navigation.navigate('Notifications')} />
        </View>
      </View>

      <BalanceCard onPress={() => navigation.navigate('Accounts')} onAccountsPress={() => navigation.navigate('Accounts')} />

      <View className="flex-row mt-[22px] -mx-1">
        {actions.map(({ key, ...a }) => (
          <ActionTile key={key} {...a} />
        ))}
      </View>

      <SectionHeader title={t('home.recent')} onAction={() => navigation.navigate('TransactionHistory')} />
      {txLoading ? (
        <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 20 }} />
      ) : txError ? (
        <View className="items-center py-5">
          <Text className="text-sm text-muted mb-2">{t('common.loadError')}</Text>
          <Button title={t('common.tryAgain')} variant="secondary" onPress={loadRecent} />
        </View>
      ) : recentTx && recentTx.length ? (
        recentTx.map((tx, i) => (
          <TransactionRow key={tx.id} item={tx} last={i === recentTx.length - 1} />
        ))
      ) : (
        <Text className="text-center py-5 text-sm text-muted">{t('common.noData')}</Text>
      )}
    </Screen>
  );
}

function mapTx(t) {
  const icon = t.type === 'received' ? 'arrow-down' : t.type === 'bill' ? 'document-text-outline' : 'paper-plane';
  const accent = t.type === 'received' ? 'green' : t.type === 'bill' ? 'blue' : 'purple';
  return {
    id: t.id,
    title: t.title || '',
    titleAr: t.title_ar || t.titleAr || t.title || '',
    meta: t.subtitle || t.meta || '',
    metaAr: t.subtitle_ar || t.subtitleAr || t.metaAr || '',
    amount: parseFloat(t.amount) || 0,
    icon,
    accent,
  };
}
