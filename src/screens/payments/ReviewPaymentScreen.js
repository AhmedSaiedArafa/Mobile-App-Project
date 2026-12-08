import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { useI18n } from '../../i18n';
import { useAppState } from '../../state/AppState';
import { formatMoney, nowLabel, refNumber } from '../../utils/format';
import * as transfersApi from '../../services/api/transfers';
import * as billsApi from '../../services/api/bills';
import { Avatar, Button, Card, DetailRow, Divider, Header, LogoBadge, PinSheet, Screen, StepProgress } from '../../components';
import { usePaymentSteps } from './BillCategoriesScreen';

/**
 * Shared review step for bill payments (kind: 'bill') and money transfers (kind: 'transfer').
 * Params: { kind, title, subtitle, logo?, avatarAccent?, amount, fee, accountId, rows[] }
 */
export default function ReviewPaymentScreen({ navigation, route }) {
  const { colors } = useTheme();
  const { t, loc, money, lang } = useI18n();
  const { linkedAccounts, refreshAccounts } = useAppState();
  const steps = usePaymentSteps();
  const p = route.params;
  const isBill = p.kind === 'bill';
  const account = linkedAccounts.find((a) => a.id === p.accountId) ?? linkedAccounts[0];
  const total = p.amount + p.fee;

  const [pinOpen, setPinOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const submit = async (pin) => {
    setProcessing(true);
    try {
      let result;
      if (isBill) {
        result = await billsApi.pay({
          fromAccountId: p.accountId,
          categoryId: p.categoryId,
          providerId: p.providerId,
          reference: p.billReference || '',
          amount: p.amount,
          pin,
          service: p.service || undefined,
        });
      } else if (p.toOwnAccountId) {
        result = await transfersApi.ownTransfer({
          fromAccountId: p.accountId,
          toAccountId: p.toOwnAccountId,
          amount: p.amount,
          pin,
          ...(p.note ? { note: p.note } : {}),
        });
      } else {
        const body = { fromAccountId: p.accountId, amount: p.amount, pin };
        if (p.toIPA) body.toIPA = p.toIPA;
        else if (p.toMobile) body.toMobile = p.toMobile;
        else if (p.toBankAccount) body.toBankAccount = p.toBankAccount;
        if (p.toBeneficiaryName) body.toBeneficiaryName = p.toBeneficiaryName;
        if (p.purpose) body.purpose = p.purpose;
        if (p.note) body.note = p.note;
        result = await transfersApi.transfer(body);
      }
      refreshAccounts();
      setProcessing(false);
      setPinOpen(false);
      navigation.replace('PaymentResult', {
        ...p,
        status: 'success',
        transactionId: result?.id,
        reference: result?.reference || refNumber(),
        date: nowLabel(lang),
        fromAccount: account ? `${loc(account, 'name')} (${account.number})` : '',
      });
    } catch (e) {
      setProcessing(false);
      setPinOpen(false);
      const errorCode = e.code || '';
      if (errorCode === 'WRONG_PIN' || errorCode === 'PIN_LOCKED' || errorCode === 'INSUFFICIENT_BALANCE' || errorCode === 'DAILY_LIMIT_EXCEEDED') {
        navigation.replace('PaymentResult', {
          ...p,
          status: 'failed',
          reference: refNumber(),
          date: nowLabel(lang),
          fromAccount: account ? `${loc(account, 'name')} (${account.number})` : '',
          errorCode,
          errorMessage: e.message,
        });
      } else {
        navigation.replace('PaymentResult', {
          ...p,
          status: 'failed',
          reference: refNumber(),
          date: nowLabel(lang),
          fromAccount: account ? `${loc(account, 'name')} (${account.number})` : '',
          errorMessage: e.message,
        });
      }
    }
  };

  return (
    <Screen
      header={<Header title={isBill ? t('review.titleBill') : t('review.titleTransfer')} />}
      footer={
        <Button
          title={isBill ? t('review.pay', { amount: money(total) }) : t('review.send', { amount: money(p.amount) })}
          icon="lock-closed"
          onPress={() => setPinOpen(true)}
        />
      }
    >
      {isBill ? <StepProgress steps={steps} current={3} /> : null}

      <Card className="items-center py-[22px]">
        {p.logo ? (
          <LogoBadge label={p.logo.label} bg={p.logo.color} size={64} />
        ) : (
          <Avatar name={p.title} accent={p.avatarAccent ?? 'purple'} size={64} />
        )}
        <Text className="text-[13px] mt-3.5 text-muted">{isBill ? t('review.paying') : t('review.sendingTo')}</Text>
        <Text className="text-[19px] font-extrabold mt-1 text-center text-ink">{p.title}</Text>
        <Text className="text-[13px] mt-1 text-center text-muted">{p.subtitle}</Text>
        <View className="mt-4 px-[22px] py-2.5 rounded-2xl bg-primary-soft">
          <Text className="text-[28px] font-extrabold text-ink">
            {formatMoney(p.amount)} <Text className="text-base font-semibold">{t('common.egp')}</Text>
          </Text>
        </View>
      </Card>

      <Text className="text-base font-bold mt-[22px] mb-2.5 text-ink">{isBill ? t('review.paymentDetails') : t('review.transferDetails')}</Text>
      <Card>
        {p.rows.map((r) => (
          <DetailRow key={r.label} label={r.label} value={r.value} />
        ))}
        <DetailRow label={t('common.from')} value={`${loc(account, 'name')}\n${account.number}`} />
        <Divider />
        <DetailRow label={t('common.amount')} value={money(p.amount)} />
        <DetailRow label={t('common.fees')} value={p.fee ? money(p.fee) : t('common.free')} valueColor={p.fee ? undefined : colors.success} />
        <Divider />
        <DetailRow label={t('common.total')} value={money(total)} strong />
      </Card>

      <View className="flex-row gap-2.5 p-3.5 rounded-2xl mt-4 items-start bg-primary-soft">
        <Ionicons name="information-circle" size={20} color={colors.primary} />
        <Text className="flex-1 text-[12.5px] leading-[18px] text-ink">
          {isBill ? t('review.noticeBill') : t('review.noticeTransfer')}
        </Text>
      </View>

      <PinSheet visible={pinOpen} onClose={() => setPinOpen(false)} onComplete={submit} loading={processing} />
    </Screen>
  );
}
