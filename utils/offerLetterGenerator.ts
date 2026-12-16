import { jsPDF } from 'jspdf';

export interface OfferLetterRecipient {
  name: string;
  domain: string;
  internId: string;
  joinedOn?: string;
}

export function formatOfferLetterDate(joinedOn?: string): string {
  const raw = joinedOn?.trim();
  if (raw) {
    if (/^\d{4}-\d{2}-\d{2}/.test(raw)) {
      return raw.slice(0, 10);
    }
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      const year = parsed.getFullYear();
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  return new Date().toISOString().slice(0, 10);
}

async function imageToDataUrl(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function imageToWhiteBackgroundPng(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const image = new Image();
  const imageUrl = URL.createObjectURL(await response.blob());
  try {
    image.src = imageUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not prepare the offer letter logo image.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

function drawRichParagraph(
  doc: jsPDF,
  segments: { text: string; bold?: boolean }[],
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = segments.flatMap((segment) =>
    segment.text.split(/(\s+)/).filter(Boolean).map((text) => ({ text, bold: segment.bold }))
  );
  let line: { text: string; bold?: boolean }[] = [];
  let lineWidth = 0;

  const drawLine = () => {
    let cursor = x;
    line.forEach((word) => {
      doc.setFont('helvetica', word.bold ? 'bold' : 'normal');
      doc.text(word.text, cursor, y);
      cursor += doc.getTextWidth(word.text);
    });
    y += lineHeight;
    line = [];
    lineWidth = 0;
  };

  words.forEach((word) => {
    doc.setFont('helvetica', word.bold ? 'bold' : 'normal');
    const wordWidth = doc.getTextWidth(word.text);
    if (line.length > 0 && lineWidth + wordWidth > maxWidth) drawLine();
    line.push(word);
    lineWidth += wordWidth;
  });
  if (line.length > 0) drawLine();
  return y;
}

export async function createOfferLetterPdf(user: OfferLetterRecipient) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const navy = '#092957';
  const blue = '#1769D1';
  const ink = '#14284A';
  const muted = '#6A7890';
  const footerHeight = 88;
  const offerDate = formatOfferLetterDate(user.joinedOn);
  const safeInternId = user.internId.replace(/[^A-Z0-9]/gi, '').slice(-6);
  const letterId = `IJAS/INT/${offerDate.replace(/-/g, '')}/${safeInternId}`;
  const [topMarginImage, bottomMarginImage, signatureImage, stampImage, msmeImage] = await Promise.all([
    imageToDataUrl('/assets/topmargin.png'),
    imageToDataUrl('/assets/bottom-margin.png'),
    imageToDataUrl('/assets/signature-founder.png'),
    imageToDataUrl('/assets/stamp.png'),
    imageToWhiteBackgroundPng('/assets/ownmsme.webp'),
  ]);

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');
  doc.addImage(topMarginImage, 'PNG', 0, 0, pageWidth, 127, undefined, 'FAST');
  doc.addImage(bottomMarginImage, 'PNG', 0, pageHeight - footerHeight, pageWidth, footerHeight, undefined, 'FAST');

  doc.setTextColor(muted);
  doc.setFontSize(7);
  doc.text('EMPOWERING', 36, 160);
  doc.text('THE NEXT', 36, 175);
  doc.text('GENERATION', 36, 190);
  doc.setTextColor(ink);
  doc.setFont('helvetica', 'bold');
  doc.text(`Date: ${offerDate}`, pageWidth - 164, 160);
  doc.text(`Offer ID: ${letterId}`, pageWidth - 164, 177);

  doc.setFontSize(17);
  doc.setTextColor(navy);
  doc.text('INTERNSHIP OFFER LETTER', pageWidth / 2, 225, { align: 'center' });
  doc.setDrawColor(blue);
  doc.setLineWidth(1.5);
  doc.line(pageWidth / 2 - 96, 234, pageWidth / 2 + 96, 234);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(ink);
  let y = 275;
  const left = 36;
  const maxWidth = pageWidth - 72;
  const paragraphs: { text: string; bold?: boolean }[][] = [
    [{ text: `Dear ${user.name},`, bold: true }],
    [
      { text: 'We are pleased to offer you the position of ' },
      { text: `${user.domain} Intern`, bold: true },
      { text: ' at ' },
      { text: 'InternJourneys AI Solutions', bold: true },
      { text: '. We are excited to welcome you to our virtual internship program and look forward to supporting your learning and professional development.' },
    ],
    [
      { text: 'This internship is designed to provide practical, hands-on learning experience, real-world projects, and industry-relevant skills to help you build a strong foundation in the field of ' },
      { text: user.domain, bold: true },
      { text: '. Through this program, you will gain access to structured learning materials, guided tasks, and projects to enhance your technical and problem-solving abilities.' },
    ],
    [{ text: 'You are required to log in to the InternJourneys platform, complete all assigned tasks, submit your work, and track your progress through the internship dashboard. We encourage you to actively participate, maintain professionalism, and make the most of this learning opportunity.' }],
    [{ text: 'Upon successful completion of all internship requirements, you will be awarded an Internship Completion Certificate in recognition of your dedication and achievements.' }],
    [{ text: 'We are confident that this internship will be a valuable step in your career journey and we look forward to seeing your growth and success with ' }, { text: 'InternJourneys AI Solutions', bold: true }, { text: '.' }],
    [{ text: 'Welcome to the InternJourneys community!' }],
  ];
  paragraphs.forEach((paragraph, index) => {
    y = drawRichParagraph(doc, paragraph, left, y, maxWidth, 15);
    y += index === 0 ? 18 : 12;
  });

  doc.setTextColor(ink);
  doc.setFontSize(10);
  doc.text('Best Regards,', left, 630);
  doc.addImage(signatureImage, 'PNG', left, 638, 112, 40, undefined, 'FAST');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Founder & Program Coordinator', left, 688);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(muted);
  doc.text('InternJourneys AI Solutions', left, 701);
  doc.addImage(stampImage, 'PNG', pageWidth - 222, 620, 82, 82, undefined, 'FAST');
  doc.addImage(msmeImage, 'PNG', pageWidth - 122, 626, 82, 76, undefined, 'FAST');
  return doc;
}

export function offerLetterFileName(internId: string) {
  const safeInternId = internId.replace(/[^a-zA-Z0-9_-]+/g, '_') || 'Student';
  return `InternJourneys_Offer_Letter_${safeInternId}.pdf`;
}
