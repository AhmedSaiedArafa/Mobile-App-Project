import React, { useState } from 'react';
import { Alert, Linking } from 'react-native';
import { useI18n } from '../i18n';
import { receiptErrorKey, saveReceipt } from '../services/receipts';
import Button from './Button';

// Uploads the receipt PDF on the first tap, then opens it on later taps.
export default function SaveReceiptButton({ transactionId, className = 'mt-3.5' }) {
  const { t } = useI18n();
  const [url, setUrl] = useState(null);
  const [saving, setSaving] = useState(false);

  if (!transactionId) return null;

  const onPress = async () => {
    if (url) {
      Linking.openURL(url);
      return;
    }
    setSaving(true);
    try {
      setUrl(await saveReceipt(transactionId));
      Alert.alert(t('receipt.savedTitle'), t('receipt.savedMsg'));
    } catch (e) {
      Alert.alert(t('receipt.savedTitle'), t(receiptErrorKey(e)));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Button
      testID="save-receipt"
      title={url ? t('receipt.view') : t('receipt.save')}
      icon={url ? 'document-text-outline' : 'cloud-upload-outline'}
      variant="secondary"
      onPress={onPress}
      loading={saving}
      className={className}
    />
  );
}
