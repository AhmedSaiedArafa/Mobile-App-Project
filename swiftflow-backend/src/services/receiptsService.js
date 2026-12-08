// Receipt PDFs saved in a private Supabase Storage bucket (used instead of Google Cloud Storage).
// The PDF is built from the transaction in the database, not from data sent by the app.
import PDFDocument from 'pdfkit';
import { supabase } from '../config/supabase.js';
import { AppError, notFound } from '../utils/errors.js';
import { getTransactionById } from './transactionsService.js';

export const RECEIPTS_BUCKET = 'receipts';
export const SIGNED_URL_SECONDS = 60 * 60; // links work for 1 hour

export const receiptPath = (userId, txId) => `${userId}/${txId}.pdf`;

const money = (n) =>
  `${Math.abs(Number(n) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} EGP`;

const TYPE_LABEL = { sent: 'Money sent', received: 'Money received', bill: 'Bill payment' };

// Build the receipt PDF (English only, the built-in fonts don't support Arabic)
export function buildReceiptPdf(tx) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A5', margin: 40, info: { Title: `SwiftFlow receipt ${tx.reference}` } });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fillColor('#3D5AFE').fontSize(22).font('Helvetica-Bold').text('SwiftFlow');
    doc.fillColor('#6B7280').fontSize(10).font('Helvetica').text('Payment receipt');
    doc.moveDown(1.5);

    doc.fillColor('#111827').fontSize(12).font('Helvetica-Bold').text(tx.title || TYPE_LABEL[tx.type] || 'Transaction');
    doc.fontSize(26).text(money(tx.amount));
    doc.fillColor(tx.status === 'success' ? '#16A34A' : '#DC2626').fontSize(10).font('Helvetica')
      .text(tx.status === 'success' ? 'Completed' : String(tx.status || '').toUpperCase());
    doc.moveDown(1);

    const rows = [
      ['Type', TYPE_LABEL[tx.type] || tx.type],
      ['Reference', tx.reference],
      ['Date', tx.date],
      ['From', tx.from],
      ['To', tx.to],
      ['Method', tx.method],
      ['Fee', tx.fee ? money(tx.fee) : 'Free'],
      ['Total', money(Math.abs(Number(tx.amount) || 0) + (Number(tx.fee) || 0))],
    ].filter(([, v]) => v);

    for (const [label, value] of rows) {
      const y = doc.y;
      doc.fillColor('#6B7280').font('Helvetica').fontSize(10).text(label, 40, y, { width: 110 });
      doc.fillColor('#111827').font(label === 'Total' ? 'Helvetica-Bold' : 'Helvetica')
        .text(String(value), 150, y, { width: doc.page.width - 190, align: 'right' });
      doc.moveDown(0.6);
    }

    doc.moveDown(2);
    doc.fillColor('#9CA3AF').fontSize(8).font('Helvetica')
      .text(`Generated ${new Date().toISOString().replace('T', ' ').slice(0, 16)} UTC`, 40, doc.y, { align: 'center' });
    doc.end();
  });
}

function storageError(error) {
  if (/bucket not found/i.test(error?.message || '')) {
    return new AppError(503, 'STORAGE_NOT_CONFIGURED', `Supabase Storage bucket "${RECEIPTS_BUCKET}" does not exist yet`);
  }
  return error;
}

async function signedUrl(path) {
  const { data, error } = await supabase.storage.from(RECEIPTS_BUCKET).createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error) return { error };
  return { url: data.signedUrl };
}

// Create or replace the receipt for one of the user's transactions
export async function saveReceipt(userId, txId) {
  const tx = await getTransactionById(userId, txId); // 404 if it's not this user's
  const pdf = await buildReceiptPdf(tx);
  const path = receiptPath(userId, txId);

  const { error } = await supabase.storage
    .from(RECEIPTS_BUCKET)
    .upload(path, pdf, { contentType: 'application/pdf', upsert: true });
  if (error) throw storageError(error);

  const link = await signedUrl(path);
  if (link.error) throw storageError(link.error);
  return { url: link.url, expiresIn: SIGNED_URL_SECONDS, saved: true };
}

// New link to an existing receipt, or 404 if there isn't one
export async function getReceipt(userId, txId) {
  await getTransactionById(userId, txId);
  const link = await signedUrl(receiptPath(userId, txId));
  if (link.error) {
    const err = storageError(link.error);
    if (err instanceof AppError) throw err;
    throw notFound('No saved receipt for this transaction');
  }
  return { url: link.url, expiresIn: SIGNED_URL_SECONDS, saved: true };
}
