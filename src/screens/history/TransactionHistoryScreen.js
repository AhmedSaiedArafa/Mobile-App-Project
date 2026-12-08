import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { formatMoney } from '../../utils/format';
import * as transactionsApi from '../../services/api/transactions';
import { Button, Card, Header, Screen, StatusPill } from '../../components';

// Filters & groups
const FILTERS = ['all', 'sent', 'received', 'bill'];
const GROUPS = ['Today', 'Earlier'];

// Helpers
function signedAmount(item, egp) {
  const sign = item.amount < 0 ? '−' : '+';
  return `${sign} ${formatMoney(Math.abs(item.amount))} ${egp}`;
}

// Transaction row
function TransactionRow({ item, onPress, loc, colors, t }) {
  const isReceived = item.type === 'received';
  const iconName = item.type === 'sent' ? 'paper-plane' : item.type === 'received' ? 'arrow-down' : 'document-text-outline';
  return (
    <Pressable onPress={onPress} className="flex-row items-center justify-between py-3 active:opacity-70">
      <View className="flex-1 flex-row items-center gap-3">
        <View className={`h-11 w-11 items-center justify-center rounded-full ${isReceived ? 'bg-success-soft' : 'bg-primary-soft'}`}>
          <Ionicons name={iconName} size={20} color={isReceived ? colors.success : colors.primary} />
        </View>
        <View className="flex-1">
          <Text className="text-[14px] font-bold text-ink" numberOfLines={1}>{loc(item, 'title')}</Text>
          <Text className="text-xs text-muted">{loc(item, 'subtitle')}</Text>
        </View>
      </View>
      <View className="ml-3 items-end gap-1">
        <Text className={`text-[13px] font-bold ${isReceived ? 'text-success' : 'text-ink'}`}>{signedAmount(item, t('common.egp'))}</Text>
        <StatusPill label={t('common.completed')} />
      </View>
    </Pressable>
  );
}

// Screen
export default function TransactionHistoryScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t, loc } = useI18n();
  // Optional starting filter, e.g. { filter: 'bill' }
  const initialFilter = FILTERS.includes(route?.params?.filter) ? route.params.filter : 'all';
  const [filter, setFilter] = useState(initialFilter);
  useEffect(() => { setFilter(initialFilter); }, [initialFilter]);
  const [transactions, setTransactions] = useState(null);
  const [txLoading, setTxLoading] = useState(true);
  const [txError, setTxError] = useState(false);

  const loadTx = useCallback(async (type) => {
    setTxLoading(true);
    setTxError(false);
    try {
      const res = await transactionsApi.getTransactions({ limit: 50, type: type === 'all' ? undefined : type });
      const list = (res.data || res || []).map((tx) => ({
        ...tx,
        title: tx.title || '', titleAr: tx.title_ar || tx.titleAr || tx.title || '',
        subtitle: tx.subtitle || '', subtitleAr: tx.subtitle_ar || tx.subtitleAr || '',
        amount: parseFloat(tx.amount) || 0,
        group: tx.group || 'Earlier',
      }));
      setTransactions(list);
    } catch {
      setTxError(true);
    } finally {
      setTxLoading(false);
    }
  }, []);

  useEffect(() => { loadTx(filter); }, [filter, loadTx]);

  const shown = (transactions || []).filter((tx) => filter === 'all' || tx.type === filter);

  return (
    <Screen
      header={<Header title={t('history.title')} />}
      scroll
    >
      <View className="flex-row gap-2 mb-4">
        {FILTERS.map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            className={`h-10 flex-1 items-center justify-center rounded-2xl border ${
              filter === f ? 'border-primary bg-primary' : 'border-line bg-surface'
            }`}
          >
            <Text className={`text-[13px] font-semibold ${filter === f ? 'text-white' : 'text-primary'}`}>
              {t(`history.filters.${f}`)}
            </Text>
          </Pressable>
        ))}
      </View>

      {txLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : txError ? (
        <View className="items-center mt-10">
          <Text className="text-sm text-muted mb-3">{t('common.loadError')}</Text>
          <Button title={t('common.tryAgain')} variant="secondary" onPress={() => loadTx(filter)} />
        </View>
      ) : shown.length === 0 ? (
        <Text className="mt-10 text-center text-sm text-muted">{t('history.empty')}</Text>
      ) : null}

      {!txLoading && !txError ? GROUPS.map((group) => {
        const items = shown.filter((tx) => tx.group === group);
        if (items.length === 0) return null;
        return (
          <View key={group} className="mb-4">
            <Text className="mb-2 text-[13px] font-semibold text-muted">{t(`history.groups.${group}`)}</Text>
            <Card>
              {items.map((item) => (
                <TransactionRow
                  key={item.id}
                  item={item}
                  colors={colors}
                  loc={loc}
                  t={t}
                  onPress={() => navigation.navigate('TransactionDetails', { id: item.id })}
                />
              ))}
            </Card>
          </View>
        );
      }) : null}
    </Screen>
  );
}
