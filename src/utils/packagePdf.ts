import type { jsPDF } from 'jspdf';
import { BRAND, TourPackage } from '../data/visaData';
import { PackageDetailInfo } from '../data/packageDetails';
import {
  buildPackagePdfFilename,
  getPackagePricingDisplay,
  normalizePackageDisplay,
  sanitizePdfText,
} from './packageQuote';

// Brand Palette — matches the website modal (Navy / Gold / White)
const NAVY: [number, number, number] = [11, 25, 44];
const NAVY_SOFT: [number, number, number] = [20, 43, 71];
const GOLD: [number, number, number] = [200, 155, 60];
const GOLD_BRIGHT: [number, number, number] = [229, 193, 88];
const GOLD_DARK: [number, number, number] = [166, 123, 31];
const CREAM: [number, number, number] = [251, 246, 234];
const CREAM_BORDER: [number, number, number] = [235, 218, 180];
const SLATE_BG: [number, number, number] = [248, 249, 251];
const BORDER: [number, number, number] = [226, 231, 239];
const TEXT_DARK: [number, number, number] = [11, 25, 44];
const TEXT_BODY: [number, number, number] = [71, 85, 105];
const TEXT_MUTED: [number, number, number] = [100, 116, 139];
const WHITE: [number, number, number] = [255, 255, 255];
const GREEN: [number, number, number] = [21, 128, 61];
const GREEN_DARK: [number, number, number] = [22, 101, 52];
const GREEN_BG: [number, number, number] = [236, 247, 240];
const GREEN_BORDER: [number, number, number] = [188, 227, 201];
const BLUE_BG: [number, number, number] = [232, 240, 250];
const BLUE_BORDER: [number, number, number] = [197, 214, 236];

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN = 14;
const CONTENT_W = PAGE_W - MARGIN * 2;
const FOOTER_SAFE_Y = PAGE_H - 18;

async function loadImageAsHeroBanner(src?: string): Promise<string | null> {
  if (!src || typeof document === 'undefined') return null;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(null), 3500);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const w = 1200;
        const h = 420;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        // Solid Navy background first
        ctx.fillStyle = '#0B192C';
        ctx.fillRect(0, 0, w, h);

        // Cover-crop hero photo subtly
        const imgRatio = img.width / img.height;
        const targetRatio = w / h;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (imgRatio > targetRatio) {
          sw = img.height * targetRatio;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / targetRatio;
          sy = (img.height - sh) / 2;
        }
        ctx.globalAlpha = 0.34;
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        ctx.globalAlpha = 1;

        // Horizontal luxury Navy gradient matching PackageDetailModal hero
        const grad = ctx.createLinearGradient(0, 0, w, 0);
        grad.addColorStop(0, 'rgba(11, 25, 44, 0.94)');
        grad.addColorStop(0.58, 'rgba(11, 25, 44, 0.80)');
        grad.addColorStop(1, 'rgba(11, 25, 44, 0.62)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        resolve(canvas.toDataURL('image/jpeg', 0.86));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(null);
    };

    img.src = src;
  });
}

function drawRunningHeader(doc: jsPDF, refCode: string, title: string) {
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 18, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(0, 18, PAGE_W, 1.0, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(BRAND.name.toUpperCase(), MARGIN, 11.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(215, 224, 236);
  const rightText = sanitizePdfText(`${title}   |   REF: ${refCode}`);
  doc.text(rightText, PAGE_W - MARGIN, 11.5, { align: 'right' });
}

function drawSectionHeading(doc: jsPDF, y: number, eyebrow: string, heading: string): number {
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.7);
  doc.line(MARGIN, y - 1.2, MARGIN + 7, y - 1.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(...GOLD_DARK);
  doc.text(sanitizePdfText(eyebrow.toUpperCase()), MARGIN + 9.5, y);

  doc.setFont('times', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(...NAVY);
  doc.text(sanitizePdfText(heading), MARGIN, y + 6.5);

  return y + 11.5;
}

function drawCheckIcon(doc: jsPDF, x: number, y: number, color: [number, number, number]) {
  doc.setDrawColor(...color);
  doc.setLineWidth(0.55);
  doc.line(x, y + 0.2, x + 1.0, y + 1.2);
  doc.line(x + 1.0, y + 1.2, x + 2.7, y - 0.9);
}

function drawCrossIcon(doc: jsPDF, x: number, y: number, color: [number, number, number]) {
  doc.setDrawColor(...color);
  doc.setLineWidth(0.55);
  doc.line(x, y - 0.9, x + 2.2, y + 1.3);
  doc.line(x + 2.2, y - 0.9, x, y + 1.3);
}

function getBadgeStyle(mode: string): {
  bg: [number, number, number];
  border: [number, number, number];
  text: [number, number, number];
} {
  switch (mode) {
    case 'Private':
      return { bg: BLUE_BG, border: BLUE_BORDER, text: NAVY };
    case 'SIC':
      return { bg: CREAM, border: CREAM_BORDER, text: GOLD_DARK };
    case 'Entry':
      return { bg: GREEN_BG, border: GREEN_BORDER, text: GREEN_DARK };
    default:
      return { bg: SLATE_BG, border: BORDER, text: TEXT_BODY };
  }
}

function addPageFooters(doc: jsPDF, refCode: string) {
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.35);
    doc.line(MARGIN, PAGE_H - 12.5, PAGE_W - MARGIN, PAGE_H - 12.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(
      sanitizePdfText(`${BRAND.name}  ·  ${BRAND.tagline}  ·  ${BRAND.phoneDisplay}`),
      MARGIN,
      PAGE_H - 7.5
    );
    doc.text(
      sanitizePdfText(`Ref: ${refCode}   |   Page ${p} of ${totalPages}`),
      PAGE_W - MARGIN,
      PAGE_H - 7.5,
      { align: 'right' }
    );
  }
}

export async function generatePackageQuotePdf(
  pkg: TourPackage,
  detail: PackageDetailInfo
): Promise<string> {
  const { jsPDF: JsPDF } = await import('jspdf');
  const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const normalized = normalizePackageDisplay(pkg, detail);
  const pricing = getPackagePricingDisplay(pkg, detail);
  const pdfPerPerson = sanitizePdfText(pricing.perPersonLabel);
  const pdfTotal = sanitizePdfText(pricing.totalLabel);
  const pdfGroupTotalText = sanitizePdfText(pricing.groupTotalText);
  const localTaxLabel = detail.localTaxLabel || 'Tourism Dirham';
  const helplineLabel = (detail.helplineLabel || '24/7 On-Tour Emergency Helpline').toUpperCase();
  const footerNote =
    detail.footerNote || 'Rates & rooms subject to availability at confirmation.';
  const heroDataUrl = await loadImageAsHeroBanner(pkg.image);

  const startNewPage = () => {
    doc.addPage();
    drawRunningHeader(doc, detail.refCode, normalized.title);
    return 27;
  };

  const ensureSpace = (currentY: number, needed: number): number => {
    if (currentY + needed > FOOTER_SAFE_Y) {
      return startNewPage();
    }
    return currentY;
  };

  // =========================================================
  // PAGE 1 — LUXURY HERO BANNER + HOTEL + DAYS 1–3
  // =========================================================
  const heroH = 66;
  if (heroDataUrl) {
    doc.addImage(heroDataUrl, 'JPEG', 0, 0, PAGE_W, heroH);
  } else {
    doc.setFillColor(...NAVY);
    doc.rect(0, 0, PAGE_W, heroH, 'F');
    // Subtle decorative gold arc when no image is available
    doc.setDrawColor(...GOLD);
    doc.setLineWidth(0.3);
    doc.circle(190, 12, 34, 'S');
  }
  // Crisp gold bottom border matching modal hero
  doc.setFillColor(...GOLD);
  doc.rect(0, heroH, PAGE_W, 1.6, 'F');

  // Top brand strip inside hero
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(BRAND.name.toUpperCase(), MARGIN, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(215, 224, 236);
  doc.text(sanitizePdfText(BRAND.tagline), MARGIN, 16.5);

  // Ref badge on top right
  doc.setFillColor(...NAVY_SOFT);
  doc.setDrawColor(...GOLD);
  doc.setLineWidth(0.35);
  doc.roundedRect(PAGE_W - MARGIN - 48, 7.5, 48, 9.5, 1.8, 1.8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text('QUOTATION REF', PAGE_W - MARGIN - 24, 10.9, { align: 'center' });
  doc.setFontSize(7.8);
  doc.setTextColor(...WHITE);
  doc.text(sanitizePdfText(detail.refCode), PAGE_W - MARGIN - 24, 15, { align: 'center' });

  // Title & meta row
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(sanitizePdfText(`${detail.durationLabel.toUpperCase()}  ·  CURATED HOLIDAY QUOTATION`), MARGIN, 25);

  doc.setFont('times', 'bold');
  const heroTitleText = sanitizePdfText(normalized.title);
  doc.setFontSize(heroTitleText.length > 34 ? 17.5 : 22);
  doc.setTextColor(...WHITE);
  doc.text(heroTitleText, MARGIN, 33.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(226, 232, 240);
  doc.text(
    sanitizePdfText(
      `Location: ${detail.hotelLocation}    |    Dates: ${detail.travelWindow}    |    Travelers: ${detail.paxLabel}`
    ),
    MARGIN,
    40
  );

  // Pricing box inside hero (exact mirror of PackageDetailModal screenshot!)
  const priceBoxY = 44.5;
  const priceBoxH = 16.5;
  doc.setFillColor(12, 28, 48);
  doc.setDrawColor(...GOLD_BRIGHT);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN, priceBoxY, CONTENT_W, priceBoxH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(
    sanitizePdfText(detail.priceHeaderLabel || 'PACKAGE PRICE (EXCL. GST)'),
    MARGIN + 5,
    priceBoxY + 5.8
  );

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  doc.setTextColor(215, 224, 236);
  const taxNoteLines = doc.splitTextToSize(sanitizePdfText(detail.taxNote), CONTENT_W * 0.56);
  doc.text(taxNoteLines[0] || '', MARGIN + 5, priceBoxY + 11.4);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.setTextColor(...WHITE);
  doc.text(pdfPerPerson, PAGE_W - MARGIN - 20, priceBoxY + 7.2, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(215, 224, 236);
  doc.text('/ person', PAGE_W - MARGIN - 5, priceBoxY + 7.2, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.6);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(pdfGroupTotalText, PAGE_W - MARGIN - 5, priceBoxY + 12.6, { align: 'right' });

  let y = heroH + 9;

  // Quick 4-stat overview strip
  const statW = CONTENT_W / 4;
  const stats = [
    { label: 'DURATION', value: detail.durationLabel },
    { label: 'ACCOMMODATION', value: `${detail.hotelStars} · ${detail.mealPlan.replace(/\s*\(.*\)/, '')}` },
    { label: 'ROOM PLAN', value: detail.roomConfig.replace(/\s*\(.*\)/, '') },
    { label: '24/7 HELPLINE', value: detail.helplineUAE },
  ];
  doc.setFillColor(...SLATE_BG);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.roundedRect(MARGIN, y, CONTENT_W, 13.5, 1.8, 1.8, 'FD');
  stats.forEach((s, idx) => {
    const sx = MARGIN + idx * statW;
    if (idx > 0) {
      doc.setDrawColor(...BORDER);
      doc.line(sx, y + 2.5, sx, y + 11);
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.2);
    doc.setTextColor(...TEXT_MUTED);
    doc.text(s.label, sx + 3.5, y + 5.2);

    doc.setFont('helvetica', 'bold');
    const statVal = sanitizePdfText(s.value);
    doc.setFontSize(statVal.length > 22 ? 6.8 : 7.8);
    doc.setTextColor(...NAVY);
    doc.text(statVal, sx + 3.5, y + 10.2, { maxWidth: statW - 6 });
  });
  y += 19;

  // Warm Cream Hotel Card (mirrors modal screenshot)
  const hotelCardH = 23.5;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(...CREAM_BORDER);
  doc.setLineWidth(0.45);
  doc.roundedRect(MARGIN, y, CONTENT_W, hotelCardH, 2.2, 2.2, 'FD');

  doc.setFont('helvetica', 'bold');
  const hotelNameText = sanitizePdfText(detail.hotelName);
  doc.setFontSize(hotelNameText.length > 34 ? 9.1 : 10.3);
  doc.setTextColor(...NAVY);
  doc.text(hotelNameText, MARGIN + 4.5, y + 6.8);

  const badgeX = Math.min(
    MARGIN + 4.5 + doc.getTextWidth(hotelNameText) + 2.5,
    PAGE_W - MARGIN - 58
  );
  doc.setFillColor(...NAVY);
  doc.roundedRect(badgeX, y + 3.2, 14.5, 4.6, 1, 1, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.2);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(sanitizePdfText(detail.hotelStars.toUpperCase()), badgeX + 7.25, y + 6.4, {
    align: 'center',
  });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...TEXT_BODY);
  doc.text(
    sanitizePdfText(`${detail.stayNightsLabel}  ·  ${detail.mealPlan}`),
    MARGIN + 4.5,
    y + 11.4,
    { maxWidth: CONTENT_W * 0.61 }
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.8);
  doc.setTextColor(...NAVY);
  doc.text(sanitizePdfText(detail.roomConfig), PAGE_W - MARGIN - 4.5, y + 6.8, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(...TEXT_BODY);
  doc.text(sanitizePdfText(detail.checkInOut), PAGE_W - MARGIN - 4.5, y + 11.4, {
    align: 'right',
    maxWidth: CONTENT_W * 0.36,
  });

  doc.setDrawColor(...CREAM_BORDER);
  doc.setLineWidth(0.35);
  doc.line(MARGIN + 4.5, y + 14.5, PAGE_W - MARGIN - 4.5, y + 14.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.9);
  doc.setTextColor(...NAVY);
  const taxPrefix = sanitizePdfText(`${localTaxLabel}: `);
  doc.text(taxPrefix, MARGIN + 4.5, y + 19.3);
  const tdLabelW = doc.getTextWidth(taxPrefix);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...TEXT_BODY);
  const tdLines = doc.splitTextToSize(
    sanitizePdfText(detail.tourismDirhamNote),
    CONTENT_W - 9 - tdLabelW
  );
  doc.text(tdLines[0] || '', MARGIN + 4.5 + tdLabelW, y + 19.3);

  y += hotelCardH + 5.5;

  // Optional Luxury Flight Details Card (e.g. IndiGo DEL <-> BKK)
  if (detail.flights && detail.flights.length > 0) {
    const fCardH = 26;
    doc.setFillColor(...BLUE_BG);
    doc.setDrawColor(...BLUE_BORDER);
    doc.setLineWidth(0.45);
    doc.roundedRect(MARGIN, y, CONTENT_W, fCardH, 2.2, 2.2, 'FD');

    doc.setFillColor(...NAVY);
    doc.rect(MARGIN, y, CONTENT_W, 6.6, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...GOLD_BRIGHT);
    doc.text(
      sanitizePdfText(`FLIGHT DETAILS  ·  ${detail.flights[0].airline.toUpperCase()} AIRLINES`),
      MARGIN + 4.5,
      y + 4.5
    );
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6.6);
    doc.setTextColor(215, 224, 236);
    doc.text('Subject to airline schedule changes', PAGE_W - MARGIN - 4.5, y + 4.5, {
      align: 'right',
    });

    const fColW = (CONTENT_W - 9) / detail.flights.length;
    detail.flights.forEach((f, idx) => {
      const fx = MARGIN + 4.5 + idx * fColW;
      if (idx > 0) {
        doc.setDrawColor(...BLUE_BORDER);
        doc.setLineWidth(0.35);
        doc.line(fx - 2.5, y + 8.5, fx - 2.5, y + fCardH - 2.8);
      }
      const xOffset = idx > 0 ? fx + 1.5 : fx;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.9);
      doc.setTextColor(...GOLD_DARK);
      doc.text(sanitizePdfText(f.label.toUpperCase()), xOffset, y + 11.4);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(...NAVY);
      doc.text(
        sanitizePdfText(`${f.airline} ${f.flightNumber}  ·  ${f.dateLabel}`),
        xOffset,
        y + 16.4
      );

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(...TEXT_BODY);
      doc.text(sanitizePdfText(`${f.fromLabel}  ->  ${f.toLabel}`), xOffset, y + 21.4);
    });

    y += fCardH + 6.5;
  } else {
    y += 3;
  }

  // Day-Wise Itinerary Section
  y = drawSectionHeading(doc, y, 'Day-by-Day Plan', 'Day-Wise Itinerary');

  const renderDayCard = (day: PackageDetailInfo['days'][number]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.85);
    const summaryLines = doc.splitTextToSize(sanitizePdfText(day.summary), CONTENT_W - 10);
    const noteLines = day.note
      ? doc.splitTextToSize(sanitizePdfText(day.note), CONTENT_W - 10)
      : [];
    const stopsRows = day.stops && day.stops.length > 0 ? Math.ceil(day.stops.length / 4) : 0;

    const cardH =
      11.0 +
      summaryLines.length * 3.65 +
      (stopsRows > 0 ? stopsRows * 9.8 + 2.5 : 0) +
      (noteLines.length > 0 ? noteLines.length * 3.45 + 2.0 : 0) +
      3.5;

    y = ensureSpace(y, cardH + 2.8);

    // Card shell
    doc.setFillColor(...WHITE);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN, y, CONTENT_W, cardH, 1.8, 1.8, 'FD');

    // Left gold accent bar
    doc.setFillColor(...GOLD);
    doc.rect(MARGIN, y + 0.5, 1.6, cardH - 1, 'F');

    // Title + date
    doc.setFont('times', 'bold');
    doc.setFontSize(10.4);
    doc.setTextColor(...NAVY);
    doc.text(sanitizePdfText(`Day ${day.dayNumber} - ${day.dayTitle}`), MARGIN + 5, y + 6.1);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.9);
    doc.setTextColor(...GOLD_DARK);
    doc.text(sanitizePdfText(day.dateLabel.toUpperCase()), PAGE_W - MARGIN - 4.5, y + 5.9, {
      align: 'right',
    });

    // Subtle divider under title
    doc.setDrawColor(240, 243, 247);
    doc.setLineWidth(0.3);
    doc.line(MARGIN + 5, y + 8.3, PAGE_W - MARGIN - 4.5, y + 8.3);

    // Summary paragraph
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.85);
    doc.setTextColor(...TEXT_BODY);
    doc.text(summaryLines, MARGIN + 5, y + 12.6);

    let innerY = y + 12.6 + summaryLines.length * 3.65;

    // Stops mini-grid (Day 3 Dubai City Tour)
    if (day.stops && day.stops.length > 0) {
      innerY += 0.8;
      const gap = 2.0;
      const stopW = (CONTENT_W - 10 - gap * 3) / 4;
      day.stops.forEach((stop, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const sx = MARGIN + 5 + col * (stopW + gap);
        const sy = innerY + row * 9.8;
        doc.setFillColor(...SLATE_BG);
        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.25);
        doc.roundedRect(sx, sy, stopW, 8.2, 1.1, 1.1, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.8);
        doc.setTextColor(...NAVY);
        doc.text(sanitizePdfText(stop.name), sx + 2.2, sy + 3.5);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.0);
        doc.setTextColor(...TEXT_MUTED);
        doc.text(sanitizePdfText(stop.type), sx + 2.2, sy + 6.5);
      });
      innerY += stopsRows * 9.8 + 1.2;
    }

    if (noteLines.length > 0) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.0);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(noteLines, MARGIN + 5, innerY + 1.8);
    }

    y += cardH + 2.8;
  };

  detail.days.forEach((day, idx) => {
    if (idx === 3 && detail.days.length >= 6) {
      y = startNewPage();
      y = drawSectionHeading(
        doc,
        y,
        'Day-by-Day Plan (Continued)',
        `Days 4 to ${detail.days.length}`
      );
    }
    renderDayCard(day);
  });

  // =========================================================
  // TRANSPORTATION & ACTIVITIES SCHEDULE TABLE
  // =========================================================
  y = ensureSpace(y + 3, 52);
  y += 2;
  y = drawSectionHeading(doc, y, 'Complete Breakdown', 'Transportation & Activities Schedule');

  const colDayW = 28;
  const colSvcW = 112;
  const colModeW = CONTENT_W - colDayW - colSvcW;

  const drawScheduleHeader = () => {
    doc.setFillColor(...NAVY);
    doc.rect(MARGIN, y, CONTENT_W, 7.2, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.8);
    doc.setTextColor(...GOLD_BRIGHT);
    doc.text('DAY / DATE', MARGIN + 3.5, y + 4.8);
    doc.text('SERVICE & EXPERIENCE', MARGIN + colDayW + 3, y + 4.8);
    doc.text('MODE & ACCESS', MARGIN + colDayW + colSvcW + 3, y + 4.8);
    y += 7.2;
  };

  drawScheduleHeader();

  detail.days.forEach((day) => {
    day.services.forEach((svc, sIdx) => {
      const rowH = 9.7;
      if (y + rowH > FOOTER_SAFE_Y) {
        y = startNewPage();
        drawScheduleHeader();
      }

      doc.setFillColor(...(day.dayNumber % 2 === 0 ? SLATE_BG : WHITE));
      doc.rect(MARGIN, y, CONTENT_W, rowH, 'F');
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.25);
      doc.line(MARGIN, y + rowH, PAGE_W - MARGIN, y + rowH);

      if (sIdx === 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(...NAVY);
        doc.text(`Day ${day.dayNumber}`, MARGIN + 3.5, y + 4.0);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.4);
        doc.setTextColor(...TEXT_MUTED);
        doc.text(sanitizePdfText(day.dateLabel), MARGIN + 3.5, y + 7.4);
      }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(...NAVY);
      doc.text(sanitizePdfText(svc.service), MARGIN + colDayW + 3, y + 4.0);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(6.6);
      doc.setTextColor(...TEXT_MUTED);
      doc.text(sanitizePdfText(svc.detail), MARGIN + colDayW + 3, y + 7.4);

      const badgeStyle = getBadgeStyle(svc.mode);
      const badgeLabel = sanitizePdfText(svc.modeLabel.toUpperCase());
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(5.9);
      const bw = Math.min(colModeW - 5, doc.getTextWidth(badgeLabel) + 5.5);
      doc.setFillColor(...badgeStyle.bg);
      doc.setDrawColor(...badgeStyle.border);
      doc.setLineWidth(0.28);
      doc.roundedRect(MARGIN + colDayW + colSvcW + 3, y + 2.3, bw, 5.1, 1.0, 1.0, 'FD');
      doc.setTextColor(...badgeStyle.text);
      doc.text(badgeLabel, MARGIN + colDayW + colSvcW + 3 + bw / 2, y + 5.75, {
        align: 'center',
      });

      y += rowH;
    });
  });

  if (detail.returnNote) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    const rnLines = doc.splitTextToSize(
      sanitizePdfText(`Important Transfer Note: ${detail.returnNote}`),
      CONTENT_W - 8
    );
    const rnH = rnLines.length * 3.5 + 4.6;
    y = ensureSpace(y + 3.5, rnH);
    y += 3.5;
    doc.setFillColor(...CREAM);
    doc.setDrawColor(...CREAM_BORDER);
    doc.setLineWidth(0.35);
    doc.roundedRect(MARGIN, y, CONTENT_W, rnH, 1.6, 1.6, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.setTextColor(...TEXT_BODY);
    doc.text(rnLines, MARGIN + 4, y + 4.4);
    y += rnH;
  }

  // =========================================================
  // PAGE 3 — INCLUSIONS, EXCLUSIONS, PRICE SUMMARY & HELPLINE
  // =========================================================
  y = startNewPage();
  y = drawSectionHeading(doc, y, 'Package Scope', 'Inclusions & Exclusions');

  const colGap = 5;
  const colW = (CONTENT_W - colGap) / 2;

  const calcListHeight = (items: string[]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    return items.reduce((acc, item) => {
      const lines = doc.splitTextToSize(sanitizePdfText(item), colW - 12);
      return acc + lines.length * 3.9 + 2.2;
    }, 13.5);
  };

  const incH = calcListHeight(detail.inclusions);
  const excH = calcListHeight(detail.exclusions);
  const boxH = Math.max(incH, excH);

  // Left Card — Included
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN, y, colW, boxH, 1.8, 1.8, 'FD');
  doc.setFillColor(...GREEN);
  doc.rect(MARGIN, y, colW, 1.4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...GREEN_DARK);
  doc.text('INCLUDED IN PACKAGE', MARGIN + 4.5, y + 7.2);

  let incY = y + 12.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.7);
  doc.setTextColor(...TEXT_BODY);
  detail.inclusions.forEach((item) => {
    drawCheckIcon(doc, MARGIN + 4.5, incY - 1.1, GREEN);
    const wrapped = doc.splitTextToSize(sanitizePdfText(item), colW - 13);
    doc.text(wrapped, MARGIN + 9.2, incY);
    incY += wrapped.length * 3.9 + 2.2;
  });

  // Right Card — Excluded
  const rightX = MARGIN + colW + colGap;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.35);
  doc.roundedRect(rightX, y, colW, boxH, 1.8, 1.8, 'FD');
  doc.setFillColor(...GOLD);
  doc.rect(rightX, y, colW, 1.4, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.2);
  doc.setTextColor(...GOLD_DARK);
  doc.text('EXCLUDED / PAYABLE EXTRA', rightX + 4.5, y + 7.2);

  let excY = y + 12.2;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.7);
  doc.setTextColor(...TEXT_BODY);
  detail.exclusions.forEach((item) => {
    drawCrossIcon(doc, rightX + 4.5, excY - 1.1, GOLD);
    const wrapped = doc.splitTextToSize(sanitizePdfText(item), colW - 13);
    doc.text(wrapped, rightX + 9.2, excY);
    excY += wrapped.length * 3.9 + 2.2;
  });

  y += boxH + 10;

  // Quotation Financial Summary Card
  y = drawSectionHeading(doc, y, 'Commercial Breakdown', 'Quotation Summary');

  const summaryRows = [
    {
      label: 'Per Person Package Cost (Double Sharing)',
      value: pdfPerPerson,
    },
    {
      label: 'Number of Travelers',
      value: detail.paxLabel,
    },
    {
      label: 'Hotel & Meal Plan',
      value: `${detail.hotelName} (${detail.hotelStars}) - ${detail.mealPlan}`,
    },
    {
      label: localTaxLabel,
      value: pricing.isAed ? 'AED 10 / room / night (at hotel)' : 'As per local rules / excluded',
    },
  ];

  const finCardH = summaryRows.length * 9 + 22;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN, y, CONTENT_W, finCardH, 2.2, 2.2, 'FD');

  let fy = y + 6.5;
  summaryRows.forEach((row, idx) => {
    if (idx > 0) {
      doc.setDrawColor(240, 243, 247);
      doc.setLineWidth(0.3);
      doc.line(MARGIN + 5, fy - 4.2, PAGE_W - MARGIN - 5, fy - 4.2);
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_BODY);
    doc.text(sanitizePdfText(row.label), MARGIN + 5, fy);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(...TEXT_DARK);
    doc.text(sanitizePdfText(row.value), PAGE_W - MARGIN - 5, fy, { align: 'right' });
    fy += 9;
  });

  // Grand total dark Navy bottom strip
  const totalBarH = 15;
  const totalBarY = y + finCardH - totalBarH;
  doc.setFillColor(...NAVY);
  doc.roundedRect(MARGIN, totalBarY, CONTENT_W, totalBarH, 2.0, 2.0, 'F');
  doc.rect(MARGIN, totalBarY, CONTENT_W, 4, 'F'); // square off top edge cleanly

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text('TOTAL GROUP PACKAGE PRICE (EXCL. GST)', MARGIN + 5, totalBarY + 6.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.0);
  doc.setTextColor(210, 220, 232);
  doc.text(sanitizePdfText(footerNote), MARGIN + 5, totalBarY + 11.2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...WHITE);
  doc.text(pdfTotal, PAGE_W - MARGIN - 5, totalBarY + 9.8, { align: 'right' });

  y += finCardH + 10;

  // 24/7 On-Tour Emergency Helpline Card
  doc.setFillColor(...NAVY);
  doc.roundedRect(MARGIN, y, CONTENT_W, 20, 2.0, 2.0, 'F');
  doc.setFillColor(...GOLD);
  doc.rect(MARGIN, y, CONTENT_W, 1.4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.8);
  doc.setTextColor(...GOLD_BRIGHT);
  doc.text(sanitizePdfText(helplineLabel), MARGIN + 5, y + 7.2);

  doc.setFont('times', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(...WHITE);
  doc.text(sanitizePdfText(`Call / WhatsApp: ${detail.helplineUAE}`), MARGIN + 5, y + 14.2);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(215, 224, 236);
  doc.text(
    sanitizePdfText(`Delhi Support Desk: ${BRAND.phoneDisplay}`),
    PAGE_W - MARGIN - 5,
    y + 10.6,
    { align: 'right' }
  );
  doc.text(sanitizePdfText(BRAND.email), PAGE_W - MARGIN - 5, y + 14.6, { align: 'right' });

  // =========================================================
  // PAGE 4 — TERMS, GUEST GUIDELINES & ADVISOR CARD
  // =========================================================
  y = startNewPage();
  y = drawSectionHeading(doc, y, 'Booking Policy', 'Terms & Conditions');

  const renderGridCards = (
    items: Array<{ title: string; body?: string; bullets?: string[] }>,
    cardBg: [number, number, number],
    accentTop: boolean
  ) => {
    for (let i = 0; i < items.length; i += 2) {
      const pair = [items[i], items[i + 1]].filter(Boolean) as Array<{
        title: string;
        body?: string;
        bullets?: string[];
      }>;

      const calcH = (item: { title: string; body?: string; bullets?: string[] }) => {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.85);
        if (item.body) {
          const lines = doc.splitTextToSize(sanitizePdfText(item.body), colW - 7.5);
          return 8.5 + lines.length * 3.1 + 2.5;
        }
        const bullets = item.bullets ?? [];
        const bLines = bullets.reduce(
          (sum, b) => sum + doc.splitTextToSize(sanitizePdfText(`• ${b}`), colW - 7.5).length,
          0
        );
        return 8.5 + bLines * 3.1 + bullets.length * 0.7 + 2.5;
      };

      const rowH = Math.max(...pair.map(calcH));
      y = ensureSpace(y, rowH + 2.6);

      pair.forEach((item, colIdx) => {
        const cx = MARGIN + colIdx * (colW + colGap);
        doc.setFillColor(...cardBg);
        doc.setDrawColor(...BORDER);
        doc.setLineWidth(0.32);
        doc.roundedRect(cx, y, colW, rowH, 1.6, 1.6, 'FD');

        if (accentTop) {
          doc.setFillColor(...GOLD);
          doc.rect(cx, y, colW, 1.0, 'F');
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.45);
        doc.setTextColor(...NAVY);
        doc.text(sanitizePdfText(item.title), cx + 3.6, y + 5.6);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.85);
        doc.setTextColor(...TEXT_BODY);

        if (item.body) {
          const lines = doc.splitTextToSize(sanitizePdfText(item.body), colW - 7.5);
          doc.text(lines, cx + 3.6, y + 9.6);
        } else if (item.bullets) {
          let by = y + 9.6;
          item.bullets.forEach((b) => {
            const lines = doc.splitTextToSize(sanitizePdfText(`• ${b}`), colW - 7.5);
            doc.text(lines, cx + 3.6, by);
            by += lines.length * 3.1 + 0.7;
          });
        }
      });

      y += rowH + 2.4;
    }
  };

  renderGridCards(detail.terms, SLATE_BG, false);

  y += 3.5;
  y = ensureSpace(y, 35);
  y = drawSectionHeading(doc, y, 'Before You Fly', 'Important Guest Guidelines');
  renderGridCards(detail.guestGuides, WHITE, true);

  // Advisor & Contact Closing Card
  y = ensureSpace(y + 3, 25);
  y += 3;
  doc.setFillColor(...CREAM);
  doc.setDrawColor(...CREAM_BORDER);
  doc.setLineWidth(0.45);
  doc.roundedRect(MARGIN, y, CONTENT_W, 22, 2.2, 2.2, 'FD');

  doc.setFillColor(...NAVY);
  doc.rect(MARGIN, y, 2.2, 22, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.6);
  doc.setTextColor(...GOLD_DARK);
  doc.text('PREPARED BY YOUR DEDICATED TRAVEL DESK', MARGIN + 6, y + 5.8);

  doc.setFont('times', 'bold');
  doc.setFontSize(12.2);
  doc.setTextColor(...NAVY);
  doc.text(sanitizePdfText(`${BRAND.founder}  -  ${BRAND.name}`), MARGIN + 6, y + 11.6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.4);
  doc.setTextColor(...TEXT_BODY);
  doc.text(sanitizePdfText(BRAND.address), MARGIN + 6, y + 16.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.0);
  doc.setTextColor(...NAVY);
  doc.text(sanitizePdfText(`Call / WhatsApp: ${BRAND.phoneDisplay}`), PAGE_W - MARGIN - 5, y + 11.4, {
    align: 'right',
  });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.3);
  doc.setTextColor(...GOLD_DARK);
  doc.text(sanitizePdfText(BRAND.email), PAGE_W - MARGIN - 5, y + 16.4, { align: 'right' });

  // Running footers across every page
  addPageFooters(doc, detail.refCode);

  const filename = buildPackagePdfFilename(pkg, detail);
  doc.save(filename);
  return filename;
}
