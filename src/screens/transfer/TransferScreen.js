import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { useAppState } from '../../state/AppState';
import * as recipientsApi from '../../services/api/recipients';
import * as transactionsApi from '../../services/api/transactions';
import { ActionTile, Avatar, BalanceCard, Button, Card, Header, ListRow, Screen, SectionHeader, ThemeToggle, TransactionRow } from '../../components';

const METHODS = [
  { key: 'ipa', icon: 'at', accent: 'purple', title: 'transfer.ipa', description: 'transfer.ipaDesc', route: 'TransferByIPA' },
  { key: 'mobile', icon: 'phone-portrait', accent: 'green', title: 'transfer.mobile', description: 'transfer.mobileDesc', route: 'TransferByMobile' },
  { key: 'bank', icon: 'business', accent: 'blue', title: 'transfer.bank', description: 'transfer.bankDesc', route: 'TransferByBankAccount' },
  { key: 'contacts', icon: 'people', accent: 'orange', title: 'transfer.saved', description: 'transfer.savedDesc', route: 'SelectRecipient' },
];

export default function TransferScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, loc } = useI18n();
  const { isFavorite } = useAppState();
  const [recipients, setRecipients] = useState(null);
  const [recipientsError, setRecipientsError] = useState(false);
  const [recentTransactions, setRecentTransactions] = useState(null);
  const [txError, setTxError] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    setRecipientsError(false);
    setTxError(false);
    try {
      const data = await recipientsApi.getRecipients();
      const list = (Array.isArray(data) ? data : data.data || []).map(mapRecipient);
      setRecipients(list);
    } catch {
      setRecipientsError(true);
    }
    try {
      const res = await transactionsApi.getTransactions({ limit: 4, type: 'sent' });
      const list = (res.data || res || []).map(mapTxRow);
      setRecentTransactions(list);
    } catch {
      setTxError(true);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const favorites = (recipients || []).filter((r) => isFavorite(r.id));
  const transfers = recentTransactions || [];

  return (
    <Screen header={<Header title={t('transfer.title')} subtitle={t('transfer.subtitle')} right={<ThemeToggle size={40} />} />}>
      <BalanceCard compact />

      <SectionHeader title={t('transfer.via')} />
      <View className="flex-row flex-wrap justify-between">
        {METHODS.map((m) => (
          <ActionTile
            key={m.key}
            variant="card"
            icon={m.icon}
            accent={m.accent}
            title={t(m.title)}
            description={t(m.description)}
            onPress={() => navigation.navigate(m.route)}
          />
        ))}
      </View>

      <Card padded={false} className="px-3 mt-1">
        <ListRow
          left={
            <View className="w-11 h-11 rounded-2xl items-center justify-center bg-primary-soft">
              <Ionicons name="swap-horizontal" size={22} color={colors.primary} />
            </View>
          }
          title={t('transfer.own')}
          subtitle={t('transfer.ownDesc')}
          onPress={() => navigation.navigate('TransferBetweenAccounts')}
        />
      </Card>

      <SectionHeader title={t('common.favorites')} onAction={() => navigation.navigate('SelectRecipient')} className="mt-2.5" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-4 pr-5">
        <Pressable onPress={() => navigation.navigate('SelectRecipient')} className="items-center w-[62px] active:opacity-70">
          <View className="w-[58px] h-[58px] rounded-full border-[1.5px] border-dashed border-primary items-center justify-center">
            <Ionicons name="add" size={26} color={colors.primary} />
          </View>
          <Text className="text-[12.5px] font-medium mt-1.5 text-ink">{t('transfer.newRecipientShort')}</Text>
        </Pressable>
        {favorites.map((r) => (
          <Pressable
            key={r.id}
            onPress={() => navigation.navigate('TransferByIPA', { recipient: r })}
            className="items-center w-[62px] active:opacity-70"
          >
            <Avatar name={loc(r, 'name')} accent={r.accent} size={58} />
            <Text className="text-[12.5px] font-medium mt-1.5 text-ink" numberOfLines={1}>
              {loc(r, 'name').split(' ')[0]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <SectionHeader title={t('transfer.recent')} onAction={() => {}} />
      {loading && !recentTransactions ? (
        <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 16 }} />
      ) : txError && !recentTransactions ? (
        <View className="items-center py-4">
          <Text className="text-sm text-muted mb-2">{t('common.loadError')}</Text>
          <Button title={t('common.tryAgain')} variant="secondary" onPress={loadData} />
        </View>
      ) : transfers.length ? (
        <Card padded={false} className="px-4">
          {transfers.map((tx, i) => (
            <TransactionRow key={tx.id} item={tx} last={i === transfers.length - 1} />
          ))}
        </Card>
      ) : (
        <Text className="text-center py-4 text-sm text-muted">{t('common.noData')}</Text>
      )}
    </Screen>
  );
}

function mapRecipient(r) {
  return {
    id: r.id, name: r.name || r.full_name || '', nameAr: r.name_ar || r.nameAr || '',
    ipa: r.ipa || r.address || '', mobile: r.mobile || r.phone || '',
    bank: r.bank_code || r.bank || '', favorite: r.favorite ?? false, accent: r.accent || 'purple',
  };
}

function mapTxRow(t) {
  return {
    id: t.id, title: t.title || '', titleAr: t.title_ar || t.titleAr || '',
    meta: t.subtitle || t.meta || '', metaAr: t.subtitle_ar || t.metaAr || '',
    amount: parseFloat(t.amount) || 0, icon: 'paper-plane', accent: 'purple',
  };
}
