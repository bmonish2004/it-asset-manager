import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const formatDate = (dateStr) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
};

// Template 1: All Hardware — ASSET HANDOVER FORM
export function downloadHardwareHandoverPDF(assignment) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const companyName = (assignment.asset?.company?.name || 'SEAPORT SHIPPING PVT LTD').toUpperCase();
  const empName = assignment.assignedTo?.name || '____________________';
  const empCode = assignment.assignedTo?.employeeId || '—';
  const dept = assignment.assignedTo?.department || '—';
  const branch = assignment.assignedTo?.branch || assignment.asset?.branch || 'Chennai';
  const handoverDate = formatDate(assignment.checkOutDate);
  const handoverBy = assignment.assignedBy?.name ? `${assignment.assignedBy.name} (IT)` : 'Akram (IT)';

  // Title Header
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text(companyName, 105, 18, { align: 'center' });
  doc.setFontSize(12);
  doc.text('ASSET HANDOVER FORM', 105, 25, { align: 'center' });

  // Employee & Handover Info Table
  autoTable(doc, {
    startY: 30,
    theme: 'grid',
    styles: { font: 'times', fontSize: 10, textColor: 20, lineColor: 80, lineWidth: 0.25 },
    body: [
      [
        { content: 'Name of Employee:', styles: { fontStyle: 'bold', cellWidth: 38 } },
        { content: empName, styles: { cellWidth: 58 } },
        { content: 'Handover Date:', styles: { fontStyle: 'bold', cellWidth: 34 } },
        { content: handoverDate },
      ],
      [
        { content: 'Emp Code No:', styles: { fontStyle: 'bold' } },
        empCode,
        { content: 'Handover By:', styles: { fontStyle: 'bold' } },
        handoverBy,
      ],
      [
        { content: 'Department:', styles: { fontStyle: 'bold' } },
        dept,
        { content: 'Branch:', styles: { fontStyle: 'bold' } },
        branch,
      ],
    ],
  });

  // Acknowledgement & Declaration
  let y = doc.lastAutoTable.finalY + 8;
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.text('ACKNOWLEDGEMENT AND DECLARATION BY EMPLOYEE:', 14, y);

  y += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const ackText =
    `I hereby acknowledge that I have received the below-mentioned assets. I understand that this asset belongs to ${assignment.asset?.company?.name || 'Seaport Shipping Pvt Ltd'} and is under my possession for carrying out my office work. I hereby assure you that I will take care of the assets of the company to the best possible extent. I agree to maintain the assets in good condition and promise to report any loss or damage immediately to IT Department. I will not make any modifications without authorization from IT Department.`;
  const splitAck = doc.splitTextToSize(ackText, 182);
  doc.text(splitAck, 14, y);
  y += splitAck.length * 5 + 4;

  // Asset Details Table
  const a = assignment.asset || {};
  const modelSerial = [
    a.model ? `M/N: ${a.model}` : '',
    a.serialNumber ? `S/N: ${a.serialNumber}` : '',
    a.productNumber ? `P/N: ${a.productNumber}` : '',
  ]
    .filter(Boolean)
    .join(' / ');

  autoTable(doc, {
    startY: y,
    theme: 'grid',
    styles: { font: 'times', fontSize: 9.5, textColor: 20, lineColor: 80, lineWidth: 0.25 },
    headStyles: { fillColor: [240, 240, 240], textColor: 20, fontStyle: 'bold', halign: 'center' },
    head: [['S.No.', 'Assets', 'Brand', 'Model No / Serial No', 'Specifications', 'Remarks']],
    body: [
      ['1.', `${a.category || ''} - ${a.name || ''}`, a.brand || '—', modelSerial || '—', a.specs || '—', assignment.notes || ''],
      ['2.', '', '', '', '', ''],
      ['3.', '', '', '', '', ''],
    ],
  });

  // Return of Property
  y = doc.lastAutoTable.finalY + 8;
  doc.setFont('times', 'bold');
  doc.setFontSize(10.5);
  doc.text('RETURN OF PROPERTY:', 14, y);

  y += 6;
  doc.setFont('times', 'normal');
  doc.setFontSize(10);
  const returnText =
    'At the time of the exit from organization, I will return all company property (specified above or on attached sheet), upon my last day of work (or as specified by my supervisor). If any property is not returned, I hereby authorize a reasonable value for such items to be deducted from my full and final settlement.';
  const splitRet = doc.splitTextToSize(returnText, 182);
  doc.text(splitRet, 14, y);

  // Signatures Section
  const sigY = Math.max(y + splitRet.length * 5 + 32, 245);
  doc.setFont('times', 'bold');
  doc.setFontSize(10);
  doc.text('Authorized Signatory', 38, sigY, { align: 'center' });
  doc.text('(Mr. Akram)', 38, sigY + 5, { align: 'center' });

  doc.text('Authorized Signatory', 105, sigY, { align: 'center' });
  doc.text('(Mr. Thameezudeen)', 105, sigY + 5, { align: 'center' });

  doc.text('Employee Signature', 170, sigY, { align: 'center' });
  doc.text(`(${empName})`, 170, sigY + 5, { align: 'center' });

  doc.save(`Asset_Handover_${a.assetTag || 'Form'}_${empName.replace(/\s+/g, '_')}.pdf`);
}

// Template 2: SIM Card Only — SUBMISSION FORM
export function downloadSimSubmissionPDF(assignment) {
  const doc = new jsPDF('p', 'mm', 'a4');
  const companyName = (assignment.asset?.company?.name || 'SEAPORT SHIPPING PVT LTD').toUpperCase();
  const empName = assignment.assignedTo?.name || '____________________';
  const empCode = assignment.assignedTo?.employeeId || '—';
  const dept = assignment.assignedTo?.department || '—';
  const branch = assignment.assignedTo?.branch || assignment.asset?.branch || 'Chennai';
  const handoverDate = formatDate(assignment.checkOutDate).replace(/-/g, '/');
  const handoverBy = assignment.assignedBy?.name ? `${assignment.assignedBy.name} (IT)` : 'Akram (IT)';
  const mobileNo = assignment.mobileNumber || assignment.asset?.serialNumber || '____________________';

  // Title Header
  doc.setFont('times', 'bold');
  doc.setFontSize(15);
  doc.text(companyName, 105, 18, { align: 'center' });
  doc.setFontSize(12);
  doc.text('SUBMISSION', 105, 25, { align: 'center' });

  // Employee Info Table
  autoTable(doc, {
    startY: 30,
    theme: 'grid',
    styles: { font: 'times', fontSize: 10, textColor: 20, lineColor: 80, lineWidth: 0.25 },
    body: [
      [
        { content: `Name of Employee: ${empName}`, styles: { cellWidth: 100 } },
        { content: `Handover Date: ${handoverDate}` },
      ],
      [
        { content: `Emp Code No: ${empCode}` },
        { content: `Handover By: ${handoverBy}` },
      ],
      [
        { content: `Department: ${dept}` },
        { content: `Branch: ${branch}` },
      ],
    ],
  });

  // Terms and Conditions
  let y = doc.lastAutoTable.finalY + 12;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text('Terms and Conditions:', 14, y);
  doc.line(14, y + 1, 52, y + 1);

  y += 9;
  doc.setFont('times', 'normal');
  doc.setFontSize(10.5);
  const terms = [
    '1. SIM Card is issued to the employee of the company and is not transferable to third party in any manner.',
    '2. Company will pay bill amount of Rs.349/- + Tax per month towards mobile usage. Bill amount above Rs.349/- + Tax will be borne by the employee and same would be deducted from the salary.',
    '3. It should be used in an efficient, lawful, safe and ethical manner.',
    '4. The employee is solely responsible if the SIM Card is misused for any unlawful activities. The Company or its authorized signatories will not be responsible for such kind of activities.',
    '5. In case if the SIM is lost, it should be reported immediately to the admin department, and a duplicate SIM will be provided with payment as fixed by the service provider time to time.',
    '6. The SIM Card is the property of the organization and hold every right to withdraw the same.',
    '7. At the time of the exit from the organization, SIM card should be returned to the admin department as a part of clearance process.',
  ];

  terms.forEach((t) => {
    const lines = doc.splitTextToSize(t, 176);
    doc.text(lines, 18, y);
    y += lines.length * 5.5 + 3;
  });

  // Mobile Number
  y += 6;
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text(`Mobile Number: ${mobileNo}`, 14, y);

  // Signature Box Table
  autoTable(doc, {
    startY: y + 8,
    theme: 'grid',
    styles: { font: 'times', fontSize: 10, textColor: 20, lineColor: 80, lineWidth: 0.25, halign: 'center' },
    body: [
      [
        { content: '', styles: { minCellHeight: 20 } },
        { content: '', styles: { minCellHeight: 20 } },
        { content: '', styles: { minCellHeight: 20 } },
      ],
      [
        { content: 'Authorized Signature\n(Mr. Akram)', styles: { fontStyle: 'bold' } },
        { content: 'Authorized Signature\n(Mr. Thameezudeen)', styles: { fontStyle: 'bold' } },
        { content: `Employee Signature\n(${empName})`, styles: { fontStyle: 'bold' } },
      ],
    ],
  });

  doc.save(`SIM_Submission_${empName.replace(/\s+/g, '_')}.pdf`);
}