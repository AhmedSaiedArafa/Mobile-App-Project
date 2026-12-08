-- SwiftFlow PostgreSQL Functions
-- Run this AFTER schema.sql in the Supabase SQL Editor.

-- ============================================================
-- generate_reference(): unique transaction reference
-- ============================================================

CREATE OR REPLACE FUNCTION generate_reference()
RETURNS TEXT
LANGUAGE plpgsql AS $$
DECLARE
  ts TEXT;
  rand TEXT;
BEGIN
  ts   := to_char(now(), 'YYYYMMDD');
  rand := lpad(floor(random() * 10000)::text, 4, '0');
  RETURN 'IPN' || ts || rand;
END;
$$;

-- ============================================================
-- transfer_money(): atomic money transfer
--
-- Debits the sender's account, credits the receiver's account,
-- creates a transaction row for BOTH sides, and creates
-- notifications for both sender and receiver.
-- Returns the sender's transaction as JSON.
-- ============================================================

CREATE OR REPLACE FUNCTION transfer_money(
  p_sender_user_id      UUID,
  p_from_account_id     UUID,
  p_receiver_user_id    UUID,
  p_to_account_id       UUID,
  p_amount              NUMERIC,
  p_fee                 NUMERIC,
  p_method              TEXT,
  p_method_ar           TEXT,
  p_to_label            TEXT,
  p_to_ipa              TEXT DEFAULT NULL,
  p_to_mobile           TEXT DEFAULT NULL,
  p_to_bank_account     TEXT DEFAULT NULL,
  p_purpose             TEXT DEFAULT NULL,
  p_note                TEXT DEFAULT NULL,
  p_receiver_name       TEXT DEFAULT NULL,
  p_receiver_name_ar    TEXT DEFAULT NULL,
  p_sender_name         TEXT DEFAULT NULL,
  p_sender_name_ar      TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql AS $$
DECLARE
  v_total         NUMERIC;
  v_sender_bal    NUMERIC;
  v_ref           TEXT;
  v_sender_tx_id  UUID;
  v_from_label    TEXT;
  v_to_acct_label TEXT;
  v_sender_tx     JSON;
BEGIN
  v_total := p_amount + p_fee;

  -- Lock and check sender balance
  SELECT balance INTO v_sender_bal
    FROM linked_accounts
   WHERE id = p_from_account_id AND user_id = p_sender_user_id
   FOR UPDATE;

  IF v_sender_bal IS NULL THEN
    RAISE EXCEPTION 'ACCOUNT_NOT_FOUND';
  END IF;

  IF v_sender_bal < v_total THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
  END IF;

  -- Generate reference
  v_ref := generate_reference();

  -- Build labels
  SELECT coalesce(account_name, '') || ' (' || masked_number || ')'
    INTO v_from_label
    FROM linked_accounts WHERE id = p_from_account_id;

  IF p_to_account_id IS NOT NULL THEN
    SELECT coalesce(account_name, '') || ' (' || masked_number || ')'
      INTO v_to_acct_label
      FROM linked_accounts WHERE id = p_to_account_id;
  END IF;

  -- Debit sender
  UPDATE linked_accounts
     SET balance = balance - v_total
   WHERE id = p_from_account_id AND user_id = p_sender_user_id;

  -- A transfer to another SwiftFlow user must have an account to credit
  IF p_receiver_user_id IS NOT NULL AND p_to_account_id IS NULL THEN
    RAISE EXCEPTION 'RECEIVER_ACCOUNT_NOT_FOUND';
  END IF;

  -- Credit receiver (if internal transfer)
  IF p_to_account_id IS NOT NULL THEN
    UPDATE linked_accounts
       SET balance = balance + p_amount
     WHERE id = p_to_account_id AND user_id = p_receiver_user_id;

    -- Nothing credited: cancel the whole transfer
    IF NOT FOUND THEN
      RAISE EXCEPTION 'RECEIVER_ACCOUNT_NOT_FOUND';
    END IF;
  END IF;

  -- Sender transaction
  INSERT INTO transactions (
    user_id, type, title, title_ar, amount, fee, reference, status,
    from_label, to_label, method, method_ar,
    from_account_id, to_ipa, to_mobile, to_bank_account, purpose, note
  ) VALUES (
    p_sender_user_id, 'sent',
    'Transfer to ' || coalesce(p_receiver_name, p_to_label),
    'تحويل إلى ' || coalesce(p_receiver_name_ar, p_receiver_name, p_to_label),
    -p_amount, p_fee, v_ref, 'success',
    v_from_label, p_to_label, p_method, p_method_ar,
    p_from_account_id, p_to_ipa, p_to_mobile, p_to_bank_account, p_purpose, p_note
  ) RETURNING id INTO v_sender_tx_id;

  -- Receiver transaction (if internal)
  IF p_receiver_user_id IS NOT NULL AND p_receiver_user_id != p_sender_user_id THEN
    INSERT INTO transactions (
      user_id, type, title, title_ar, amount, fee, reference, status,
      from_label, to_label, method, method_ar,
      from_account_id, to_ipa, to_mobile, to_bank_account
    ) VALUES (
      p_receiver_user_id, 'received',
      'Received from ' || coalesce(p_sender_name, 'Unknown'),
      'استلام من ' || coalesce(p_sender_name_ar, p_sender_name, 'غير معروف'),
      p_amount, 0, v_ref || '-R', 'success',
      p_to_label, coalesce(v_to_acct_label, p_to_label), p_method, p_method_ar,
      p_to_account_id, p_to_ipa, p_to_mobile, p_to_bank_account
    );
  END IF;

  -- Notification for sender
  INSERT INTO notifications (user_id, type, title, title_ar, body, body_ar)
  VALUES (
    p_sender_user_id, 'transaction',
    'Money sent', 'تم إرسال الأموال',
    'You sent ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' EGP to ' || coalesce(p_receiver_name, p_to_label) || '.',
    'أرسلت ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' ج.م إلى ' || coalesce(p_receiver_name_ar, p_receiver_name, p_to_label) || '.'
  );

  -- Notification for receiver (if internal)
  IF p_receiver_user_id IS NOT NULL AND p_receiver_user_id != p_sender_user_id THEN
    INSERT INTO notifications (user_id, type, title, title_ar, body, body_ar)
    VALUES (
      p_receiver_user_id, 'transaction',
      'Money received', 'تم استلام أموال',
      coalesce(p_sender_name, 'Someone') || ' sent you ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' EGP.',
      coalesce(p_sender_name_ar, p_sender_name, 'شخص ما') || ' أرسل لك ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' ج.م.'
    );
  END IF;

  -- Return the sender's transaction
  SELECT json_build_object(
    'id', t.id,
    'type', t.type,
    'title', t.title,
    'titleAr', t.title_ar,
    'amount', t.amount,
    'fee', t.fee,
    'reference', t.reference,
    'status', t.status,
    'fromLabel', t.from_label,
    'toLabel', t.to_label,
    'method', t.method,
    'methodAr', t.method_ar,
    'date', to_char(t.created_at, 'Mon DD, YYYY • HH12:MI AM'),
    'dateAr', to_char(t.created_at, 'DD') || ' ' ||
      CASE extract(month FROM t.created_at)
        WHEN 1 THEN 'يناير' WHEN 2 THEN 'فبراير' WHEN 3 THEN 'مارس'
        WHEN 4 THEN 'أبريل' WHEN 5 THEN 'مايو' WHEN 6 THEN 'يونيو'
        WHEN 7 THEN 'يوليو' WHEN 8 THEN 'أغسطس' WHEN 9 THEN 'سبتمبر'
        WHEN 10 THEN 'أكتوبر' WHEN 11 THEN 'نوفمبر' WHEN 12 THEN 'ديسمبر'
      END || ' ' || to_char(t.created_at, 'YYYY • HH12:MI') || ' ' ||
      CASE WHEN extract(hour FROM t.created_at) < 12 THEN 'ص' ELSE 'م' END,
    'fromAccount', v_from_label,
    'createdAt', t.created_at
  ) INTO v_sender_tx
  FROM transactions t WHERE t.id = v_sender_tx_id;

  RETURN v_sender_tx;
END;
$$;

-- ============================================================
-- pay_bill(): atomic bill payment
--
-- Debits the payer's account, creates a transaction, and
-- creates a notification. Returns the transaction as JSON.
-- ============================================================

CREATE OR REPLACE FUNCTION pay_bill(
  p_user_id         UUID,
  p_from_account_id UUID,
  p_amount          NUMERIC,
  p_fee             NUMERIC,
  p_category_id     TEXT,
  p_provider_id     TEXT,
  p_provider_name   TEXT,
  p_provider_name_ar TEXT,
  p_bill_reference  TEXT,
  p_service         TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql AS $$
DECLARE
  v_total      NUMERIC;
  v_bal        NUMERIC;
  v_ref        TEXT;
  v_tx_id      UUID;
  v_from_label TEXT;
  v_result     JSON;
BEGIN
  v_total := p_amount + p_fee;

  -- Lock and check balance
  SELECT balance INTO v_bal
    FROM linked_accounts
   WHERE id = p_from_account_id AND user_id = p_user_id
   FOR UPDATE;

  IF v_bal IS NULL THEN
    RAISE EXCEPTION 'ACCOUNT_NOT_FOUND';
  END IF;

  IF v_bal < v_total THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
  END IF;

  v_ref := generate_reference();

  SELECT coalesce(account_name, '') || ' (' || masked_number || ')'
    INTO v_from_label
    FROM linked_accounts WHERE id = p_from_account_id;

  -- Debit
  UPDATE linked_accounts
     SET balance = balance - v_total
   WHERE id = p_from_account_id AND user_id = p_user_id;

  -- Transaction
  INSERT INTO transactions (
    user_id, type, title, title_ar, amount, fee, reference, status,
    from_label, to_label, method, method_ar,
    from_account_id, provider_id, category_id, bill_reference
  ) VALUES (
    p_user_id, 'bill',
    coalesce(p_service, p_provider_name) || ' Payment',
    'دفع ' || coalesce(p_service, p_provider_name_ar, p_provider_name),
    -p_amount, p_fee, v_ref, 'success',
    v_from_label, p_provider_name, 'Bill payment', 'دفع فاتورة',
    p_from_account_id, p_provider_id, p_category_id, p_bill_reference
  ) RETURNING id INTO v_tx_id;

  -- Notification
  INSERT INTO notifications (user_id, type, title, title_ar, body, body_ar, link)
  VALUES (
    p_user_id, 'bill',
    'Payment successful', 'تم الدفع بنجاح',
    p_provider_name || ' bill of ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' EGP paid.',
    'تم دفع فاتورة ' || coalesce(p_provider_name_ar, p_provider_name) || ' بقيمة ' || trim(to_char(p_amount, 'FM999,999,990.00')) || ' ج.م.',
    'Payments'
  );

  -- Return
  SELECT json_build_object(
    'id', t.id,
    'type', t.type,
    'title', t.title,
    'titleAr', t.title_ar,
    'amount', t.amount,
    'fee', t.fee,
    'reference', t.reference,
    'status', t.status,
    'fromLabel', t.from_label,
    'toLabel', t.to_label,
    'method', t.method,
    'methodAr', t.method_ar,
    'date', to_char(t.created_at, 'Mon DD, YYYY • HH12:MI AM'),
    'dateAr', to_char(t.created_at, 'DD') || ' ' ||
      CASE extract(month FROM t.created_at)
        WHEN 1 THEN 'يناير' WHEN 2 THEN 'فبراير' WHEN 3 THEN 'مارس'
        WHEN 4 THEN 'أبريل' WHEN 5 THEN 'مايو' WHEN 6 THEN 'يونيو'
        WHEN 7 THEN 'يوليو' WHEN 8 THEN 'أغسطس' WHEN 9 THEN 'سبتمبر'
        WHEN 10 THEN 'أكتوبر' WHEN 11 THEN 'نوفمبر' WHEN 12 THEN 'ديسمبر'
      END || ' ' || to_char(t.created_at, 'YYYY • HH12:MI') || ' ' ||
      CASE WHEN extract(hour FROM t.created_at) < 12 THEN 'ص' ELSE 'م' END,
    'fromAccount', v_from_label,
    'createdAt', t.created_at
  ) INTO v_result
  FROM transactions t WHERE t.id = v_tx_id;

  RETURN v_result;
END;
$$;

-- ============================================================
-- own_transfer(): transfer between two accounts of the same user
--
-- No fee. Adds a 'sent' and a 'received' transaction so both
-- accounts show it. Returns the 'sent' transaction as JSON.
-- ============================================================

CREATE OR REPLACE FUNCTION own_transfer(
  p_user_id         UUID,
  p_from_account_id UUID,
  p_to_account_id   UUID,
  p_amount          NUMERIC,
  p_note            TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql AS $$
DECLARE
  v_from_bal    NUMERIC;
  v_from_label  TEXT;
  v_to_label    TEXT;
  v_to_name     TEXT;
  v_to_name_ar  TEXT;
  v_from_name   TEXT;
  v_from_name_ar TEXT;
  v_ref         TEXT;
  v_tx_id       UUID;
  v_result      JSON;
BEGIN
  IF p_amount IS NULL OR p_amount <= 0 THEN
    RAISE EXCEPTION 'INVALID_AMOUNT';
  END IF;
  IF p_from_account_id = p_to_account_id THEN
    RAISE EXCEPTION 'SAME_ACCOUNT';
  END IF;

  -- Lock both accounts (in id order to avoid deadlocks)
  PERFORM 1 FROM linked_accounts
   WHERE id IN (p_from_account_id, p_to_account_id) AND user_id = p_user_id
   ORDER BY id
   FOR UPDATE;

  SELECT balance, coalesce(account_name, '') || ' (' || masked_number || ')', account_name, coalesce(account_name_ar, account_name)
    INTO v_from_bal, v_from_label, v_from_name, v_from_name_ar
    FROM linked_accounts WHERE id = p_from_account_id AND user_id = p_user_id;
  IF v_from_bal IS NULL THEN
    RAISE EXCEPTION 'ACCOUNT_NOT_FOUND';
  END IF;

  SELECT coalesce(account_name, '') || ' (' || masked_number || ')', account_name, coalesce(account_name_ar, account_name)
    INTO v_to_label, v_to_name, v_to_name_ar
    FROM linked_accounts WHERE id = p_to_account_id AND user_id = p_user_id;
  IF v_to_label IS NULL THEN
    RAISE EXCEPTION 'RECEIVER_ACCOUNT_NOT_FOUND';
  END IF;

  IF v_from_bal < p_amount THEN
    RAISE EXCEPTION 'INSUFFICIENT_BALANCE';
  END IF;

  v_ref := generate_reference();

  UPDATE linked_accounts SET balance = balance - p_amount WHERE id = p_from_account_id;
  UPDATE linked_accounts SET balance = balance + p_amount WHERE id = p_to_account_id;

  INSERT INTO transactions (
    user_id, type, title, title_ar, amount, fee, reference, status,
    from_label, to_label, method, method_ar, from_account_id, note
  ) VALUES (
    p_user_id, 'sent',
    'To ' || coalesce(v_to_name, 'my account'),
    'إلى ' || coalesce(v_to_name_ar, 'حسابي'),
    -p_amount, 0, v_ref, 'success',
    v_from_label, v_to_label, 'Between my accounts', 'بين حساباتي', p_from_account_id, p_note
  ) RETURNING id INTO v_tx_id;

  INSERT INTO transactions (
    user_id, type, title, title_ar, amount, fee, reference, status,
    from_label, to_label, method, method_ar, from_account_id, note
  ) VALUES (
    p_user_id, 'received',
    'From ' || coalesce(v_from_name, 'my account'),
    'من ' || coalesce(v_from_name_ar, 'حسابي'),
    p_amount, 0, v_ref || '-R', 'success',
    v_from_label, v_to_label, 'Between my accounts', 'بين حساباتي', p_to_account_id, p_note
  );

  SELECT json_build_object(
    'id', t.id,
    'type', t.type,
    'title', t.title,
    'titleAr', t.title_ar,
    'amount', t.amount,
    'fee', t.fee,
    'reference', t.reference,
    'status', t.status,
    'fromLabel', t.from_label,
    'toLabel', t.to_label,
    'method', t.method,
    'methodAr', t.method_ar,
    'date', to_char(t.created_at, 'Mon DD, YYYY • HH12:MI AM'),
    'fromAccount', v_from_label,
    'createdAt', t.created_at
  ) INTO v_result
  FROM transactions t WHERE t.id = v_tx_id;

  RETURN v_result;
END;
$$;
