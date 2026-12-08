import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { billCategories, findCategory, findProvider } from '../../data/mock';
import * as catalogApi from '../../services/api/catalog';
import { formatMoney } from '../../utils/format';
import { matches } from '../../utils/search';
import * as transactionsApi from '../../services/api/transactions';
import { addBillReminder, endOfMonthReminderDate } from '../../services/calendar';
import { Button, Card, Header, LogoBadge, Screen, SearchBar, SectionHeader, ThemeToggle, TransactionRow } from '../../components';
import CategoryGrid from './CategoryGrid';

export default function PaymentsScreen({ navigation }) {
  const { colors, isDark } = useTheme();
  const { t, loc, money, lang } = useI18n();
  const [reminding, setReminding] = useState(false);
  const [query, setQuery] = useState('');
  const [savedBillers, setSavedBillers] = useState(null);
  const [billersLoading, setBillersLoading] = useState(true);
  const [billersError, setBillersError] = useState(false);
  const [recentPayments, setRecentPayments] = useState(null);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState(false);

  const loadBillers = useCallback(async () => {
    setBillersLoading(true);
    setBillersError(false);
    try {
      const data = await catalogApi.getSavedBillers();
      const list = (Array.isArray(data) ? data : data.data || []).map((b) => ({
        id: b.id, nickname: b.nickname, nicknameAr: b.nickname_ar || b.nicknameAr || b.nickname,
        categoryId: b.category_id || b.categoryId, providerId: b.provider_id || b.providerId,
        reference: b.reference, due: b.due ?? null,
      }));
      setSavedBillers(list);
    } catch {
      setBillersError(true);
    } finally {
      setBillersLoading(false);
    }
  }, []);

  const loadPayments = useCallback(async () => {
    setPaymentsLoading(true);
    setPaymentsError(false);
    try {
      const res = await transactionsApi.getTransactions({ limit: 4, type: 'bill' });
      const list = (res.data || res || []).map((tx) => ({
        id: tx.id, title: tx.title || '', titleAr: tx.title_ar || tx.titleAr || '',
        meta: tx.subtitle || tx.meta || '', metaAr: tx.subtitle_ar || tx.metaAr || '',
        amount: parseFloat(tx.amount) || 0, icon: 'document-text-outline', accent: 'blue',
      }));
      setRecentPayments(list);
    } catch {
      setPaymentsError(true);
    } finally {
      setPaymentsLoading(false);
    }
  }, []);

  // Reload every time the tab is opened
  useEffect(() => {
    const load = () => { loadBillers(); loadPayments(); };
    if (!navigation?.addListener) { load(); return undefined; }
    return navigation.addListener('focus', load);
  }, [navigation, loadBillers, loadPayments]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? billCategories.filter((c) => matches(c, 'name', q)) : billCategories.slice(0, 8);
  }, [query]);

  const dueBills = (savedBillers || []).filter((b) => b.due);
  const dueTotal = dueBills.reduce((s, b) => s + b.due, 0);

  const remindDueBills = async () => {
    if (reminding) return;
    setReminding(true);
    try {
      const dueDate = endOfMonthReminderDate();
      const res = await addBillReminder({
        title: t('payments.reminderTitle', { count: dueBills.length, amount: formatMoney(dueTotal) }),
        amount: formatMoney(dueTotal),
        notes: dueBills.map((b) => `• ${loc(b, 'nickname')}: ${formatMoney(b.due)} ${t('common.egp')}`).join('\n'),
        dueDate,
      });
      if (res.ok) {
        const date = dueDate.toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', { day: 'numeric', month: 'long' });
        Alert.alert(t('payments.remind'), t('payments.reminderAdded', { date }));
      } else {
        Alert.alert(t('payments.remind'), t(res.reason === 'denied' ? 'payments.reminderDenied' : 'payments.reminderNoCalendar'));
      }
    } catch (e) {
      Alert.alert('Error', e?.message || t('errors.generic'));
    } finally {
      setReminding(false);
    }
  };

  const openCategory = (c) => navigation.navigate('SelectServiceProvider', { categoryId: c.id });
  const openSaved = (b) => {
    if (!findProvider(b.categoryId, b.providerId)) {
      Alert.alert(t('billers.title'), t('billers.unavailable'));
      return;
    }
    navigation.navigate('EnterPaymentDetails', { categoryId: b.categoryId, providerId: b.providerId, reference: b.reference });
  };

  return (
    <Screen header={<Header title={t('payments.title')} back={false} right={<ThemeToggle size={40} />} />}>
      <SearchBar value={query} onChangeText={setQuery} placeholder={t('payments.search')} />

      {!query && !billersLoading && dueBills.length > 0 ? (
        <View className={`flex-row items-center rounded-3xl p-5 mt-4 overflow-hidden bg-hero ${isDark ? 'border border-hero-line' : ''}`}>
          <View className="absolute w-[200px] h-[200px] rounded-full -right-[60px] -top-[100px] bg-white/10" />
          <View className="flex-1">
            <Text className="text-sm text-white/85">{t('payments.upcoming')}</Text>
            <Text className="text-[26px] font-extrabold mt-1 text-white">
              {formatMoney(dueTotal)} <Text className="text-base font-semibold">{t('common.egp')}</Text>
            </Text>
            <Text className="text-[12.5px] mt-1 text-white/80">{t('payments.dueCount', { count: dueBills.length })}</Text>
            <Pressable
              onPress={remindDueBills}
              disabled={reminding}
              accessibilityRole="button"
              className="flex-row items-center self-start mt-2.5 px-3 py-1.5 rounded-full bg-white/15 active:opacity-80"
            >
              <Ionicons name="calendar-outline" size={14} color="#fff" />
              <Text className="text-[12.5px] font-semibold text-white ml-1.5">{t('payments.remind')}</Text>
            </Pressable>
          </View>
          <Pressable onPress={() => openSaved(dueBills[0])} className="bg-white px-4 py-2.5 rounded-[14px] active:opacity-80">
            <Text className="text-sm font-bold text-primary">{t('payments.payNow')}</Text>
          </Pressable>
        </View>
      ) : null}

      <SectionHeader
        title={query ? t('payments.results') : t('payments.categories')}
        onAction={query ? undefined : () => navigation.navigate('BillCategories')}
      />
      {filtered.length ? (
        <CategoryGrid categories={filtered} onSelect={openCategory} />
      ) : (
        <Text className="text-center my-6 text-muted">{t('payments.noCategory', { q: query })}</Text>
      )}

      {!query ? (
        <>
          <SectionHeader title={t('payments.saved')} action={t('common.manage')} onAction={() => navigation.navigate('ManageBillers')} className="mt-1.5" />
          {billersLoading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 16 }} />
          ) : billersError ? (
            <View className="items-center py-4">
              <Text className="text-sm text-muted mb-2">{t('common.loadError')}</Text>
              <Button title={t('common.tryAgain')} variant="secondary" onPress={loadBillers} />
            </View>
          ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-3 pr-5 pb-1">
            {(savedBillers || []).map((b) => {
              // provider/category can be missing for old billers
              const provider = findProvider(b.categoryId, b.providerId);
              const category = findCategory(b.categoryId);
              return (
                <Pressable key={b.id} onPress={() => openSaved(b)} className="active:opacity-80">
                  <Card className="w-40 p-3.5 rounded-[20px]" padded={false}>
                    <View className="flex-row justify-between items-start mb-3">
                      <LogoBadge label={provider?.short || '•'} bg={provider?.color || colors.primary} size={40} />
                      <Ionicons name={category?.icon || 'document-text-outline'} size={16} color={colors.textFaint} />
                    </View>
                    <Text className="text-[14.5px] font-bold text-ink" numberOfLines={1}>
                      {loc(b, 'nickname')}
                    </Text>
                    <Text className="text-xs mt-0.5 text-muted" numberOfLines={1}>
                      {provider ? loc(provider, 'name') : category ? loc(category, 'name') : b.reference}
                    </Text>
                    <Text className={`text-[12.5px] font-bold mt-2.5 ${b.due ? 'text-warning' : 'text-success'}`}>
                      {b.due ? t('payments.due', { amount: money(b.due) }) : t('payments.noDues')}
                    </Text>
                  </Card>
                </Pressable>
              );
            })}
            <Pressable onPress={() => navigation.navigate('BillCategories')} className="active:opacity-80">
              <View className="w-40 h-full min-h-[140px] rounded-[20px] border-[1.5px] border-dashed border-primary items-center justify-center">
                <Ionicons name="add-circle" size={30} color={colors.primary} />
                <Text className="text-xs mt-2 text-ink">{t('payments.addBiller')}</Text>
              </View>
            </Pressable>
          </ScrollView>
          )}

          <SectionHeader title={t('payments.recent')} onAction={() => navigation.navigate('TransactionHistory', { filter: 'bill' })} />
          {paymentsLoading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 16 }} />
          ) : paymentsError ? (
            <View className="items-center py-4">
              <Text className="text-sm text-muted mb-2">{t('common.loadError')}</Text>
              <Button title={t('common.tryAgain')} variant="secondary" onPress={loadPayments} />
            </View>
          ) : recentPayments && recentPayments.length ? (
            <Card padded={false} className="px-4">
              {recentPayments.map((p, i) => (
                <TransactionRow key={p.id} item={p} last={i === recentPayments.length - 1} />
              ))}
            </Card>
          ) : (
            <Text className="text-center py-4 text-sm text-muted">{t('common.noData')}</Text>
          )}
        </>
      ) : null}
    </Screen>
  );
}
