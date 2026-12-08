import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { findCategory, findProvider } from '../../data/mock';
import * as catalogApi from '../../services/api/catalog';
import { Button, Card, Header, LogoBadge, Screen } from '../../components';

const mapBiller = (b) => ({
  id: b.id,
  nickname: b.nickname,
  nicknameAr: b.nickname_ar || b.nicknameAr || b.nickname,
  categoryId: b.category_id || b.categoryId,
  providerId: b.provider_id || b.providerId,
  reference: b.reference,
});

// Saved billers list: tap to pay, bin icon to remove
export default function ManageBillersScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, loc } = useI18n();
  const [billers, setBillers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const data = await catalogApi.getSavedBillers();
      setBillers((Array.isArray(data) ? data : data?.data || []).map(mapBiller));
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const remove = async (b) => {
    setRemovingId(b.id);
    try {
      await catalogApi.deleteBiller(b.id);
      setBillers((list) => list.filter((x) => x.id !== b.id));
    } catch (e) {
      Alert.alert(t('billers.title'), e?.message || t('errors.generic'));
    } finally {
      setRemovingId(null);
    }
  };

  const confirmRemove = (b) =>
    Alert.alert(t('billers.removeTitle'), t('billers.removeMsg', { name: loc(b, 'nickname') }), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.remove'), style: 'destructive', onPress: () => remove(b) },
    ]);

  const pay = (b) => {
    if (!findProvider(b.categoryId, b.providerId)) {
      Alert.alert(t('billers.title'), t('billers.unavailable'));
      return;
    }
    navigation.navigate('EnterPaymentDetails', { categoryId: b.categoryId, providerId: b.providerId, reference: b.reference });
  };

  return (
    <Screen
      header={<Header title={t('billers.title')} subtitle={t('billers.subtitle')} />}
      footer={<Button title={t('payments.addBiller')} icon="add" onPress={() => navigation.navigate('BillCategories')} />}
    >
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
      ) : error ? (
        <View className="items-center mt-10">
          <Text className="text-sm text-muted mb-3">{t('common.loadError')}</Text>
          <Button title={t('common.tryAgain')} variant="secondary" onPress={load} />
        </View>
      ) : !billers.length ? (
        <View className="items-center mt-12 px-6">
          <Ionicons name="bookmark-outline" size={44} color={colors.textFaint} />
          <Text className="text-[15px] text-center mt-3 text-muted">{t('billers.empty')}</Text>
        </View>
      ) : (
        <Card padded={false} className="px-3">
          {billers.map((b, i) => {
            const provider = findProvider(b.categoryId, b.providerId);
            const category = findCategory(b.categoryId);
            return (
              <View
                key={b.id}
                testID={`biller-${b.id}`}
                className={`flex-row items-center gap-3 py-3 ${i < billers.length - 1 ? 'border-b border-line' : ''}`}
              >
                <Pressable onPress={() => pay(b)} className="flex-1 flex-row items-center gap-3 active:opacity-70">
                  <LogoBadge label={provider?.short || '•'} bg={provider?.color || colors.primary} size={44} />
                  <View className="flex-1">
                    <Text className="text-[15px] font-semibold text-ink" numberOfLines={1}>{loc(b, 'nickname')}</Text>
                    <Text className="text-[12.5px] mt-0.5 text-muted" numberOfLines={1}>
                      {[provider ? loc(provider, 'name') : null, category ? loc(category, 'name') : null].filter(Boolean).join(' • ')}
                    </Text>
                    <Text className="text-xs mt-0.5 text-faint" numberOfLines={1}>{t('billers.reference', { ref: b.reference })}</Text>
                  </View>
                </Pressable>
                {removingId === b.id ? (
                  <ActivityIndicator size="small" color={colors.danger} />
                ) : (
                  <Pressable
                    onPress={() => confirmRemove(b)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel={`${t('common.remove')} ${loc(b, 'nickname')}`}
                    className="w-9 h-9 rounded-full items-center justify-center bg-danger-soft active:opacity-70"
                  >
                    <Ionicons name="trash-outline" size={17} color={colors.danger} />
                  </Pressable>
                )}
              </View>
            );
          })}
        </Card>
      )}
    </Screen>
  );
}
