/**
 * styles.js
 * Shared StyleSheet for @react-pdf/renderer.
 * All PDF components import from here — one source of truth.
 */
import { StyleSheet, Font } from '@react-pdf/renderer';

// ── Cyrillic-capable font via Google Fonts CDN ──────────────────
// Noto Sans covers full Cyrillic range. Using CDN URLs that work in browser context.
Font.register({
  family: 'NotoSans',
  fonts: [
    {
      src: 'https://fonts.gstatic.com/s/notosans/v36/o-0IIpQlx3QUlC5A4PNb4j5Ba_2c7A.ttf',
      fontWeight: 400,
    },
    {
      src: 'https://fonts.gstatic.com/s/notosans/v36/o-0NIpQlx3QUlC5A4PNjXhFVadyBx8Xrdg.ttf',
      fontWeight: 700,
    },
  ],
});

// ── Colour palette (mirrors App.css tokens) ─────────────────────
export const C = {
  primary:   '#1FB6B2',
  blueDark:  '#0F3D5E',
  text:      '#334155',
  muted:     '#64748b',
  border:    '#CBD5E1',
  surface:   '#F8FAFC',
  white:     '#FFFFFF',
  warning:   '#D97706',
  danger:    '#DC2626',
};

// ── Page geometry ───────────────────────────────────────────────
export const PAGE = {
  size:           'A4',                 // 595 × 842 pt
  marginTop:      30,
  marginRight:    32,
  marginBottom:   40,
  marginLeft:     32,
  contentWidth:   531,                  // 595 - 32 - 32
};

// ── Shared StyleSheet ───────────────────────────────────────────
export const S = StyleSheet.create({

  // ── Page ──────────────────────────────────────────────────────
  page: {
    fontFamily:    'NotoSans',
    fontSize:      9,
    color:         C.text,
    paddingTop:    PAGE.marginTop,
    paddingRight:  PAGE.marginRight,
    paddingBottom: PAGE.marginBottom,
    paddingLeft:   PAGE.marginLeft,
    backgroundColor: C.white,
  },

  // ── Header (fixed on every page via fixed prop) ────────────────
  pageHeader: {
    position:       'absolute',
    top:            0,
    left:           0,
    right:          0,
    paddingTop:     8,
    paddingLeft:    PAGE.marginLeft,
    paddingRight:   PAGE.marginRight,
    paddingBottom:  6,
    backgroundColor: C.blueDark,
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
  },
  pageHeaderLeft: {
    flex: 1,
  },
  pageHeaderMinistry: {
    fontSize:    6,
    color:       '#94a3b8',
    marginBottom: 1,
  },
  pageHeaderClinic: {
    fontSize:    8,
    fontWeight:  700,
    color:       C.white,
  },
  pageHeaderForm: {
    fontSize:    7,
    color:       '#94a3b8',
    marginTop:   1,
  },
  pageHeaderRight: {
    alignItems:   'flex-end',
  },
  pageHeaderCard: {
    fontSize:    9,
    fontWeight:  700,
    color:       C.primary,
  },
  pageHeaderDate: {
    fontSize:    6.5,
    color:       '#94a3b8',
    marginTop:   1,
  },
  pageHeaderLogo: {
    width:        28,
    height:       28,
    marginLeft:   10,
    borderRadius: 4,
  },
  headerDivider: {
    height:          2,
    backgroundColor: C.primary,
    marginBottom:    8,
  },

  // ── Page footer (page numbers) ─────────────────────────────────
  pageFooter: {
    position:      'absolute',
    bottom:        12,
    left:          PAGE.marginLeft,
    right:         PAGE.marginRight,
    flexDirection: 'row',
    justifyContent:'space-between',
    alignItems:    'center',
    borderTopWidth: 0.5,
    borderTopColor: C.border,
    paddingTop:    4,
  },
  pageFooterText: {
    fontSize:  6.5,
    color:     C.muted,
  },

  // ── Section ───────────────────────────────────────────────────
  section: {
    marginBottom: 10,
  },
  sectionBreak: {
    marginBottom: 10,
    break: 'before',
  },
  sectionTitle: {
    fontSize:        9.5,
    fontWeight:      700,
    color:           C.blueDark,
    borderBottomWidth: 1.5,
    borderBottomColor: C.primary,
    paddingBottom:   3,
    marginBottom:    6,
  },

  // ── Info grid (key-value rows) ─────────────────────────────────
  infoGrid: {
    flexDirection:  'row',
    flexWrap:       'wrap',
    gap:             0,
  },
  infoCell: {
    width:         '50%',
    paddingBottom: 5,
    paddingRight:  8,
  },
  infoCellFull: {
    width:         '100%',
    paddingBottom: 5,
  },
  infoLabel: {
    fontSize:      6.5,
    color:         C.muted,
    textTransform: 'uppercase',
    marginBottom:  1.5,
    letterSpacing: 0.3,
  },
  infoValue: {
    fontSize:    8.5,
    color:       C.text,
    fontWeight:  700,
  },

  // ── Flag rows (checkboxes / booleans) ─────────────────────────
  flagRow: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:            0,
    marginTop:     3,
  },
  flagItem: {
    flexDirection: 'row',
    alignItems:    'center',
    width:         '33%',
    marginBottom:  3,
  },
  flagBox: {
    width:           8,
    height:          8,
    borderWidth:     1,
    borderColor:     C.border,
    marginRight:     4,
    borderRadius:    1,
  },
  flagBoxChecked: {
    width:           8,
    height:          8,
    borderWidth:     1,
    borderColor:     C.primary,
    backgroundColor: C.primary,
    marginRight:     4,
    borderRadius:    1,
  },
  flagLabel: {
    fontSize: 7.5,
    color:    C.text,
  },

  // ── Alert box (anamnesis warnings) ────────────────────────────
  alertBox: {
    backgroundColor: '#FFF7ED',
    borderLeftWidth: 3,
    borderLeftColor: C.warning,
    padding:         6,
    marginTop:       4,
    borderRadius:    2,
  },
  alertText: {
    fontSize: 7.5,
    color:    '#92400E',
  },

  // ── Table ─────────────────────────────────────────────────────
  table: {
    width:       '100%',
    marginTop:    4,
    borderWidth:  0.5,
    borderColor:  C.border,
    borderRadius: 2,
  },
  tableHeaderRow: {
    flexDirection:   'row',
    backgroundColor: C.blueDark,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
  },
  tableRowAlt: {
    flexDirection:   'row',
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
    backgroundColor: C.surface,
  },
  tableHeaderCell: {
    padding:    5,
    fontSize:   7,
    fontWeight: 700,
    color:      C.white,
    borderRightWidth: 0.5,
    borderRightColor: '#1E4D6B',
  },
  tableCell: {
    padding:    5,
    fontSize:   7.5,
    color:      C.text,
    borderRightWidth: 0.5,
    borderRightColor: C.border,
  },
  tableCellLast: {
    padding:  5,
    fontSize: 7.5,
    color:    C.text,
  },
  tableEmpty: {
    padding:   10,
    fontSize:  7.5,
    color:     C.muted,
    textAlign: 'center',
  },

  // ── Odontogram cell ───────────────────────────────────────────
  odontogramGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:            0,
    marginTop:     4,
  },
  toothCell: {
    width:          '6.25%',        // 16 teeth per row
    alignItems:     'center',
    paddingBottom:  4,
  },
  toothNumber: {
    fontSize:    6,
    color:       C.muted,
    textAlign:   'center',
    marginBottom: 1,
  },
  toothBox: {
    width:           18,
    height:          18,
    borderWidth:     0.8,
    borderColor:     C.border,
    borderRadius:    2,
    alignItems:      'center',
    justifyContent:  'center',
  },
  toothMark: {
    fontSize:  6.5,
    color:     C.blueDark,
    fontWeight: 700,
  },

  // ── Visit card ────────────────────────────────────────────────
  visitCard: {
    marginBottom:     8,
    borderWidth:      0.5,
    borderColor:      C.border,
    borderRadius:     3,
    overflow:         'hidden',
  },
  visitCardHeader: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: C.surface,
    padding:         5,
    borderBottomWidth: 0.5,
    borderBottomColor: C.border,
  },
  visitCardDate: {
    fontSize:   8,
    fontWeight: 700,
    color:      C.blueDark,
  },
  visitCardDoctor: {
    fontSize:  7,
    color:     C.muted,
    marginLeft: 8,
  },
  visitCardSpec: {
    fontSize:        7,
    color:           C.white,
    backgroundColor: C.primary,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius:    10,
    marginLeft:      'auto',
  },
  visitCardBody: {
    padding: 5,
  },
  visitRowLabel: {
    fontSize:    6.5,
    color:       C.muted,
    textTransform: 'uppercase',
    marginBottom: 1,
    letterSpacing: 0.3,
  },
  visitRowValue: {
    fontSize:    7.5,
    color:       C.text,
    marginBottom: 4,
  },

  // ── Signature / legal block ────────────────────────────────────
  signatureSection: {
    marginTop:     12,
    paddingTop:    10,
    borderTopWidth: 0.5,
    borderTopColor: C.border,
  },
  signatureRow: {
    flexDirection: 'row',
    gap:            0,
    marginTop:     16,
  },
  signatureBlock: {
    flex: 1,
    paddingRight: 12,
  },
  signatureLine: {
    borderBottomWidth: 0.5,
    borderBottomColor: C.text,
    height:           20,
    marginBottom:     3,
  },
  signatureLabel: {
    fontSize: 6.5,
    color:    C.muted,
  },
  stampCircle: {
    width:        60,
    height:       60,
    borderWidth:  1,
    borderColor:  C.border,
    borderRadius: 30,
    alignItems:   'center',
    justifyContent:'center',
  },
  stampText: {
    fontSize:  6,
    color:     C.muted,
    textAlign: 'center',
  },
});
