import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatIndianDate, formatINR, getTodayISTKey, IST_TIMEZONE } from './format';

async function loadUnicodeFont(doc) {
  try {
    const res = await fetch('/fonts/NotoSans-Regular.ttf');
    if (!res.ok) return false;
    const buffer = await res.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    const base64 = btoa(binary);
    doc.addFileToVFS('NotoSans-Regular.ttf', base64);
    doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'normal');
    doc.addFont('NotoSans-Regular.ttf', 'NotoSans', 'bold');
    doc.setFont('NotoSans', 'normal');
    return true;
  } catch {
    return false;
  }
}

function getCurrentISTTimeLabel() {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date())
    .toUpperCase();
}

export async function generateSavingsStatementPDF({ transactions = [], boxes = [] }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const hasUnicodeFont = await loadUnicodeFont(doc);
  const fontFamily = hasUnicodeFont ? 'NotoSans' : 'helvetica';

  const fmtMoney = (amt) => {
    const formatted = formatINR(amt);
    return hasUnicodeFont ? formatted : formatted.replace(/₹/g, 'Rs. ');
  };

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;

  // Sort transactions newest first
  const sorted = [...transactions].sort((a, b) => {
    if (a.dateKey !== b.dateKey) return b.dateKey.localeCompare(a.dateKey);
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });

  // Calculate real totals from MongoDB transactions
  let savingsBoxTotal = 0;
  let savingsBoxCount = 0;
  let indianBankTotal = 0;
  let indianBankCount = 0;

  for (const tx of sorted) {
    const acctType = tx.savingsBox?.accountType;
    const acctName = (tx.savingsBox?.name || '').toLowerCase();
    if (acctType === 'indian_bank' || acctName === 'indian bank') {
      indianBankTotal += tx.amount || 0;
      indianBankCount += 1;
    } else {
      savingsBoxTotal += tx.amount || 0;
      savingsBoxCount += 1;
    }
  }

  if (sorted.length === 0 && boxes.length > 0) {
    const sb = boxes.find((b) => b.accountType === 'savings_box');
    const ib = boxes.find((b) => b.accountType === 'indian_bank');
    savingsBoxTotal = sb?.currentBalance || 0;
    indianBankTotal = ib?.currentBalance || 0;
  }

  const grandTotal = savingsBoxTotal + indianBankTotal;
  const generatedDate = formatIndianDate(getTodayISTKey());
  const generatedTime = `${getCurrentISTTimeLabel()} (IST)`;

  // 1. Premium Navy Header Banner
  doc.setFillColor(12, 18, 36); // #0C1224
  doc.rect(0, 0, pageWidth, 40, 'F');
  // Subtle teal & royal blue accent strip
  doc.setFillColor(53, 184, 160);
  doc.rect(0, 40, pageWidth * 0.5, 1.4, 'F');
  doc.setFillColor(82, 120, 245);
  doc.rect(pageWidth * 0.5, 40, pageWidth * 0.5, 1.4, 'F');

  // Brand Mark (left)
  doc.setFillColor(82, 120, 245);
  doc.roundedRect(marginX, 11, 11, 11, 2.5, 2.5, 'F');
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text('S', marginX + 5.5, 18.5, { align: 'center' });

  doc.setFontSize(16);
  doc.setTextColor(245, 247, 251);
  doc.text('SAVE', marginX + 14, 16.5);
  const saveW = doc.getTextWidth('SAVE');
  doc.setTextColor(96, 165, 250);
  doc.text('BOX', marginX + 14 + saveW, 16.5);

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Save Smart • Live Better', marginX + 14, 21.5);

  // Center Statement Title
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(245, 247, 251);
  doc.text('Personal Savings', pageWidth / 2 - 4, 15.5, { align: 'center' });
  doc.setTextColor(56, 189, 248);
  doc.text('Statement', pageWidth / 2 - 4, 22, { align: 'center' });
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(166, 176, 192);
  doc.text('Currency: Indian Rupees (INR ₹)', pageWidth / 2 - 4, 28, { align: 'center' });

  // Right Generated Date Box
  const dateBoxW = 46;
  const dateBoxX = pageWidth - marginX - dateBoxW;
  doc.setFillColor(23, 31, 48);
  doc.setDrawColor(51, 65, 85);
  doc.roundedRect(dateBoxX, 9.5, dateBoxW, 21, 2.5, 2.5, 'FD');

  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Generated On', dateBoxX + 4, 14.5);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(245, 247, 251);
  doc.text(generatedDate, dateBoxX + 4, 20.5);
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7);
  doc.setTextColor(100, 201, 232);
  doc.text(generatedTime, dateBoxX + 4, 26);

  // 2. Account Summary Section (3 Rich Colored Cards)
  let cursorY = 50;
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(16, 21, 34);
  doc.text('Account Summary', marginX, cursorY);
  cursorY += 4.5;

  const gap = 4;
  const cardW = (contentWidth - gap * 2) / 3;
  const cardH = 25;

  const summaryCards = [
    {
      title: 'Savings Box',
      sub: `Total Deposits (${savingsBoxCount})`,
      amount: fmtMoney(savingsBoxTotal),
      bg: [18, 56, 132], // Rich Royal Navy-Blue
      badgeBg: [37, 99, 235],
      iconChar: 'SB',
    },
    {
      title: 'Indian Bank',
      sub: `Total Deposits (${indianBankCount})`,
      amount: fmtMoney(indianBankTotal),
      bg: [13, 88, 92], // Rich Deep Teal
      badgeBg: [20, 148, 138],
      iconChar: 'IB',
    },
    {
      title: 'Grand Total Savings',
      sub: `Combined Balance (${sorted.length})`,
      amount: fmtMoney(grandTotal),
      bg: [42, 34, 118], // Rich Deep Indigo-Violet
      badgeBg: [110, 86, 207],
      iconChar: '₹',
    },
  ];

  summaryCards.forEach((card, i) => {
    const x = marginX + i * (cardW + gap);
    doc.setFillColor(...card.bg);
    doc.roundedRect(x, cursorY, cardW, cardH, 3, 3, 'F');

    // Circular icon badge
    doc.setFillColor(...card.badgeBg);
    doc.circle(x + 9, cursorY + 12.5, 5.2, 'F');
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text(card.iconChar, x + 9, cursorY + 14.5, { align: 'center' });

    // Card text
    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(245, 247, 251);
    doc.text(card.title, x + 17, cursorY + 8.5);

    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(7);
    doc.setTextColor(203, 213, 225);
    doc.text(card.sub, x + 17, cursorY + 13);

    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 255, 255);
    doc.text(card.amount, x + 17, cursorY + 20.5);
  });

  cursorY += cardH + 10;

  // 3. Transaction History Table
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(11);
  doc.setTextColor(16, 21, 34);
  doc.text('Transaction History', marginX, cursorY);
  cursorY += 4;

  if (sorted.length === 0) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(marginX, cursorY, contentWidth, 18, 2.5, 2.5, 'FD');
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'No savings transactions have been recorded yet.',
      pageWidth / 2,
      cursorY + 10.5,
      { align: 'center' }
    );
    cursorY += 24;
  } else {
    const rows = sorted.map((tx, idx) => [
      String(idx + 1),
      formatIndianDate(tx.dateKey),
      tx.savingsBox?.name || 'Savings Box',
      tx.description?.trim() ? tx.description.trim() : '—',
      `+ ${fmtMoney(tx.amount)}`,
    ]);

    autoTable(doc, {
      startY: cursorY,
      margin: { left: marginX, right: marginX, bottom: 22 },
      head: [['S.No', 'Date', 'Account Type', 'Description', 'Amount']],
      body: rows,
      showHead: 'everyPage',
      theme: 'plain',
      styles: {
        font: fontFamily,
        fontSize: 8.5,
        cellPadding: { top: 3.6, right: 3.5, bottom: 3.6, left: 3.5 },
        textColor: [30, 41, 59],
        lineColor: [235, 240, 247],
        lineWidth: 0.2,
      },
      headStyles: {
        fillColor: [16, 24, 43], // Dark Navy
        textColor: [245, 247, 251],
        fontStyle: 'bold',
        fontSize: 8.5,
      },
      alternateRowStyles: {
        fillColor: [247, 250, 253],
      },
      columnStyles: {
        0: { cellWidth: 14, halign: 'center', fontStyle: 'bold', textColor: [71, 85, 105] },
        1: { cellWidth: 28 },
        2: { cellWidth: 34, halign: 'center' },
        3: { cellWidth: 'auto' },
        4: { cellWidth: 34, halign: 'right', fontStyle: 'bold', textColor: [16, 135, 95] },
      },
      didParseCell: (data) => {
        if (data.section === 'head') {
          if (data.column.index === 4) data.cell.styles.halign = 'right';
          if (data.column.index === 0 || data.column.index === 2) {
            data.cell.styles.halign = 'center';
          }
        }
        // Clear raw text in Account Type column so we draw a crisp pill badge in didDrawCell
        if (data.section === 'body' && data.column.index === 2) {
          data.cell.rawAccountName = String(data.cell.raw || 'Savings Box');
          data.cell.text = [''];
        }
      },
      didDrawCell: (data) => {
        if (data.section === 'body' && data.column.index === 2) {
          const label = data.cell.rawAccountName || 'Savings Box';
          const isBank = label.toLowerCase() === 'indian bank';
          const pillW = 26;
          const pillH = 5.4;
          const pillX = data.cell.x + (data.cell.width - pillW) / 2;
          const pillY = data.cell.y + (data.cell.height - pillH) / 2;

          if (isBank) {
            doc.setFillColor(219, 250, 240);
            doc.setTextColor(13, 118, 100);
          } else {
            doc.setFillColor(224, 236, 255);
            doc.setTextColor(29, 78, 216);
          }
          doc.roundedRect(pillX, pillY, pillW, pillH, 2.5, 2.5, 'F');
          doc.setFont(fontFamily, 'bold');
          doc.setFontSize(7.2);
          doc.text(label, data.cell.x + data.cell.width / 2, pillY + 3.8, { align: 'center' });
        }
      },
    });

    cursorY = doc.lastAutoTable.finalY + 8;
  }

  // 4. Dark Navy Total Summary Banner
  if (cursorY + 38 > pageHeight - 20) {
    doc.addPage();
    cursorY = 20;
  }

  doc.setFillColor(12, 22, 46); // #0C162E
  doc.roundedRect(marginX, cursorY, contentWidth, 26, 3, 3, 'F');
  doc.setDrawColor(53, 184, 160);
  doc.setLineWidth(0.4);
  doc.roundedRect(marginX, cursorY, contentWidth, 26, 3, 3, 'S');

  // Left: Grand Total
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(166, 176, 192);
  doc.text('Grand Total Savings', marginX + 6, cursorY + 7.5);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text(fmtMoney(grandTotal), marginX + 6, cursorY + 16);
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Total Savings from all accounts', marginX + 6, cursorY + 21.5);

  // Vertical divider
  doc.setDrawColor(51, 65, 85);
  doc.line(marginX + 68, cursorY + 5, marginX + 68, cursorY + 21);

  // Middle: Savings Box Total
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(166, 176, 192);
  doc.text('Total Savings Box Deposits', marginX + 75, cursorY + 9);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(96, 165, 250);
  doc.text(fmtMoney(savingsBoxTotal), marginX + 75, cursorY + 17.5);

  // Vertical divider
  doc.line(marginX + 125, cursorY + 5, marginX + 125, cursorY + 21);

  // Right: Indian Bank Total
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(166, 176, 192);
  doc.text('Total Indian Bank Deposits', marginX + 132, cursorY + 9);
  doc.setFont(fontFamily, 'bold');
  doc.setFontSize(12);
  doc.setTextColor(53, 184, 160);
  doc.text(fmtMoney(indianBankTotal), marginX + 132, cursorY + 17.5);

  // Tagline below summary banner
  cursorY += 32;
  doc.setFont(fontFamily, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('Keep Saving... Build a Better Tomorrow', pageWidth / 2, cursorY, { align: 'center' });

  // 5. Navy Footer & Page Numbers on Every Page
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFillColor(12, 18, 36);
    doc.rect(0, pageHeight - 14, pageWidth, 14, 'F');

    doc.setFont(fontFamily, 'bold');
    doc.setFontSize(8);
    doc.setTextColor(245, 247, 251);
    doc.text('SAVEBOX', marginX, pageHeight - 7.5);
    doc.setFont(fontFamily, 'normal');
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text('Smart Savings. Bright Future.', marginX + 17, pageHeight - 7.5);

    doc.text(
      `Thank you for using SAVEBOX!   •   Page ${p} of ${totalPages}`,
      pageWidth - marginX,
      pageHeight - 7.5,
      { align: 'right' }
    );
  }

  doc.save(`SAVEBOX-Statement-${getTodayISTKey()}.pdf`);
}
