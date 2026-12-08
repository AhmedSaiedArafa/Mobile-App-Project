export const isValidIPA = (v) => /^[a-z0-9._-]{3,}@swiftflow$/i.test(v.trim());

export const isValidIPAHandle = (v) => /^[a-z0-9][a-z0-9._-]{2,19}$/.test(v);

export const isValidEgMobile = (v) => /^01[0125]\d{8}$/.test(v.replace(/\s/g, ''));

export const isValidNationalId = (v) => /^\d{14}$/.test(v.replace(/\s/g, ''));

export const isValidPin = (v) => /^\d{6}$/.test(v);

export const isWeakPin = (p) =>
  /^(\d)\1{5}$/.test(p) || '0123456789'.includes(p) || '9876543210'.includes(p);
