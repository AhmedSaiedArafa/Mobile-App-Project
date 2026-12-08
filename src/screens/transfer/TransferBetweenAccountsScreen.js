import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { useAppState } from '../../state/AppState';
import { AccountPicker, AmountInput, Button, Header, Screen, TextField } from '../../components';

// Transfer between the user's own accounts (no fee)
export default function TransferBetweenAccountsScreen({ navigation }) {
  const { colors } = useTheme();
  const { t, loc } = useI18n();
  const { linkedAccounts } = useAppState();
  const accounts = linkedAccounts || [];

  // Use the first accounts until the user picks (accounts can load after the first render)
  const [fromId, setFromId] = useState(null);
  const [toId, setToId] = useState(null);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const from = accounts.find((a) => a.id === fromId) || accounts[0];
  const toOptions = useMemo(() => accounts.filter((a) => a.id !== from?.id), [accounts, from?.id]);
  const to = toOptions.find((a) => a.id === toId) || toOptions[0];

  // "to" can't be the same account as "from"
  useEffect(() => {
    if (to && to.id !== toId) setToId(to.id);
  }, [to, toId]);

  const value = Number(amount) || 0;
  const amountError = value && from && value > from.balance ? t('transfer.insufficient') : null;
  const valid = !!from && !!to && value > 0 && !amountError;

  const swap = () => {
    if (!to) return;
    setFromId(to.id);
    setToId(from.id);
  };

  if (accounts.length < 2) {
    return (
      <Screen header={<Header title={t('transfer.ownTitle')} subtitle={t('transfer.ownSubtitle')} />}>
        <View className="items-center mt-10 px-6">
          <Ionicons name="wallet-outline" size={44} color={colors.textFaint} />
          <Text className="text-[15px] text-center mt-3 text-muted">{t('transfer.ownNeedTwo')}</Text>
          <Button
            title={t('transfer.ownAddAccount')}
            icon="add"
            variant="secondary"
            onPress={() => navigation.navigate('AddBankAccount')}
            className="mt-4"
          />
        </View>
      </Screen>
    );
  }

  const onContinue = () =>
    navigation.navigate('ReviewPayment', {
      kind: 'transfer',
      title: loc(to, 'name'),
      subtitle: t('transfer.own'),
      avatarAccent: 'blue',
      amount: value,
      fee: 0,
      accountId: from.id,
      toOwnAccountId: to.id,
      note: note || undefined,
      rows: [
        { id: 'to', label: t('common.to'), value: `${loc(to, 'name')} (${to.number})` },
        { label: t('history.method'), value: t('transfer.own') },
        ...(note ? [{ label: t('transfer.note2'), value: note }] : []),
      ],
    });

  return (
    <Screen
      header={<Header title={t('transfer.ownTitle')} subtitle={t('transfer.ownSubtitle')} />}
      footer={<Button testID="own-continue" title={t('common.continue')} onPress={onContinue} disabled={!valid} />}
    >
      <AccountPicker value={from?.id} onChange={setFromId} label={t('common.fromAccount')} />

      <Pressable
        onPress={swap}
        accessibilityRole="button"
        accessibilityLabel={t('transfer.ownSwap')}
        className="self-center -mt-2 mb-2 w-10 h-10 rounded-full items-center justify-center bg-primary-soft active:opacity-70"
      >
        <Ionicons name="swap-vertical" size={20} color={colors.primary} />
      </Pressable>

      <AccountPicker value={to?.id} onChange={setToId} label={t('transfer.ownTo')} accounts={toOptions} />

      <AmountInput
        value={amount}
        onChange={setAmount}
        error={amountError}
        helper={t('transfer.ownNoFee')}
        quick={[500, 1000, 2000, 5000]}
      />
      <TextField
        label={t('transfer.note')}
        placeholder={t('transfer.ownNotePh')}
        value={note}
        onChangeText={setNote}
        maxLength={60}
        icon="chatbubble-ellipses-outline"
      />
    </Screen>
  );
}
