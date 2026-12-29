// Makes the sheet Report with the amount of each city, and returns the total as text.
function main(workbook: ExcelScript.Workbook): string {
  let values = workbook.getWorksheet("Sales").getUsedRange().getValues();

  // Start clean, so that the script can run again.
  let old = workbook.getWorksheet("Report");
  if (old) {
    old.delete();
  }
  let report = workbook.addWorksheet("Report");

  // Collect the cities. Column C has the number 2, because counting begins at 0.
  let cities: string[] = [];
  for (let i = 1; i < values.length; i++) {
    let city = values[i][2] as string;
    if (!cities.includes(city)) {
      cities.push(city);
    }
  }
  cities.sort();

  // One row for each city. Column H has the number 7.
  report.getRange("A1:B1").setValues([["City", "Amount"]]);
  let all = 0;
  for (let c = 0; c < cities.length; c++) {
    let total = 0;
    for (let i = 1; i < values.length; i++) {
      if (values[i][2] === cities[c]) {
        total += values[i][7] as number;
      }
    }
    report.getCell(c + 1, 0).setValue(cities[c]);
    report.getCell(c + 1, 1).setValue(total);
    all += total;
  }

  let title = report.getRange("A1:B1").getFormat();
  title.getFont().setBold(true);
  title.getFill().setColor("#D9EAD3");
  report.getRange("B:B").setNumberFormat("#,##0");
  report.getUsedRange().getFormat().autofitColumns();
  return `Total of all cities: ${all}`;
}
