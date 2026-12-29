// Checks the proof, then lists all orders that need attention on the sheet Open.
// The returned text can go into a mail with Power Automate.
function main(workbook: ExcelScript.Workbook): string {
  let proof = workbook.getWorksheet("Report").getRange("B23").getValue();
  if (proof !== "OK") {
    return "The proof on the sheet Report is not OK. Nothing was made.";
  }

  let values = workbook.getWorksheet("Orders").getUsedRange().getValues();
  // Keep the titles (row 0) and every order whose status is not OK. The status stands in column G.
  let open = values.filter((row, i) => i === 0 || row[6] !== "OK");

  let old = workbook.getWorksheet("Open");
  if (old) {
    old.delete();
  }
  let target = workbook.addWorksheet("Open");
  target.getRangeByIndexes(0, 0, open.length, open[0].length).setValues(open);
  target.getRange("A1:G1").getFormat().getFont().setBold(true);
  target.getRange("B:B").setNumberFormat("d mmm yyyy");
  target.getUsedRange().getFormat().autofitColumns();
  return `${open.length - 1} orders need attention.`;
}
