/**
 * generateArchivePdf.js
 * Generates a PDF Blob from MedicalArchiveDocument using @react-pdf/renderer.
 * Called by archiveService — never called directly from UI components.
 */
import React from 'react';
import { pdf } from '@react-pdf/renderer';
import { MedicalArchiveDocument } from './MedicalArchiveDocument.jsx';

/**
 * Build a PDF Blob for a patient's medical archive.
 *
 * @param {object} patientData  Full patient object with nested visits, odontogram, etc.
 * @param {string} [doctorName] Name of the doctor generating the archive.
 * @param {string} [generatedAt] ISO date string for the generation timestamp.
 * @returns {Promise<Blob>} Resolved PDF blob ready for upload or download.
 */
export async function generateArchivePdf(patientData, doctorName, generatedAt) {
  const element = React.createElement(MedicalArchiveDocument, {
    patientData,
    doctorName:  doctorName  || '',
    generatedAt: generatedAt || new Date().toISOString(),
  });

  const instance = pdf(element);
  const blob = await instance.toBlob();
  return blob;
}
