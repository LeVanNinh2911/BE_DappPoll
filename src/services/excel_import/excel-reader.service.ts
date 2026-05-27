import XLSX from "xlsx";

export function expandMergedCells(worksheet: XLSX.WorkSheet) {
  const merges = worksheet["!merges"] || [];

  for (const merge of merges) {
    const startCell = XLSX.utils.encode_cell({ r: merge.s.r, c: merge.s.c });
    const startValue = worksheet[startCell]?.v;

    if (startValue === undefined || startValue === null || startValue === "") continue;

    for (let r = merge.s.r; r <= merge.e.r; r++) {
      for (let c = merge.s.c; c <= merge.e.c; c++) {
        const cellRef = XLSX.utils.encode_cell({ r, c });

        if (!worksheet[cellRef]) {
          worksheet[cellRef] = {
            t: "s",
            v: startValue
          };
        } else if (
          worksheet[cellRef].v === undefined ||
          worksheet[cellRef].v === null ||
          worksheet[cellRef].v === ""
        ) {
          worksheet[cellRef].v = startValue;
        }
      }
    }
  }
}

export function readSheetData(worksheet: XLSX.WorkSheet): any[][] {
  expandMergedCells(worksheet);

  return XLSX.utils.sheet_to_json<any[]>(worksheet, {
    header: 1,
    defval: ""
  });
}