// Export libraries (exceljs, file-saver, jspdf, jspdf-autotable) are large.
// Load them on demand when the user actually exports, so the pages that only
// show an "Export" button stay light.

export const loadExcelLibs = async () => {
  const [excelMod, saverMod] = await Promise.all([import('exceljs'), import('file-saver')])
  const ExcelJS = excelMod.Workbook ? excelMod : excelMod.default
  const saveAs = saverMod.saveAs || saverMod.default?.saveAs || saverMod.default
  return { ExcelJS, saveAs }
}

export const loadJsPDF = async () => {
  const [{ jsPDF }, { applyPlugin }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])
  // adds doc.autoTable(...) to jsPDF, same as the old side-effect import
  applyPlugin(jsPDF)
  return jsPDF
}
