/**
 * generateMedicalPdf.js
 * Generates a PDF Blob from MedicalArchiveDocument using @react-pdf/renderer.
 *
 * Rules:
 *  - No Storage upload
 *  - No versioning
 *  - No patient_archives table
 *  - Called only by archiveService — never directly from UI components
 */
import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { MedicalArchiveDocument } from './MedicalArchiveDocument.jsx';

/**
 * Build a PDF Blob for a patient's medical record.
 *
 * @param {object} patientData   Full patient object with nested visits, odontogram, xrays, etc.
 * @param {string} [doctorName]  Name of the doctor generating the PDF.
 * @param {string} [generatedAt] ISO timestamp for the generation date shown in the legal section.
 * @returns {Promise<Blob>}
 */
export async function generateMedicalPdf(patientData, doctorName, generatedAt) {
  const element = React.createElement(MedicalArchiveDocument, {
    patientData,
    doctorName:  doctorName  || '',
    generatedAt: generatedAt || new Date().toISOString(),
  });

  const instance = pdf(element);
  const blob = await instance.toBlob();
  return blob;
}
