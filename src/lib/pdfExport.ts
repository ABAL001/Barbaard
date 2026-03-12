import type { MonthSummaryData } from '@/types';

const MONTH_NAMES = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];

const DAY_ABBR = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

function formatPrice(cents: number): string {
  return `€ ${(cents / 100).toFixed(2).replace('.', ',')}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return `${DAY_ABBR[d.getDay()]} ${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`;
}

export async function generateMonthlyPdf(summary: MonthSummaryData) {
  // Dynamic import — jspdf wordt alleen geladen als PDF nodig is
  const { jsPDF } = await import('jspdf');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const [yearStr, monthStr] = summary.month.split('-');
  const monthName = MONTH_NAMES[parseInt(monthStr) - 1];

  // ============================================================
  // HEADER
  // ============================================================
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('DAGONTVANGSTENBOEK', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('BarBaard — barbershop by Lise', pageWidth / 2, y, { align: 'center' });
  y += 5;
  doc.setFontSize(8);
  doc.text('BTW: _______________', pageWidth / 2, y, { align: 'center' });
  y += 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(`Maand: ${monthName} ${yearStr}`, margin, y);
  y += 8;

  // ============================================================
  // TABLE HEADER
  // ============================================================
  const colX = {
    datum: margin,
    omschrijving: margin + 25,
    kas: margin + contentWidth - 75,
    bc: margin + contentWidth - 50,
    totaal: margin + contentWidth - 25,
  };

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setDrawColor(44, 24, 16);
  doc.setLineWidth(0.3);
  doc.line(margin, y, margin + contentWidth, y);
  y += 4;

  doc.text('Datum', colX.datum, y);
  doc.text('Omschrijving', colX.omschrijving, y);
  doc.text('Kas', colX.kas, y, { align: 'right' });
  doc.text('BC', colX.bc, y, { align: 'right' });
  doc.text('Totaal', colX.totaal + 25, y, { align: 'right' });
  y += 2;
  doc.line(margin, y, margin + contentWidth, y);
  y += 4;

  // ============================================================
  // TABLE ROWS
  // ============================================================
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  for (const day of summary.days) {
    // Nieuwe pagina als nodig
    if (y > 270) {
      doc.addPage();
      y = margin;
    }

    if (day.isClosed) {
      doc.setTextColor(180, 180, 180);
      doc.text(formatDate(day.date), colX.datum, y);
      doc.text('Gesloten', colX.omschrijving, y);
      doc.text('—', colX.kas, y, { align: 'right' });
      doc.text('—', colX.bc, y, { align: 'right' });
      doc.text('—', colX.totaal + 25, y, { align: 'right' });
      doc.setTextColor(0, 0, 0);
    } else {
      doc.text(formatDate(day.date), colX.datum, y);

      let desc = `${day.clientCount} klant${day.clientCount !== 1 ? 'en' : ''}`;
      if (day.noShowCount > 0) desc += ` (${day.noShowCount} no-show)`;
      doc.text(desc, colX.omschrijving, y);

      doc.text(day.cashTotal > 0 ? formatPrice(day.cashTotal) : '—', colX.kas, y, { align: 'right' });
      doc.text(day.bancontactTotal > 0 ? formatPrice(day.bancontactTotal) : '—', colX.bc, y, { align: 'right' });
      doc.setFont('helvetica', 'bold');
      doc.text(formatPrice(day.dayTotal), colX.totaal + 25, y, { align: 'right' });
      doc.setFont('helvetica', 'normal');
    }

    y += 5;
  }

  // ============================================================
  // TOTALS
  // ============================================================
  y += 2;
  doc.setLineWidth(0.5);
  doc.line(margin, y, margin + contentWidth, y);
  y += 5;

  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('MAANDTOTAAL', colX.omschrijving, y);
  doc.setTextColor(22, 163, 74); // cash green
  doc.text(formatPrice(summary.totalCash), colX.kas, y, { align: 'right' });
  doc.setTextColor(37, 99, 235); // bc blue
  doc.text(formatPrice(summary.totalBancontact), colX.bc, y, { align: 'right' });
  doc.setTextColor(0, 0, 0);
  doc.text(formatPrice(summary.grandTotal), colX.totaal + 25, y, { align: 'right' });
  y += 7;

  // Stats
  doc.setFontSize(8);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(120, 120, 120);
  doc.text(`${summary.workingDays} werkdagen | ${summary.totalClients} klanten | gem. ${formatPrice(Math.round(summary.grandTotal / Math.max(summary.workingDays, 1)))}/dag`, margin, y);

  if (summary.totalNoShows > 0) {
    y += 5;
    doc.text(`Gecorrigeerd totaal (excl. ${summary.totalNoShows} no-shows): ${formatPrice(summary.totalCorrected)}`, margin, y);
  }

  // ============================================================
  // FOOTER
  // ============================================================
  doc.setTextColor(180, 180, 180);
  doc.setFontSize(7);
  doc.text(
    `BarBaard — gegenereerd op ${new Date().toLocaleDateString('nl-BE')}`,
    pageWidth / 2,
    285,
    { align: 'center' }
  );

  // Download
  doc.save(`dagontvangstenboek-${monthName}-${yearStr}.pdf`);
}
