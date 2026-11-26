import type { ToolResult } from '../types.js';

export function generateBusinessDocument(
  docType: string,
  fields: { company?: string; client?: string; amount?: string; currency?: string; date?: string; notes?: string }
): ToolResult {
  const company = fields.company?.trim() || 'AnantGrow Studio';
  const client = fields.client?.trim() || 'Client Name';
  const currency = fields.currency?.trim() || 'INR';
  const amount = fields.amount?.trim() || '25,000.00';
  const date = fields.date?.trim() || new Date().toISOString().slice(0, 10);
  const notes = fields.notes?.trim() || 'Thank you for your business.';

  const templates: Record<string, string> = {
    invoice: `TAX INVOICE\nIssuer: ${company}\nBilled To: ${client}\nDate: ${date}\nTotal Due: ${currency} ${amount}\nNotes: ${notes}`,
    nda: `MUTUAL NON-DISCLOSURE AGREEMENT\nBetween: ${company} ("Disclosing Party") and ${client} ("Receiving Party")\nEffective Date: ${date}\n1. Confidential Information shall be protected with reasonable care.\n2. Term: 2 years from effective date.\nNotes: ${notes}`,
    privacy: `PRIVACY POLICY — ${company}\nLast Updated: ${date}\nWe collect only minimal information needed to deliver our services. We do not sell personal data.\nContact: ${company}`,
    terms: `TERMS OF SERVICE — ${company}\nEffective Date: ${date}\nBy accessing ${company} services, you agree to lawful use and respect for intellectual property.`,
    certificate: `CERTIFICATE OF ACHIEVEMENT\nPresented To: ${client}\nIssued By: ${company}\nDate: ${date}\nCitation: ${notes}`,
    signature: `<table cellpadding="0" cellspacing="0" style="font-family:Inter,Arial,sans-serif;color:#101116;"><tr><td><strong style="font-size:15px;">${client}</strong><br/><span style="color:#9A7424;font-size:12px;">${company}</span><br/><span style="font-size:12px;color:#555;">${notes}</span></td></tr></table>`,
  };

  const key = docType in templates ? docType : 'invoice';
  return {
    ok: true,
    output: templates[key]!,
    mimeType: key === 'signature' ? 'text/html' : 'text/plain',
    fileName: `${docType}-${date}.${key === 'signature' ? 'html' : 'txt'}`,
  };
}
