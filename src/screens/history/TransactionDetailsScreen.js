import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Share, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { formatMoney } from '../../utils/format';
import * as transactionsApi from '../../services/api/transactions';
import { Button, Card, DetailRow, Divider, Header, Screen, StatusPill } from '../../components';
import { openReceipt, receiptErrorKey } from '../../services/receipts';

export default function TransactionDetailsScreen({ route }) {
  const { colors } = useTheme();
  const { t, loc, money } = useI18n();
  const { id } = route.params;
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [openingReceipt, setOpeningReceipt] = useState(false);

  // Open the receipt PDF (saves it first if needed)
  const onReceipt = async () => {
    setOpeningReceipt(true);
    try {
      await openReceipt(id);
    } catch (e) {
      Alert.alert(t('receipt.view'), t(receiptErrorKey(e)));
    } finally {
      setOpeningReceipt(false);
    }
  };

  const load = useCallback(async () => {
    if (!id) { setLoading(false); return; }
    setLoading(true);
    setError(false);
    try {
      const data = await transactionsApi.getTransaction(id);
      if (data) setItem({
        ...data,
        title: data.title || '', titleAr: data.title_ar || data.titleAr || '',
        subtitle: data.subtitle || '', subtitleAr: data.subtitle_ar || data.subtitleAr || '',
        amount: parseFloat(data.amount) || 0,
        reference: data.reference || '', date: data.date || data.created_at || '',
        dateAr: data.date_ar || data.dateAr || '', from: data.from_label || data.from || '',
        to: data.to_label || data.to || '', method: data.method || '', methodAr: data.method_ar || data.methodAr || '',
        fee: parseFloat(data.fee) || 0, type: data.type || 'sent',
      });
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  if (loading) {
    return (
      <Screen header={<Header title={t('history.detailsTitle')} />}>
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      </Screen>
    );
  }

  if (error || !item) {
    return (
      <Screen header={<Header title={t('history.detailsTitle')} />}>
        <View className="items-center mt-10">
          <Text className="text-base text-muted mb-3">
            {error ? t('common.loadError') : id ? t('history.notFound') : t('history.missingId')}
          </Text>
          {error ? <Button title={t('common.tryAgain')} variant="secondary" onPress={load} /> : null}
        </View>
      </Screen>
    );
  }

  const isReceived = item.type === 'received';
  const iconName = item.type === 'sent' ? 'paper-plane' : item.type === 'received' ? 'arrow-down' : 'document-text-outline';
  const sign = item.amount < 0 ? '−' : '+';
  const display = `${sign} ${formatMoney(Math.abs(item.amount))} ${t('common.egp')}`;

  const share = () =>
    Share.share({
      message: `${loc(item, 'title')}\n${t('common.amount')}: ${display}\n${t('history.reference')}: ${item.reference}\n${loc(item, 'date')}`,
    });

  return (
    <Screen
      header={<Header title={t('history.detailsTitle')} />}
      footer={
        <View className="gap-3">
          <Button
            title={t('receipt.view')}
            icon="document-text-outline"
            variant="secondary"
            onPress={onReceipt}
            loading={openingReceipt}
          />
          <Button title={t('history.shareReceipt')} icon="share-social-outline" onPress={share} />
        </View>
      }
    >
      <Card className="items-center gap-2 py-6">
        <View className={`h-14 w-14 items-center justify-center rounded-full ${isReceived ? 'bg-success-soft' : 'bg-primary-soft'}`}>
          <Ionicons name={iconName} size={26} color={isReceived ? colors.success : colors.primary} />
        </View>
        <Text className="text-[14px] font-bold text-ink">{loc(item, 'title')}</Text>
        <Text className="text-[28px] font-extrabold text-ink">{display}</Text>
        <StatusPill label={t('common.completed')} />
      </Card>

      <Card className="mt-4">
        <DetailRow label={t('history.reference')} value={item.reference} />
        <DetailRow label={t('history.date')} value={loc(item, 'date')} />
        <DetailRow label={t('common.from')} value={item.from} />
        <DetailRow label={t('common.to')} value={item.to} />
        <DetailRow label={t('history.method')} value={loc(item, 'method')} />
        <Divider />
        <DetailRow label={t('history.fee')} value={item.fee ? money(item.fee) : t('common.free')} valueColor={item.fee ? undefined : colors.success} />
      </Card>

      <Pressable className="items-center py-4 mt-2 active:opacity-70">
        <Text className="text-[13px] font-semibold text-primary">{t('history.reportProblem')}</Text>
      </Pressable>
    </Screen>
  );
}
