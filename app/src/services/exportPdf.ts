import { Platform, Share } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Account, Client } from '@/types';
import { ACTIVITY_META } from '@/utils/activity';

type CoachBrand = Pick<Account, 'name' | 'title' | 'logoUri'> | null;

const SAFE_DATA_IMAGE_URI = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_EXTERNAL_IMAGE_URI = /^(file|https):\/\/[^\s"'<>]+$/;

export const isSafeImageUri = (uri: string | null | undefined): uri is string =>
  typeof uri === 'string' && (SAFE_DATA_IMAGE_URI.test(uri) || SAFE_EXTERNAL_IMAGE_URI.test(uri));

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function buildClientReportHtml(client: Client, coach: CoachBrand): string {
  const status = ACTIVITY_META[client.activity];
  const dateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const logoSrc = isSafeImageUri(coach?.logoUri) ? coach.logoUri : null;
  const logoHtml = logoSrc
    ? `<img src="${escapeHtml(logoSrc)}" alt="Logo Coach" style="width:48px;height:48px;border-radius:10px;object-fit:cover;border:1px solid #2D333F;" />`
    : `<div style="width:48px;height:48px;border-radius:10px;background:#3B82F6;color:#0F1115;font-weight:700;font-size:18px;display:flex;align-items:center;justify-content:center;">NR</div>`;

  const coachName = escapeHtml(coach?.name ?? 'NexRep Coach');
  const coachTitle = escapeHtml(coach?.title ?? 'Personal Trainer');
  const weightText = client.checkIn.weight ? `${client.checkIn.weight} kg` : '—';
  const sleepText = client.checkIn.sleep ? `${client.checkIn.sleep} jam` : '—';
  const rpeText = client.checkIn.rpe ? `${client.checkIn.rpe}/10` : '—';
  const videoBlock = client.video
    ? `<div class="card">
        <div class="label">VIDEO FORM CHECK</div>
        <div class="title">${escapeHtml(client.video.title)}</div>
        <div class="muted">${escapeHtml(client.video.date)} · Durasi ${escapeHtml(client.video.duration)} · ${
          client.video.pendingReview ? 'Menunggu review' : 'Sudah direview'
        }</div>
      </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, 'Inter', sans-serif; }
    body { margin: 0; padding: 28px; background: #FFFFFF; color: #0F1115; }
    .header { background: #0F1115; color: #F8FAFC; padding: 20px 24px; border-radius: 14px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
    .brand { display: flex; align-items: center; gap: 14px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 600; background: #16243E; color: #93C5FD; }
    .section { margin-top: 20px; }
    .card { border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 18px; margin-top: 12px; }
    .label { font-size: 11px; font-weight: 600; color: #64748B; letter-spacing: 0.4px; text-transform: uppercase; margin-bottom: 6px; }
    .title { font-size: 16px; font-weight: 700; color: #0F1115; }
    .muted { font-size: 13px; color: #475569; margin-top: 4px; }
    .grid { display: flex; gap: 12px; margin-top: 12px; }
    .metric { flex: 1; background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px; }
    .metric-val { font-size: 20px; font-weight: 700; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; margin-top: 4px; }
    .bar-bg { height: 8px; background: #E2E8F0; border-radius: 999px; overflow: hidden; margin-top: 8px; }
    .bar-fill { height: 100%; background: ${client.adherence >= 90 ? '#10B981' : '#F97316'}; width: ${Math.max(0, Math.min(100, client.adherence))}%; }
    .footer { margin-top: 28px; padding-top: 12px; border-top: 1px solid #E2E8F0; font-size: 11px; color: #64748B; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand">
      ${logoHtml}
      <div>
        <div style="font-size:16px;font-weight:700;">${coachName}</div>
        <div style="font-size:12px;color:#94A3B8;margin-top:2px;">${coachTitle}</div>
      </div>
    </div>
    <div style="text-align:right;">
      <div class="badge">LAPORAN KLIEN</div>
      <div style="font-size:11px;color:#94A3B8;margin-top:6px;">${escapeHtml(dateStr)}</div>
    </div>
  </div>

  <div class="section card">
    <div class="label">IDENTITAS &amp; PROGRAM</div>
    <div class="title">${escapeHtml(client.name)}</div>
    <div class="muted">Program aktif: <strong>${escapeHtml(client.program)}</strong> · Status: ${escapeHtml(status.label)} · Streak: ${client.streak} hari</div>
    <div style="margin-top:12px;">
      <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
        <span>Kepatuhan Program (Adherence)</span>
        <span>${client.adherence}%</span>
      </div>
      <div class="bar-bg"><div class="bar-fill"></div></div>
    </div>
  </div>

  <div class="section">
    <div class="label">WEEKLY CHECK-IN</div>
    <div class="grid">
      <div class="metric">
        <div class="label">Berat</div>
        <div class="metric-val">${escapeHtml(weightText)}</div>
      </div>
      <div class="metric">
        <div class="label">Tidur</div>
        <div class="metric-val">${escapeHtml(sleepText)}</div>
      </div>
      <div class="metric">
        <div class="label">Rata-rata RPE</div>
        <div class="metric-val">${escapeHtml(rpeText)}</div>
      </div>
    </div>
  </div>

  <div class="section card">
    <div class="label">CATATAN COACH (PINNED NOTE)</div>
    <div class="muted" style="color:#0F1115;line-height:1.5;">${escapeHtml(client.note)}</div>
  </div>

  ${videoBlock}

  <div class="footer">
    <span>Dibuat dengan NexRep Pro Coach</span>
    <span>${coachName}</span>
  </div>
</body>
</html>`;
}

async function renderPdfFile(client: Client, coach: CoachBrand) {
  const html = buildClientReportHtml(client, coach);
  try {
    return await Print.printToFileAsync({ html });
  } catch (firstErr) {
    console.error('[exportPdf] printToFileAsync failed:', firstErr);
    // Coba ulang tanpa logo inline jika gambar base64 besar/bermasalah di WKWebView.
    const fallbackHtml = coach?.logoUri
      ? buildClientReportHtml(client, { ...coach, logoUri: null })
      : html;
    if (coach?.logoUri) {
      try {
        return await Print.printToFileAsync({ html: fallbackHtml });
      } catch (noLogoErr) {
        console.error('[exportPdf] printToFileAsync without logo failed:', noLogoErr);
      }
    }
    if (Platform.OS === 'ios') {
      try {
        return await Print.printToFileAsync({ html: fallbackHtml, useMarkupFormatter: true });
      } catch (markupErr) {
        console.error('[exportPdf] printToFileAsync useMarkupFormatter failed:', markupErr);
      }
    }
    throw firstErr;
  }
}

export async function exportClientReportPdf(client: Client, coach: CoachBrand) {
  const dialogTitle = `Laporan ${client.name}`;
  let uri = '';
  try {
    const file = await renderPdfFile(client, coach);
    uri = file.uri;
  } catch (renderErr) {
    if (Platform.OS === 'ios') {
      // Fallback terakhir iOS: buka native Print/PDF sheet langsung di memori tanpa file cache.
      console.error('[exportPdf] falling back to Print.printAsync:', renderErr);
      const html = buildClientReportHtml(client, coach ? { ...coach, logoUri: null } : null);
      try {
        await Print.printAsync({ html });
        return { uri: '', shared: true };
      } catch (printErr) {
        const msg = printErr instanceof Error ? printErr.message : String(printErr);
        if (/did not complete|cancel/i.test(msg)) {
          return { uri: '', shared: true };
        }
        throw printErr;
      }
    }
    throw renderErr;
  }

  const canShare = await Sharing.isAvailableAsync();
  if (canShare) {
    try {
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        dialogTitle,
        UTI: 'com.adobe.pdf',
      });
    } catch (shareErr) {
      if (Platform.OS === 'ios') {
        // Di Expo Go iOS, expo-sharing bisa melempar FilePermissionException pada path scoped;
        // React Native Share.share({ url }) langsung memanggil UIActivityViewController.
        console.error('[exportPdf] Sharing.shareAsync failed, falling back to Share.share:', shareErr);
        await Share.share({ url: uri, title: dialogTitle });
        return { uri, shared: true };
      }
      throw shareErr;
    }
  }
  return { uri, shared: canShare };
}
