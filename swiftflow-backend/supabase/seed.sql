-- SwiftFlow Seed Data
-- Run this AFTER schema.sql and functions.sql.
-- Populates catalog tables and creates a demo user with accounts/transactions.

-- ============================================================
-- BANKS (static catalog, copied from src/data/mock.js)
-- ============================================================

INSERT INTO banks (id, name, name_ar, short, color) VALUES
  ('nbe',    'National Bank of Egypt',          'البنك الأهلي المصري',          'NBE',  '#0B6B3A'),
  ('bm',     'Banque Misr',                     'بنك مصر',                      'BM',   '#8E1B1B'),
  ('cib',    'Commercial International Bank',   'البنك التجاري الدولي',         'CIB',  '#0A4DA2'),
  ('qnb',    'QNB Al Ahli',                     'بنك QNB الأهلي',               'QNB',  '#5C1A4A'),
  ('alex',   'Bank of Alexandria',              'بنك الإسكندرية',               'ALEX', '#C8102E'),
  ('aaib',   'Arab African International Bank', 'البنك العربي الأفريقي الدولي', 'AAIB', '#1E3A8A'),
  ('hsbc',   'HSBC Egypt',                      'بنك HSBC مصر',                 'HSBC', '#DB0011'),
  ('adib',   'Abu Dhabi Islamic Bank',          'مصرف أبوظبي الإسلامي',         'ADIB', '#0F766E'),
  ('faisal', 'Faisal Islamic Bank',             'بنك فيصل الإسلامي',            'FIB',  '#166534'),
  ('cae',    'Crédit Agricole Egypt',           'بنك كريدي أجريكول مصر',        'CAE',  '#047857')
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- BILL CATEGORIES
-- ============================================================

INSERT INTO bill_categories (id, name, name_ar, icon, accent, mode, field_label, field_label_ar, field_placeholder, field_placeholder_ar, field_keyboard, field_min, field_max) VALUES
  ('electricity',  'Electricity',    'الكهرباء',           'flash',             'yellow', 'inquiry', 'Meter / Account Number', 'رقم العداد / الحساب',                    'e.g. 0123456789',          'مثال: 0123456789',    'number-pad', 8, 14),
  ('water',        'Water',          'المياه',             'water',             'blue',   'inquiry', 'Customer Number',        'رقم العميل',                             'e.g. 4400112233',          'مثال: 4400112233',    'number-pad', 8, 14),
  ('gas',          'Natural Gas',    'الغاز الطبيعي',     'flame',             'orange', 'inquiry', 'Subscriber Number',      'رقم المشترك',                            'e.g. 22003311',            'مثال: 22003311',      'number-pad', 6, 12),
  ('mobile',       'Mobile',         'الموبايل',           'phone-portrait',    'purple', 'amount',  'Mobile Number',          'رقم الموبايل',                            '01X XXXX XXXX',            NULL,                  'phone-pad',  11, 11),
  ('internet',     'Internet',       'الإنترنت',           'wifi',              'teal',   'inquiry', 'Landline Number (with area code)', 'رقم التليفون الأرضي (بكود المحافظة)', 'e.g. 0223456789',  'مثال: 0223456789',    'phone-pad',  9, 11),
  ('landline',     'Landline',       'التليفون الأرضي',   'call',              'green',  'inquiry', 'Landline Number (with area code)', 'رقم التليفون الأرضي (بكود المحافظة)', 'e.g. 0223456789',  'مثال: 0223456789',    'phone-pad',  9, 11),
  ('education',    'Education',      'التعليم',            'school',            'blue',   'inquiry', 'Student ID',             'الرقم الجامعي',                           'e.g. 20231045',            'مثال: 20231045',      'number-pad', 6, 14),
  ('donations',    'Donations',      'التبرعات',           'heart',             'pink',   'amount',  'Donor Mobile (optional)','موبايل المتبرع (اختياري)',                  '01X XXXX XXXX',            NULL,                  'phone-pad',  0, 11),
  ('insurance',    'Insurance',      'التأمين',            'shield-checkmark',  'green',  'inquiry', 'Policy Number',          'رقم الوثيقة',                             'e.g. POL-778812',          'مثال: POL-778812',    'default',    6, 20),
  ('cards',        'Credit Cards',   'بطاقات الائتمان',   'card',              'purple', 'amount',  'Card Number',            'رقم البطاقة',                             'XXXX XXXX XXXX XXXX',      NULL,                  'number-pad', 16, 19),
  ('government',   'Government',     'الخدمات الحكومية',  'business',          'orange', 'inquiry', 'Reference Number',       'الرقم المرجعي',                           'e.g. 9988776655',          'مثال: 9988776655',    'number-pad', 8, 16),
  ('subscriptions','Subscriptions',  'الاشتراكات',        'tv',                'red',    'amount',  'Subscriber ID / Email',  'رقم المشترك / البريد',                    'Your account ID',          'معرّف حسابك',        'default',    3, 50)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- PROVIDERS
-- ============================================================

INSERT INTO providers (id, category_id, name, name_ar, short, color, services) VALUES
  -- Electricity
  ('nced', 'electricity', 'North Cairo Electricity',  'شمال القاهرة لتوزيع الكهرباء', 'NC', '#E0A100', NULL),
  ('sced', 'electricity', 'South Cairo Electricity',  'جنوب القاهرة لتوزيع الكهرباء', 'SC', '#D08F00', NULL),
  ('aedc', 'electricity', 'Alexandria Electricity',   'الإسكندرية لتوزيع الكهرباء',   'AX', '#C77D00', NULL),
  ('cedc', 'electricity', 'Canal Electricity',        'القناة لتوزيع الكهرباء',       'CN', '#B26A00', NULL),
  ('nded', 'electricity', 'North Delta Electricity',  'شمال الدلتا لتوزيع الكهرباء',  'ND', '#996000', NULL),
  -- Water
  ('cw', 'water', 'Cairo Water Company',      'شركة مياه القاهرة',      'CW', '#2F6BFF', NULL),
  ('gw', 'water', 'Giza Water Company',       'شركة مياه الجيزة',       'GW', '#1E4FD8', NULL),
  ('aw', 'water', 'Alexandria Water Company', 'شركة مياه الإسكندرية',   'AW', '#173EAD', NULL),
  -- Gas
  ('pt', 'gas', 'Petrotrade', 'بتروتريد',   'PT', '#F07A1A', NULL),
  ('tg', 'gas', 'Town Gas',   'تاون جاس',   'TG', '#D9630A', NULL),
  ('eg', 'gas', 'Egypt Gas',  'غاز مصر',    'EG', '#B54F05', NULL),
  -- Mobile
  ('voda',   'mobile', 'Vodafone',   'فودافون',       'V',  '#E60000', ARRAY['Recharge', 'Postpaid Bill', 'Internet Bundle']),
  ('orange', 'mobile', 'Orange',     'أورنج',         'O',  '#FF7900', ARRAY['Recharge', 'Postpaid Bill', 'Internet Bundle']),
  ('eand',   'mobile', 'e& Egypt',   'اتصالات من e&', 'e&', '#D50032', ARRAY['Recharge', 'Postpaid Bill']),
  ('we',     'mobile', 'WE',         'وي',            'WE', '#5C2D91', ARRAY['Recharge', 'Postpaid Bill']),
  -- Internet
  ('wehome', 'internet', 'WE Home Internet',       'إنترنت وي المنزلي',       'WE', '#5C2D91', NULL),
  ('vadsl',  'internet', 'Vodafone Home Internet',  'إنترنت فودافون المنزلي',  'V',  '#E60000', NULL),
  ('oadsl',  'internet', 'Orange Home Internet',    'إنترنت أورنج المنزلي',    'O',  '#FF7900', NULL),
  ('eadsl',  'internet', 'e& Home Internet',        'إنترنت e& المنزلي',       'e&', '#D50032', NULL),
  -- Landline
  ('te', 'landline', 'Telecom Egypt', 'المصرية للاتصالات', 'TE', '#5C2D91', NULL),
  -- Education
  ('cu',  'education', 'Cairo University',       'جامعة القاهرة',      'CU',  '#1E3A8A', NULL),
  ('asu', 'education', 'Ain Shams University',   'جامعة عين شمس',     'ASU', '#0F766E', NULL),
  ('au',  'education', 'Alexandria University',  'جامعة الإسكندرية',   'AU',  '#7C2D12', NULL),
  -- Donations
  ('efb',    'donations', 'Egyptian Food Bank',                  'بنك الطعام المصري',                'EFB', '#16A36A', NULL),
  ('57357',  'donations', 'Children''s Cancer Hospital 57357',   'مستشفى سرطان الأطفال 57357',       '57',  '#E5484D', NULL),
  ('myf',    'donations', 'Magdi Yacoub Heart Foundation',       'مؤسسة مجدي يعقوب للقلب',          'MY',  '#B91C1C', NULL),
  ('resala', 'donations', 'Resala Charity',                      'جمعية رسالة',                      'R',   '#0E9F9A', NULL),
  -- Insurance
  ('misr',    'insurance', 'Misr Insurance',  'مصر للتأمين',  'MI',  '#0B6B3A', NULL),
  ('axa',     'insurance', 'AXA Egypt',       'أكسا مصر',     'AXA', '#00008F', NULL),
  ('allianz', 'insurance', 'Allianz Egypt',   'أليانز مصر',   'AZ',  '#003781', NULL),
  -- Credit Cards
  ('cibcc', 'cards', 'CIB Credit Card',         'بطاقة ائتمان CIB',           'CIB', '#0A4DA2', NULL),
  ('nbecc', 'cards', 'NBE Credit Card',         'بطاقة ائتمان البنك الأهلي',   'NBE', '#0B6B3A', NULL),
  ('bmcc',  'cards', 'Banque Misr Credit Card', 'بطاقة ائتمان بنك مصر',       'BM',  '#8E1B1B', NULL),
  ('qnbcc', 'cards', 'QNB Credit Card',         'بطاقة ائتمان QNB',           'QNB', '#5C1A4A', NULL),
  -- Government
  ('traffic', 'government', 'Traffic Violations',      'المخالفات المرورية',       'TV',  '#F07A1A', NULL),
  ('tax',     'government', 'Egyptian Tax Authority',  'مصلحة الضرائب المصرية',    'ETA', '#1E3A8A', NULL),
  ('customs', 'government', 'Egyptian Customs',        'الجمارك المصرية',          'EC',  '#0F766E', NULL),
  -- Subscriptions
  ('shahid',  'subscriptions', 'Shahid VIP', 'شاهد VIP', 'S',   '#16A36A', NULL),
  ('watchit', 'subscriptions', 'Watch It',   'واتش إت',  'W',   '#E5484D', NULL),
  ('osn',     'subscriptions', 'OSN+',       'OSN+',      'OSN', '#111827', NULL)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- FAQS
-- ============================================================

INSERT INTO faqs (id, category, question, question_ar, answer, answer_ar, sort_order) VALUES
  ('f1',  'General',       'What is SwiftFlow?',              'ما هو سويفت فلو؟',                 'SwiftFlow lets you send and receive money instantly between bank accounts, cards and wallets in Egypt, 24/7, and pay your bills from one app.', 'يتيح لك سويفت فلو إرسال واستقبال الأموال فوراً بين الحسابات البنكية والبطاقات والمحافظ في مصر على مدار الساعة، ودفع فواتيرك من تطبيق واحد.', 1),
  ('f2',  'General',       'Which banks can I link?',         'ما البنوك التي يمكنني ربطها؟',       'You can link debit cards and accounts from any participating bank in Egypt. Go to Accounts > Link account and follow the steps.', 'يمكنك ربط بطاقات الخصم والحسابات من أي بنك مشارك في مصر. اذهب إلى الحسابات > ربط حساب واتبع الخطوات.', 2),
  ('f3',  'Transfers',     'How long does a transfer take?',  'كم يستغرق التحويل؟',                'Transfers are instant. The money reaches the recipient within seconds, any day and any time.', 'التحويلات فورية، وتصل الأموال إلى المستفيد خلال ثوانٍ في أي يوم وأي وقت.', 3),
  ('f4',  'Transfers',     'Can I cancel a transfer?',        'هل يمكنني إلغاء تحويل؟',            'No. Instant transfers cannot be reversed once confirmed. Always check the recipient name before entering your PIN.', 'لا. لا يمكن استرداد التحويلات الفورية بعد تأكيدها. تحقق دائماً من اسم المستفيد قبل إدخال رقمك السري.', 4),
  ('f5',  'Transfers',     'What can I send money to?',       'إلى أين يمكنني إرسال الأموال؟',     'You can send to an SwiftFlow address (IPA), a mobile number linked to SwiftFlow, a bank account number or IBAN, a card, or a mobile wallet.', 'يمكنك الإرسال إلى عنوان سويفت فلو (IPA)، أو رقم موبايل مرتبط بسويفت فلو، أو رقم حساب بنكي أو IBAN، أو بطاقة، أو محفظة موبايل.', 5),
  ('f6',  'Bills',         'Which bills can I pay?',          'ما الفواتير التي يمكنني دفعها؟',     'Electricity, water, gas, mobile, internet, landline, education, insurance, credit cards, government services, subscriptions and donations.', 'الكهرباء والمياه والغاز والموبايل والإنترنت والتليفون الأرضي والتعليم والتأمين وبطاقات الائتمان والخدمات الحكومية والاشتراكات والتبرعات.', 6),
  ('f7',  'Bills',         'I paid a bill but it still shows as due', 'دفعت فاتورة لكنها ما زالت تظهر مستحقة', 'Billers can take up to 24 hours to update. If it still shows as due after that, contact support with your reference number.', 'قد تستغرق الجهات حتى 24 ساعة لتحديث البيانات. إذا ظلت مستحقة بعد ذلك، تواصل مع الدعم مع ذكر الرقم المرجعي.', 7),
  ('f8',  'IPA',           'What is an IPA?',                 'ما هو عنوان IPA؟',                  'An SwiftFlow Address is a short name like name@swiftflow that people can use to send you money without knowing your account number.', 'عنوان سويفت فلو هو اسم قصير مثل name@swiftflow يمكن للآخرين استخدامه لإرسال الأموال إليك دون معرفة رقم حسابك.', 8),
  ('f9',  'IPA',           'Can I have more than one IPA?',   'هل يمكنني امتلاك أكثر من عنوان IPA؟', 'Yes. You can create one IPA per linked account and choose which one is your default for receiving money.', 'نعم. يمكنك إنشاء عنوان لكل حساب مرتبط واختيار العنوان الافتراضي لاستقبال الأموال.', 9),
  ('f10', 'Security',      'What is the IPN PIN?',            'ما هو الرقم السري IPN؟',            'Your 6-digit IPN PIN confirms every transaction. Never share it with anyone, including people claiming to be bank staff.', 'رقمك السري IPN المكوّن من 6 أرقام يؤكد كل معاملة. لا تشاركه مع أي شخص، حتى من يدّعي أنه موظف بنك.', 10),
  ('f11', 'Security',      'I forgot my PIN',                 'نسيت رقمي السري',                   'Go to Profile > Change PIN > Forgot PIN and verify with your card details to set a new one.', 'اذهب إلى حسابي > تغيير الرقم السري > نسيت الرقم السري، وتحقق ببيانات بطاقتك لتعيين رقم جديد.', 11),
  ('f12', 'Fees & Limits', 'What are the transfer fees?',     'ما رسوم التحويل؟',                  'Transfers cost 0.1% of the amount, with a minimum of 0.50 EGP and a maximum of 20 EGP per transfer.', 'تبلغ رسوم التحويل 0.1% من المبلغ، بحد أدنى 0.50 ج.م وحد أقصى 20 ج.م لكل تحويل.', 12),
  ('f13', 'Fees & Limits', 'What are the transfer limits?',   'ما حدود التحويل؟',                  'You can transfer up to 70,000 EGP per day. Your bank may apply its own limits as well.', 'يمكنك تحويل حتى 70,000 ج.م يومياً، وقد يطبق بنكك حدوداً إضافية.', 13)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- DEMO USER
-- Password: "demo123" (for Supabase Auth)
-- PIN: 123456 (bcrypt hash below)
-- ============================================================

-- The demo user. The auth_id must be set to the Supabase Auth
-- user's id after you create them via the dashboard or API.
-- For now we use a placeholder UUID; update it after sign-up.

DO $$
DECLARE
  v_user_id  UUID;
  v_acct_cib UUID;
  v_acct_bm  UUID;
BEGIN
  -- Create user (PIN hash for '123456' with bcrypt cost 10)
  INSERT INTO users (full_name, full_name_ar, phone, email, national_id, pin_hash, verified, member_since)
  VALUES (
    'Ahmed Saied', 'أحمد سعيد', '01001234567', 'ahmed.saied@example.com',
    '29901011234567',
    '$2b$10$Gt20CYAyb83aFb2buvegPOnV8FRUwRtNWRrDdp7y0lOstvYU.q07e',
    TRUE, '2024-03-01'::timestamptz
  )
  ON CONFLICT (phone) DO UPDATE SET full_name = EXCLUDED.full_name
  RETURNING id INTO v_user_id;

  -- Settings
  INSERT INTO user_settings (user_id) VALUES (v_user_id) ON CONFLICT DO NOTHING;

  -- Linked accounts
  INSERT INTO linked_accounts (id, user_id, bank_id, account_name, account_name_ar, account_number, masked_number, holder_name, account_type, balance, logo, logo_bg, logo_fg, linked_on)
  VALUES (gen_random_uuid(), v_user_id, 'cib', 'CIB Current Account', 'الحساب الجاري - CIB', '1000234567891', '•••• 4821', 'Ahmed Saied', 'Current', 18250.00, 'CIB', '#FFFFFF', '#0A4DA2', '2026-10-12')
  RETURNING id INTO v_acct_cib;

  INSERT INTO linked_accounts (id, user_id, bank_id, account_name, account_name_ar, account_number, masked_number, holder_name, account_type, balance, logo, logo_bg, logo_fg, linked_on)
  VALUES (gen_random_uuid(), v_user_id, 'bm', 'Banque Misr Savings', 'حساب توفير - بنك مصر', '2000987654321', '•••• 7703', 'Ahmed Saied', 'Savings', 7180.00, 'BM', '#14112E', '#FF5A5F', '2026-10-20')
  RETURNING id INTO v_acct_bm;

  -- IPA addresses
  INSERT INTO ipa_addresses (user_id, address, account_id, is_default)
  VALUES
    (v_user_id, 'ahmed.saied@swiftflow', v_acct_cib, TRUE),
    (v_user_id, 'ahmed.savings@swiftflow', v_acct_bm, FALSE);

  -- Recipients
  INSERT INTO recipients (user_id, name, name_ar, ipa, mobile, bank_code, is_favorite, accent) VALUES
    (v_user_id, 'Ahmed Mohamed', 'أحمد محمد',  'ahmed.mohamed@swiftflow', '01012345678', 'CIB',  TRUE,  'purple'),
    (v_user_id, 'Sara Ali',      'سارة علي',    'sara.ali@swiftflow',      '01198765432', 'NBE',  TRUE,  'green'),
    (v_user_id, 'Mona Hassan',   'منى حسن',     'mona.h@swiftflow',        '01234567890', 'QNB',  TRUE,  'pink'),
    (v_user_id, 'Omar Khaled',   'عمر خالد',    'omar.khaled@swiftflow',   '01555667788', 'BM',   FALSE, 'blue'),
    (v_user_id, 'Youssef Adel',  'يوسف عادل',   'youssef.adel@swiftflow',  '01066554433', 'HSBC', FALSE, 'orange'),
    (v_user_id, 'Nour El-Din',   'نور الدين',   'nour.eldin@swiftflow',    '01122334455', 'AAIB', FALSE, 'teal');

  -- Transactions
  INSERT INTO transactions (user_id, type, title, title_ar, amount, fee, reference, status, from_label, to_label, method, method_ar, from_account_id, to_ipa, created_at) VALUES
    (v_user_id, 'sent',     'Transfer to Ahmed Mohamed', 'تحويل إلى أحمد محمد',  -1000, 1.00, 'TRX-20261026-4821', 'success', 'CIB Current Account (•••• 4821)', 'ahmed.m@swiftflow',     'Transfer by IPA', 'تحويل عبر IPA', v_acct_cib, 'ahmed.m@swiftflow', '2026-10-26 14:30:00+02'),
    (v_user_id, 'bill',     'Electricity Bill',          'فاتورة كهرباء',         -350,  2.50, 'TRX-20261020-3377', 'success', 'CIB Current Account (•••• 4821)', 'North Cairo Electricity','Bill payment',    'دفع فاتورة',    v_acct_cib, NULL,                '2026-10-20 09:15:00+02'),
    (v_user_id, 'received', 'Received from Sara Ali',    'استلام من سارة علي',    2500,  0,    'TRX-20261019-5120', 'success', 'sara.ali@swiftflow',              'CIB Current Account (•••• 4821)', 'IPA Transfer', 'تحويل IPA',  v_acct_cib, NULL,  '2026-10-19 18:40:00+02'),
    (v_user_id, 'sent',     'Transfer to Bank Account',  'تحويل إلى حساب بنكي',  -5000, 5.00, 'TRX-20261018-2209', 'success', 'CIB Current Account (•••• 4821)', 'CIB ••8802',            'Bank transfer',   'تحويل بنكي',    v_acct_cib, NULL,                '2026-10-18 13:05:00+02');

  -- Notifications
  INSERT INTO notifications (user_id, type, title, title_ar, body, body_ar, read, link, created_at) VALUES
    (v_user_id, 'transaction', 'Money sent',            'تم إرسال الأموال',         'You sent 1,000.00 EGP to Ahmed Mohamed.',                                              'أرسلت 1,000.00 ج.م إلى أحمد محمد.',                                             FALSE, NULL,       '2026-10-26 14:30:00+02'),
    (v_user_id, 'security',    'New login',             'تسجيل دخول جديد',          'Your account was accessed from a new iPhone 15. Not you? Change your PIN.',            'تم الدخول إلى حسابك من جهاز iPhone 15 جديد. لست أنت؟ غيّر رقمك السري.',           FALSE, 'Settings', '2026-10-26 09:12:00+02'),
    (v_user_id, 'bill',        'Bill due soon',         'فاتورة مستحقة قريباً',     'Your WE Home Internet bill of 610.00 EGP is due on Nov 05.',                           'فاتورة إنترنت وي المنزلي بقيمة 610.00 ج.م مستحقة في 5 نوفمبر.',                   FALSE, 'Payments', '2026-10-26 08:00:00+02'),
    (v_user_id, 'transaction', 'Money received',        'تم استلام أموال',          'Sara Ali sent you 2,500.00 EGP.',                                                      'أرسلت لك سارة علي 2,500.00 ج.م.',                                                TRUE,  NULL,       '2026-10-19 18:40:00+02'),
    (v_user_id, 'bill',        'Payment successful',    'تم الدفع بنجاح',          'Electricity bill of 350.00 EGP paid to North Cairo Electricity.',                       'تم دفع فاتورة كهرباء بقيمة 350.00 ج.م لشمال القاهرة لتوزيع الكهرباء.',             TRUE,  'Payments', '2026-10-20 09:15:00+02'),
    (v_user_id, 'offer',       'Pay bills, get cashback','ادفع فواتيرك واسترد نقداً','Get 5% cashback on your first 3 bill payments this month.',                            'احصل على 5% استرداد نقدي على أول 3 مدفوعات فواتير هذا الشهر.',                       TRUE,  NULL,       '2026-10-15 10:00:00+02'),
    (v_user_id, 'security',    'PIN changed',           'تم تغيير الرقم السري',    'Your IPN PIN was changed successfully.',                                                'تم تغيير رقمك السري IPN بنجاح.',                                                   TRUE,  NULL,       '2026-10-10 12:00:00+02');

  -- Trusted devices
  INSERT INTO trusted_devices (user_id, device_name, os, icon, location, location_ar, is_current, last_active_at, added_on) VALUES
    (v_user_id, 'iPhone 15',         'iOS 19.1',    'phone-portrait',         'Cairo, Egypt',      'القاهرة، مصر',       TRUE,  now(),                      '2026-01-04'),
    (v_user_id, 'Samsung Galaxy S24','Android 16',   'phone-portrait-outline', 'Giza, Egypt',       'الجيزة، مصر',        FALSE, '2026-10-22 10:00:00+02',   '2024-03-12'),
    (v_user_id, 'iPad Air',          'iPadOS 19',   'tablet-portrait-outline','Alexandria, Egypt', 'الإسكندرية، مصر',    FALSE, '2026-09-30 15:00:00+02',   '2025-06-18');

  -- Saved billers
  INSERT INTO saved_billers (user_id, nickname, nickname_ar, category_id, provider_id, reference) VALUES
    (v_user_id, 'Home Electricity', 'كهرباء المنزل',  'electricity', 'nced',   '0123456789'),
    (v_user_id, 'My Vodafone Line', 'خط فودافون',      'mobile',      'voda',   '01012345678'),
    (v_user_id, 'Home Internet',    'إنترنت المنزل',   'internet',    'wehome', '0223456789');

END $$;
