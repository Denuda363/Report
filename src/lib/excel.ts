import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';
import { Product, ReportEntry, Supplier } from '../types';

export interface StyledTableColumn {
  header: string;
  width: number;
  align?: 'left' | 'center' | 'right';
  filterButton?: boolean;
}

export interface StyledSheetInput {
  sheetName: string;
  tableName: string;
  columns: StyledTableColumn[];
  rows: (string | number | boolean | null | undefined)[][];
  headerColorArgb?: string;
}

const sanitizeExcelFilename = (name: string, fallback: string = 'Export'): string => {
  const cleaned = (name || fallback).replace(/[\\/:*?"<>|]+/g, '-').trim();
  return cleaned || fallback;
};

const sanitizeExcelTableName = (name: string, idx: number): string => {
  let cleaned = (name || `TabelData${idx + 1}`).replace(/[^a-zA-Z0-9_]/g, '');
  if (!/^[a-zA-Z_]/.test(cleaned)) cleaned = `T_${cleaned}`;
  return cleaned || `TabelData_${idx + 1}`;
};

const sanitizeExcelSheetName = (name: string, idx: number): string => {
  const cleaned = (name || `Sheet${idx + 1}`).replace(/[\\/*?:[\]]/g, '_').trim().slice(0, 31);
  return cleaned || `Sheet${idx + 1}`;
};

const autoWidth = (header: string, colValues: (string | number | boolean | null | undefined)[], minW: number, maxW: number): number => {
  let longest = header.length;
  for (const val of colValues) {
    if (val === null || val === undefined) continue;
    const len = String(val).length;
    if (len > longest) longest = len;
  }
  return Math.min(Math.max(longest + 4, minW), maxW);
};

export const exportStyledExcelWorkbook = async (
  filename: string,
  sheets: StyledSheetInput[]
): Promise<void> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'ReportPro';
  wb.created = new Date();

  const dataBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FF334155' } },
    left: { style: 'thin', color: { argb: 'FF334155' } },
    bottom: { style: 'thin', color: { argb: 'FF334155' } },
    right: { style: 'thin', color: { argb: 'FF334155' } }
  };

  const headerBorder: Partial<ExcelJS.Borders> = {
    top: { style: 'thin', color: { argb: 'FF0F172A' } },
    left: { style: 'thin', color: { argb: 'FF475569' } },
    bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
    right: { style: 'thin', color: { argb: 'FF475569' } }
  };

  sheets.forEach((sheetCfg, sheetIdx) => {
    const safeSheetName = sanitizeExcelSheetName(sheetCfg.sheetName, sheetIdx);
    const safeTableName = sanitizeExcelTableName(sheetCfg.tableName, sheetIdx);
    const ws = wb.addWorksheet(safeSheetName, {
      views: [{ state: 'frozen', ySplit: 1, showGridLines: true }],
      pageSetup: {
        fitToPage: true,
        fitToWidth: 1,
        fitToHeight: 0,
        orientation: sheetCfg.columns.length > 6 ? 'landscape' : 'portrait'
      }
    });

    const colCount = sheetCfg.columns.length;
    ws.columns = sheetCfg.columns.map((col, colIdx) => {
      const colVals = sheetCfg.rows.map((r) => r[colIdx]);
      const computedWidth = autoWidth(col.header, colVals, col.width, 65);
      return {
        key: `col_${colIdx}`,
        width: Math.max(col.width, computedWidth)
      };
    });

    const normalizedRows =
      sheetCfg.rows.length > 0
        ? sheetCfg.rows.map((row) =>
            sheetCfg.columns.map((_, cIdx) => {
              const v = row[cIdx];
              return v === undefined ? null : v;
            })
          )
        : [sheetCfg.columns.map(() => null)];

    ws.addTable({
      name: safeTableName,
      ref: 'A1',
      headerRow: true,
      totalsRow: false,
      style: {
        theme: 'TableStyleMedium2',
        showRowStripes: true
      },
      columns: sheetCfg.columns.map((col) => ({
        name: col.header,
        filterButton: col.filterButton ?? true
      })),
      rows: normalizedRows
    });

    const headerColor = sheetCfg.headerColorArgb || 'FF1E293B';
    const headerRow = ws.getRow(1);
    headerRow.height = 26;
    for (let c = 1; c <= colCount; c++) {
      const colCfg = sheetCfg.columns[c - 1];
      const cell = headerRow.getCell(c);
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: headerColor }
      };
      cell.border = headerBorder;
      cell.alignment = {
        horizontal: colCfg.align || 'left',
        vertical: 'middle',
        wrapText: true
      };
    }

    sheetCfg.columns.forEach((colCfg, idx) => {
      ws.getColumn(idx + 1).alignment = {
        horizontal: colCfg.align || 'left',
        vertical: 'middle'
      };
    });

    for (let r = 2; r <= normalizedRows.length + 1; r++) {
      const row = ws.getRow(r);
      row.height = 22;
      const isZebraRow = r % 2 === 1;
      for (let c = 1; c <= colCount; c++) {
        const colCfg = sheetCfg.columns[c - 1];
        const cell = row.getCell(c);
        cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF0F172A' } };
        cell.border = dataBorder;
        cell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: isZebraRow ? 'FFF1F5F9' : 'FFFFFFFF' }
        };
        cell.alignment = {
          horizontal: colCfg.align || 'left',
          vertical: 'middle'
        };
      }
    }
  });

  const safeFile = sanitizeExcelFilename(filename);
  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFile}.xlsx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportReportsToTxt = (
  reports: ReportEntry[],
  products: Product[],
  suppliers: Supplier[],
  filename: string = 'Daily_Report'
) => {
  // Join data
  const joinedData = reports.map(report => {
    const product = products.find(p => p.id === report.productId);
    const supplier = product ? suppliers.find(s => s.id === product.supplierId) : null;
    const isKosongPabrik = !!report.isKosongPabrik || !!product?.isKosongPabrik;
    
    return {
      Date: report.date,
      Supplier: supplier?.name || 'Unknown Supplier',
      Product: product?.name || 'Unknown Product',
      Unit: product?.unit || '',
      Quantity: report.quantity,
      BottomStock: product?.bottomStock,
      'Sudah Order': report.isOrdered ? '✓' : '-',
      'Sudah Datang': report.isArrived ? 'Sudah Datang' : '-',
      IsOrdered: !!report.isOrdered,
      IsArrived: !!report.isArrived,
      KosongPabrik: isKosongPabrik,
      ReorderQty: report.isReorder ? report.reorderQty : undefined,
      ReorderReason: report.isReorder ? report.reorderReason : undefined,
      IsReorder: !!report.isReorder,
      IsWarningStock: !!report.isWarningStock,
      IsArrivedOnly: !!report.isArrivedOnly,
      Notes: report.notes || ''
    };
  });

  // Kosong Pabrik items ONLY go into the Kosong Pabrik section and never into any other list/section
  const normalItems = joinedData.filter(item => !item.KosongPabrik && !item.IsArrivedOnly);
  const kosongItems = joinedData.filter(item => item.KosongPabrik && !item.IsArrivedOnly);
  const reorderItems = joinedData.filter(item => item.IsReorder && !item.KosongPabrik);
  const arrivedItems = joinedData.filter(item => item.IsArrived && !item.KosongPabrik);
  const warningStockItems = joinedData.filter(item => item.IsWarningStock && !item.KosongPabrik && !item.IsArrivedOnly);

  // Re-insert checked reorder items as active order requests into the main order list
  const reorderOrderItems = reorderItems.map(item => ({
    ...item,
    Quantity: item.ReorderQty && Number(item.ReorderQty) > 0 ? Number(item.ReorderQty) : item.Quantity,
    IsOrdered: false,
    IsArrived: false,
    Notes: item.ReorderReason ? `Order Ulang: ${item.ReorderReason}` : 'Order Ulang'
  }));

  // Group by supplier for normal order items + reordered items
  const groupedBySupplier = [...normalItems, ...reorderOrderItems].reduce((acc, curr) => {
    const sup = curr.Supplier;
    if (!acc[sup]) acc[sup] = [];
    acc[sup].push(curr);
    return acc;
  }, {} as Record<string, typeof joinedData>);
  
  // Format the text
  // Find a common date or just use today for the title if multiple dates exist
  const uniqueDates = [...new Set(reports.map(r => r.date))];
  const dateStr = uniqueDates.length === 1 
    ? new Date(uniqueDates[0]).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  let textContent = `Report Logistik tgl ${dateStr}\n\n`;

  Object.keys(groupedBySupplier).sort().forEach(supplierName => {
    textContent += `${supplierName}\n`;
    groupedBySupplier[supplierName].forEach((item, index) => {
      // Ensure no trailing space if unit is empty
      const unitStr = item.Unit ? ` ${item.Unit}` : '';
      const bottomStockStr = (item.BottomStock !== undefined && item.BottomStock !== null) 
        ? ` ( ${item.BottomStock}${unitStr} )` 
        : '';
      const statuses = [
        item.IsOrdered ? '✓' : '',
        item.IsArrived ? 'Sudah Datang' : '',
      ].filter(Boolean).join(' | ');
      const statusStr = statuses ? ` [${statuses}]` : '';
      const notesStr = item.Notes ? ` (${item.Notes})` : '';
      
      textContent += ` ${index + 1}. ${item.Product} ${item.Quantity}${unitStr}${bottomStockStr}${statusStr}${notesStr}\n`;
    });
    textContent += `\n`; // blank line between suppliers
  });

  // Rekapan Produk Kosong Pabrik (deduplicated by product name)
  const allKosongProductNames = Array.from(new Set([
    ...kosongItems.map(item => item.Product),
    ...products.filter(p => p.isKosongPabrik).map(p => p.name)
  ])).filter(Boolean);

  if (allKosongProductNames.length > 0) {
    textContent += `Produk Kosong Pabrik\n`;
    allKosongProductNames.forEach((productName, index) => {
      const match = kosongItems.find(item => item.Product === productName);
      const notesStr = match?.Notes ? ` (${match.Notes})` : '';
      textContent += ` ${index + 1}. ${productName}${notesStr}\n`;
    });
    textContent += `\n`;
  }

  if (warningStockItems.length > 0) {
    textContent += `Warning stok\n`;
    
    // Group warning stock by supplier
    const warningBySupplier = warningStockItems.reduce((acc, curr) => {
      const sup = curr.Supplier;
      if (!acc[sup]) acc[sup] = [];
      acc[sup].push(curr);
      return acc;
    }, {} as Record<string, typeof warningStockItems>);

    Object.keys(warningBySupplier).sort().forEach(supplierName => {
      textContent += `${supplierName}\n`;
      warningBySupplier[supplierName].forEach((item, index) => {
        const unitStr = item.Unit ? ` ${item.Unit}` : '';
        const bottomStockStr = (item.BottomStock !== undefined && item.BottomStock !== null) 
          ? ` ( ${item.BottomStock}${unitStr} )` 
          : '';
        textContent += ` ${index + 1}. ${item.Product} ${item.Quantity}${unitStr}${bottomStockStr}\n`;
      });
    });
    textContent += `\n`;
  }

  if (reorderItems.length > 0) {
    textContent += `#Note Data Produk minta order ulang\n`;
    reorderItems.forEach((item, index) => {
      const unitStr = item.Unit ? ` ${item.Unit}` : '';
      const bottomStockStr = (item.BottomStock !== undefined && item.BottomStock !== null) 
        ? ` ( ${item.BottomStock}${unitStr} )` 
        : '';
      const reasonStr = item.ReorderReason ? ` { ${item.ReorderReason} }` : '';
      const notesStr = item.Notes ? ` (${item.Notes})` : '';
      const reorderQtyStr = item.ReorderQty ? `${item.ReorderQty}` : `${item.Quantity}`;
      
      textContent += ` ${index + 1}. ${item.Product} ${reorderQtyStr}${unitStr}${bottomStockStr}${reasonStr}${notesStr}\n`;
    });
    textContent += `\n`;
  }

  if (arrivedItems.length > 0) {
    textContent += `Produk Sudah Datang\n`;
    // Deduplicate by product name
    const uniqueArrived = Array.from(new Set(arrivedItems.map(item => item.Product)));
    uniqueArrived.forEach((productName, index) => {
      textContent += ` ${index + 1}. ${productName}\n`;
    });
    textContent += `\n`;
  }

  // Deduplicate products with qty 0: item yang sama terinput berulang tetap dihitung 1
  // Jika pada report stok 0 namun masuk dalam barang datang (arrived), jangan dihitung stok 0
  const arrivedProductNames = new Set<string>();
  arrivedItems.forEach(item => {
    const cleanName = (item.Product || '').trim().toLowerCase();
    if (cleanName) arrivedProductNames.add(cleanName);
  });
  reports.forEach(r => {
    if (r.isArrived || r.isArrivedOnly) {
      const prod = products.find(p => p.id === r.productId);
      const cleanName = (prod?.name || '').trim().toLowerCase();
      if (cleanName) arrivedProductNames.add(cleanName);
    }
  });

  const zeroQtyProductSet = new Set<string>();
  normalItems.forEach(item => {
    if (Number(item.Quantity) === 0) {
      const cleanName = (item.Product || '').trim().toLowerCase();
      const isArrived = item.IsArrived || arrivedProductNames.has(cleanName);
      if (cleanName && !isArrived) {
        zeroQtyProductSet.add(cleanName);
      }
    }
  });
  const zeroQtyCount = zeroQtyProductSet.size;
  textContent += `Produk Stok Kosong : ${zeroQtyCount} Item\n`;

  // Download as text file
  const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportReportsToExcel = async (
  reports: ReportEntry[],
  products: Product[],
  suppliers: Supplier[],
  filename: string = 'Daily_Report'
) => {
  const dataToExport = reports.map(report => {
    const product = products.find(p => p.id === report.productId);
    const supplier = product ? suppliers.find(s => s.id === product.supplierId) : null;
    const isKosongPabrik = !!report.isKosongPabrik || !!product?.isKosongPabrik;

    return {
      Date: report.date,
      Supplier: supplier?.name || 'Unknown',
      Product: product?.name || 'Unknown',
      Unit: product?.unit || '',
      Quantity: report.quantity,
      BottomStock: (product?.bottomStock !== undefined && product?.bottomStock !== null) ? product.bottomStock : null,
      'Sudah Order': report.isOrdered ? '✓' : '-',
      'Sudah Datang': report.isArrived ? '✓' : '-',
      'Sudah Dicek': report.isChecked ? '✓' : '-',
      'Kosong Pabrik': isKosongPabrik ? '✓' : '-',
      'Order Ulang': report.isReorder ? '✓' : '-',
      'Qty Order Ulang': report.isReorder && report.reorderQty !== undefined ? report.reorderQty : null,
      'Alasan Order Ulang': report.isReorder ? report.reorderReason || '' : '',
      'Keterangan': report.notes || '',
      _isKosongPabrik: isKosongPabrik,
      _isArrivedOnly: !!report.isArrivedOnly,
      _isReorder: !!report.isReorder,
      _reorderQty: report.reorderQty,
      _reorderReason: report.reorderReason || ''
    };
  });

  // Sheet 1 (Report): Active items ONLY, excluding Kosong Pabrik.
  const normalData = dataToExport
    .filter(item => !item._isKosongPabrik)
    .flatMap(item => {
      const rows: (string | number | null)[][] = [];
      if (!item._isArrivedOnly) {
        rows.push([
          item.Date,
          item.Supplier,
          item.Product,
          item.Unit,
          item.Quantity,
          item.BottomStock,
          item['Sudah Order'],
          item['Sudah Datang'],
          item['Sudah Dicek'],
          item['Order Ulang'],
          item['Qty Order Ulang'],
          item['Alasan Order Ulang'],
          item.Keterangan
        ]);
      }
      if (item._isReorder) {
        rows.push([
          item.Date,
          item.Supplier,
          item.Product,
          item.Unit,
          item._reorderQty && Number(item._reorderQty) > 0 ? Number(item._reorderQty) : item.Quantity,
          item.BottomStock,
          '-',
          '-',
          '-',
          '✓',
          item['Qty Order Ulang'],
          item['Alasan Order Ulang'],
          item._reorderReason ? `Order Ulang: ${item._reorderReason}` : 'Order Ulang'
        ]);
      }
      return rows;
    });

  // Sheet 2 (Kosong Pabrik)
  const kosongData: (string | number | null)[][] = [];
  const existingKosongProductNames = new Set<string>();

  dataToExport
    .filter(item => item._isKosongPabrik && !item._isArrivedOnly)
    .forEach(item => {
      existingKosongProductNames.add(item.Product);
      kosongData.push([
        item.Date,
        item.Supplier,
        item.Product,
        item.Unit,
        item.Quantity,
        item.BottomStock,
        'Kosong Pabrik',
        item.Keterangan
      ]);
    });

  products
    .filter(p => p.isKosongPabrik && !existingKosongProductNames.has(p.name))
    .forEach(p => {
      const supplier = suppliers.find(s => s.id === p.supplierId);
      kosongData.push([
        reports[0]?.date || new Date().toISOString().split('T')[0],
        supplier?.name || 'Unknown',
        p.name,
        p.unit || '',
        0,
        (p.bottomStock !== undefined && p.bottomStock !== null) ? p.bottomStock : null,
        'Kosong Pabrik',
        'Master Kosong Pabrik'
      ]);
    });

  const sheets: StyledSheetInput[] = [
    {
      sheetName: 'Report',
      tableName: 'TabelDailyReport',
      columns: [
        { header: 'No', width: 7, align: 'center', filterButton: false },
        { header: 'Tanggal', width: 13, align: 'center' },
        { header: 'Supplier', width: 22, align: 'left' },
        { header: 'Produk', width: 30, align: 'left' },
        { header: 'Satuan', width: 10, align: 'center' },
        { header: 'Qty', width: 9, align: 'center' },
        { header: 'Butom Stok', width: 12, align: 'center' },
        { header: 'Sudah Order', width: 13, align: 'center' },
        { header: 'Sudah Datang', width: 14, align: 'center' },
        { header: 'Sudah Dicek', width: 13, align: 'center' },
        { header: 'Order Ulang', width: 13, align: 'center' },
        { header: 'Qty Order Ulang', width: 16, align: 'center' },
        { header: 'Alasan Order Ulang', width: 22, align: 'left' },
        { header: 'Keterangan', width: 24, align: 'left' }
      ],
      rows: normalData.map((r, idx) => [idx + 1, ...r])
    }
  ];

  if (kosongData.length > 0) {
    sheets.push({
      sheetName: 'Kosong_Pabrik',
      tableName: 'TabelKosongPabrik',
      headerColorArgb: 'FF9F1239',
      columns: [
        { header: 'No', width: 7, align: 'center', filterButton: false },
        { header: 'Tanggal', width: 13, align: 'center' },
        { header: 'Supplier', width: 22, align: 'left' },
        { header: 'Produk', width: 30, align: 'left' },
        { header: 'Satuan', width: 10, align: 'center' },
        { header: 'Qty', width: 9, align: 'center' },
        { header: 'Butom Stok', width: 12, align: 'center' },
        { header: 'Status', width: 16, align: 'center' },
        { header: 'Keterangan', width: 26, align: 'left' }
      ],
      rows: kosongData.map((r, idx) => [idx + 1, ...r])
    });
  }

  await exportStyledExcelWorkbook(filename, sheets);
};

export const downloadMasterDataTemplate = async (
  existingSuppliers: Supplier[] = [],
  existingProducts: Product[] = []
) => {
  const suppliersRows =
    existingSuppliers.length > 0
      ? existingSuppliers.map(s => [s.name])
      : [['PT Contoh Supplier'], ['CV Makmur Jaya']];

  const productsRows =
    existingProducts.length > 0
      ? existingProducts.map(p => {
          const supplier = existingSuppliers.find(s => s.id === p.supplierId);
          return [
            p.name,
            p.unit,
            supplier?.name || '',
            p.bottomStock !== undefined ? p.bottomStock : null,
            p.stock !== undefined ? p.stock : null,
            p.location || '',
            p.category || ''
          ];
        })
      : [
          ['Kopi Arabika 1kg', 'pcs', 'PT Contoh Supplier', 30, 100, 'Rak A1', 'Minuman'],
          ['Gula Aren Cair', 'Botol', 'CV Makmur Jaya', 10, 50, 'Gudang', 'Minuman']
        ];

  await exportStyledExcelWorkbook('Master_Data_Template', [
    {
      sheetName: 'Suppliers',
      tableName: 'TabelSuppliers',
      columns: [{ header: 'Name', width: 34, align: 'left' }],
      rows: suppliersRows
    },
    {
      sheetName: 'Products',
      tableName: 'TabelProducts',
      columns: [
        { header: 'Name', width: 32, align: 'left' },
        { header: 'Unit', width: 11, align: 'center' },
        { header: 'Supplier', width: 24, align: 'left' },
        { header: 'Butom Stok', width: 13, align: 'center' },
        { header: 'Stok', width: 11, align: 'center' },
        { header: 'Lokasi', width: 16, align: 'center' },
        { header: 'Kategori', width: 18, align: 'left' }
      ],
      rows: productsRows
    }
  ]);
};

export const exportArrivedToTxt = (
  arrivedData: any[],
  filename: string = 'Barang_Datang'
) => {
  let content = `Laporan Barang Datang\nTanggal Export: ${new Date().toLocaleDateString('id-ID')}\n\n`;

  // Group by date
  const groupedByDate = arrivedData.reduce((acc, curr) => {
    const d = curr.date;
    if (!acc[d]) acc[d] = [];
    acc[d].push(curr);
    return acc;
  }, {} as Record<string, any[]>);

  Object.entries(groupedByDate).sort((a, b) => b[0].localeCompare(a[0])).forEach(([date, items]) => {
    content += `=== Tanggal: ${date} ===\n`;
    (items as any[]).forEach((item, index) => {
      content += `${index + 1}. ${item.productName}\n`;
      content += `   Supplier: ${item.supplierName}\n`;
      if (item.notes) content += `   Keterangan: ${item.notes}\n`;
      content += `   Tipe: ${item.isArrivedOnly ? 'Tanpa Sales Report' : 'Sales Linked'}\n`;
    });
    content += '\n';
  });

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filename}.txt`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportProductsToTxt = (
  productsToExport: Product[],
  _suppliers: Supplier[] = [],
  filename: string = `Master_Data_Produk_${new Date().toISOString().split('T')[0]}`,
  _filterInfo?: string
) => {
  const itemNames = productsToExport
    .map(p => (p.name || '').trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

  const content = itemNames.map((name, idx) => `${idx + 1}. ${name}`).join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportProductsTemplateToExcel = async (
  productsToExport: Product[],
  filename: string = 'Master Data'
) => {
  const sortedNames = productsToExport
    .map(p => (p.name || '').trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

  await exportStyledExcelWorkbook(filename, [
    {
      sheetName: 'Master Data',
      tableName: 'TabelMasterProduk',
      columns: [
        { header: 'No', width: 7, align: 'center', filterButton: false },
        { header: 'Nama Barang', width: 30, align: 'left', filterButton: true },
        { header: 'Stok', width: 14, align: 'center', filterButton: false },
        { header: 'Qty Pengajuan Order', width: 24, align: 'center', filterButton: false },
        { header: 'QTY Order', width: 16, align: 'center', filterButton: false }
      ],
      rows: sortedNames.map((name, idx) => [idx + 1, name, null, null, null])
    }
  ]);
};

export const downloadDailyReportTemplate = async () => {
  const today = new Date().toISOString().split('T')[0];
  await exportStyledExcelWorkbook('Daily_Report_Import_Template', [
    {
      sheetName: 'Import_Report',
      tableName: 'TabelTemplateDailyReport',
      columns: [
        { header: 'Tanggal (YYYY-MM-DD)', width: 22, align: 'center' },
        { header: 'Supplier', width: 24, align: 'left' },
        { header: 'Produk', width: 28, align: 'left' },
        { header: 'Qty', width: 10, align: 'center' },
        { header: 'Keterangan', width: 26, align: 'left' }
      ],
      rows: [
        [today, 'PT Contoh Supplier', 'Kopi Arabika 1kg', 5, 'Pesan hari ini'],
        [today, 'CV Makmur Jaya', 'Gula Aren Cair', 10, '']
      ]
    }
  ]);
};

export const parseDailyReportImport = async (file: File) => {
  return new Promise<{ reports: { date: string, supplierName: string, productName: string, qty: number, notes: string }[], errors: string[] }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const errors: string[] = [];

        const sheetName = workbook.SheetNames[0]; // read first sheet
        if (!sheetName) {
          errors.push('File Excel kosong.');
          return resolve({ reports: [], errors });
        }

        const parsedData = XLSX.utils.sheet_to_json<any>(workbook.Sheets[sheetName]);
        const reports: { date: string, supplierName: string, productName: string, qty: number, notes: string }[] = [];

        parsedData.forEach((row, index) => {
          // Flexible key matching
          const date = row['Tanggal (YYYY-MM-DD)'] || row['Tanggal'] || row['Date'] || '';
          const supplierName = row['Supplier'] || row['Nama Supplier'] || '';
          const productName = row['Produk'] || row['Product'] || row['Nama Produk'] || '';
          const qty = row['Qty'] || row['Quantity'] || row['Kuantitas'] || 0;
          const notes = row['Keterangan'] || row['Notes'] || row['Catatan'] || '';

          if (!date || !productName) {
            errors.push(`Baris ${index + 2} dilewati: Tanggal dan Produk harus diisi.`);
            return;
          }

          let parsedDate = String(date).trim();
          // if date is a serial number from excel
          if (typeof date === 'number') {
            const dateObj = XLSX.SSF.parse_date_code(date);
            parsedDate = `${dateObj.y}-${String(dateObj.m).padStart(2, '0')}-${String(dateObj.d).padStart(2, '0')}`;
          }

          reports.push({
            date: parsedDate,
            supplierName: String(supplierName).trim(),
            productName: String(productName).trim(),
            qty: Number(qty) || 0,
            notes: String(notes).trim()
          });
        });

        resolve({ reports, errors });
      } catch (err: any) {
        resolve({ reports: [], errors: ['Gagal membaca file: ' + err.message] });
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file Excel'));
    reader.readAsArrayBuffer(file);
  });
};

export const parseMasterDataImport = async (file: File) => {
  return new Promise<{ suppliers: { name: string }[], products: { name: string, unit: string, supplierName: string, bottomStock?: number, stock?: number, location?: string, category?: string }[], errors: string[] }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const errors: string[] = [];

        let parsedSuppliers: any[] = [];
        if (workbook.Sheets['Suppliers']) {
          parsedSuppliers = XLSX.utils.sheet_to_json(workbook.Sheets['Suppliers']);
        }

        let parsedProducts: any[] = [];
        if (workbook.Sheets['Products']) {
          parsedProducts = XLSX.utils.sheet_to_json(workbook.Sheets['Products']);
        } else if (!workbook.Sheets['Suppliers'] && workbook.SheetNames.length > 0) {
          parsedProducts = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);
        } else {
          errors.push('Sheet "Products" tidak ditemukan.');
        }

        if (!workbook.Sheets['Suppliers'] && !workbook.Sheets['Products'] && parsedProducts.length === 0) {
          errors.push('Sheet "Suppliers" tidak ditemukan.');
        }

        const suppliers: { name: string }[] = [];
        parsedSuppliers.forEach((s, index) => {
          const name = String(s.Name ?? s.name ?? s['Nama Supplier'] ?? s.Supplier ?? s.Nama ?? '').trim();
          if (!name) {
            errors.push(`Row ${index + 2} in Suppliers sheet missing name.`);
          } else {
            suppliers.push({ name });
          }
        });

        const products: { name: string, unit: string, supplierName: string, bottomStock?: number, stock?: number, location?: string, category?: string }[] = [];
        parsedProducts.forEach((p, index) => {
          const name = String(p.Name ?? p.name ?? p['Nama Produk'] ?? p['Nama Barang'] ?? p['Nama Item'] ?? p.Nama ?? '').trim();
          const unit = String(p.Unit ?? p.unit ?? p.Satuan ?? p.satuan ?? 'pcs').trim() || 'pcs';
          const supplierName = String(p.Supplier ?? p.supplierName ?? p['Supplier Name'] ?? p['Nama Supplier'] ?? p.Pemasok ?? '').trim();
          const rawBottomStock = p['Butom Stok'] !== undefined ? p['Butom Stok'] : (p['Bottom Stok'] !== undefined ? p['Bottom Stok'] : (p.bottomStock !== undefined ? p.bottomStock : (p.BottomStock !== undefined ? p.BottomStock : undefined)));
          const rawStock = p.Stok !== undefined ? p.Stok : (p.stok !== undefined ? p.stok : (p.Stock !== undefined ? p.Stock : (p.stock !== undefined ? p.stock : undefined)));
          const location = String(p.Lokasi ?? p.lokasi ?? p.Location ?? p.location ?? '').trim();
          const category = String(p.Kategori ?? p.kategori ?? p.Category ?? p.category ?? '').trim();
          
          let bottomStock: number | undefined = undefined;
          if (rawBottomStock !== undefined && rawBottomStock !== '' && rawBottomStock !== null) {
            bottomStock = Number(rawBottomStock);
            if (isNaN(bottomStock)) bottomStock = undefined;
          }
          
          let stock: number | undefined = undefined;
          if (rawStock !== undefined && rawStock !== '' && rawStock !== null) {
            stock = Number(rawStock);
            if (isNaN(stock)) stock = undefined;
          }
          
          if (!name) {
            errors.push(`Row ${index + 2} in Products sheet missing name.`);
          }
          if (!supplierName) {
            errors.push(`Row ${index + 2} in Products sheet missing supplier.`);
          }
          if (name && supplierName) {
            products.push({ name, unit, supplierName, bottomStock, stock, location, category });
          }
        });

        resolve({ suppliers, products, errors });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

export const exportArrivedToExcel = async (
  arrivedData: any[],
  filename: string = 'Barang_Datang'
) => {
  const rows = arrivedData.map((item, idx) => [
    idx + 1,
    item.date || '-',
    item.supplierName || 'Unknown',
    item.productName || 'Unknown',
    item.unit || 'pcs',
    item.arrivedQty !== undefined && item.arrivedQty !== null ? item.arrivedQty : (item.quantity || 0),
    item.notes || '',
    item.isReorder ? 'Ya' : 'Tidak',
    item.isReorder && item.reorderQty ? item.reorderQty : null,
    item.isReorder && item.reorderReason ? item.reorderReason : '',
    item.isArrivedOnly ? 'Tanpa Sales Report' : 'Sales Linked'
  ]);

  await exportStyledExcelWorkbook(filename, [
    {
      sheetName: 'Barang_Datang',
      tableName: 'TabelBarangDatang',
      headerColorArgb: 'FF0F766E',
      columns: [
        { header: 'No', width: 7, align: 'center', filterButton: false },
        { header: 'Tanggal', width: 14, align: 'center' },
        { header: 'Supplier', width: 22, align: 'left' },
        { header: 'Produk', width: 28, align: 'left' },
        { header: 'Satuan', width: 10, align: 'center' },
        { header: 'Qty Datang', width: 13, align: 'center' },
        { header: 'Keterangan', width: 28, align: 'left' },
        { header: 'Order Ulang', width: 14, align: 'center' },
        { header: 'Qty Order Ulang', width: 16, align: 'center' },
        { header: 'Alasan Order Ulang', width: 24, align: 'left' },
        { header: 'Tipe', width: 20, align: 'center' }
      ],
      rows
    }
  ]);
};

export const downloadArrivedTemplate = async () => {
  const today = new Date().toISOString().split('T')[0];
  await exportStyledExcelWorkbook('Template_Import_Barang_Datang', [
    {
      sheetName: 'Import_Barang_Datang',
      tableName: 'TabelTemplateBarangDatang',
      headerColorArgb: 'FF0F766E',
      columns: [
        { header: 'Tanggal (YYYY-MM-DD)', width: 22, align: 'center' },
        { header: 'Supplier', width: 22, align: 'left' },
        { header: 'Produk', width: 28, align: 'left' },
        { header: 'Qty Datang', width: 14, align: 'center' },
        { header: 'Keterangan', width: 28, align: 'left' },
        { header: 'Order Ulang (Ya/Tidak)', width: 22, align: 'center' },
        { header: 'Qty Order Ulang', width: 16, align: 'center' },
        { header: 'Alasan Order Ulang', width: 24, align: 'left' }
      ],
      rows: [
        [today, 'PT Contoh Supplier', 'Kopi Arabika 1kg', 10, 'Kemasan aman tidak bocor', 'Tidak', null, ''],
        [today, 'CV Makmur Jaya', 'Gula Aren Cair', 5, 'Barang tiba siang hari', 'Ya', 10, 'Stok cepat habis']
      ]
    }
  ]);
};

export const formatExcelDate = (date: any): string => {
  if (!date) return '';
  if (typeof date === 'number') {
    const dateObj = XLSX.SSF.parse_date_code(date);
    return `${dateObj.y}-${String(dateObj.m).padStart(2, '0')}-${String(dateObj.d).padStart(2, '0')}`;
  }
  const str = String(date).trim();
  // YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
    return str;
  }
  // YYYY/MM/DD
  if (/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(str)) {
    const [y, m, d] = str.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (dmy) {
    return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
  }
  const parsed = new Date(str);
  if (!isNaN(parsed.getTime())) {
    const y = parsed.getFullYear();
    const m = String(parsed.getMonth() + 1).padStart(2, '0');
    const d = String(parsed.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return str;
};

export interface ArrivedImportRow {
  date: string;
  supplierName: string;
  productName: string;
  arrivedQty: number;
  notes: string;
  isReorder: boolean;
  reorderQty?: number;
  reorderReason?: string;
}

export const parseArrivedImport = async (file: File) => {
  return new Promise<{ items: ArrivedImportRow[], errors: string[] }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const errors: string[] = [];

        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          errors.push('File Excel kosong.');
          return resolve({ items: [], errors });
        }

        const parsedData = XLSX.utils.sheet_to_json<any>(workbook.Sheets[sheetName]);
        const items: ArrivedImportRow[] = [];

        parsedData.forEach((row, index) => {
          const date = row['Tanggal (YYYY-MM-DD)'] || row['Tanggal'] || row['Date'] || '';
          const supplierName = row['Supplier'] || row['Nama Supplier'] || '';
          const productName = row['Produk'] || row['Product'] || row['Nama Produk'] || '';
          const qty = row['Qty Datang'] || row['Qty'] || row['Quantity'] || row['Jumlah Datang'] || row['Kuantitas'] || 0;
          const notes = row['Keterangan'] || row['Notes'] || row['Catatan'] || '';
          
          const rawReorder = row['Order Ulang (Ya/Tidak)'] || row['Order Ulang'] || row['Reorder'] || row['Is Reorder'] || '';
          const isReorder = typeof rawReorder === 'boolean' 
            ? rawReorder 
            : /^(ya|yes|true|1|y|✓)$/i.test(String(rawReorder).trim());

          const reorderQty = row['Qty Order Ulang'] || row['Reorder Qty'] || row['Qty Reorder'] || undefined;
          const reorderReason = row['Alasan Order Ulang'] || row['Reorder Reason'] || row['Alasan Reorder'] || '';

          if (!date || !productName) {
            errors.push(`Baris ${index + 2} dilewati: Tanggal dan Nama Produk harus diisi.`);
            return;
          }

          const parsedDate = formatExcelDate(date);

          items.push({
            date: parsedDate,
            supplierName: String(supplierName).trim(),
            productName: String(productName).trim(),
            arrivedQty: Math.max(0, Number(qty) || 0),
            notes: String(notes).trim(),
            isReorder,
            reorderQty: reorderQty ? Math.max(0, Number(reorderQty) || 0) : undefined,
            reorderReason: String(reorderReason).trim()
          });
        });

        resolve({ items, errors });
      } catch (err: any) {
        resolve({ items: [], errors: ['Gagal membaca file: ' + err.message] });
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file Excel'));
    reader.readAsArrayBuffer(file);
  });
};

export interface NearExpiredImportRow {
  productName: string;
  batch: string;
  expiredDate: string; // YYYY-MM-DD
  supplierName: string;
  quantity?: number;
  unit: string;
  notes?: string;
  status: 'pending' | 'returned' | 'disposed' | 'resolved';
  rowNumber: number;
}

export const downloadNearExpiredTemplate = async (
  existingProducts: Product[] = [],
  existingSuppliers: Supplier[] = []
) => {
  const today = new Date();
  const sampleDate1 = new Date(today.getFullYear(), today.getMonth() + 2, 15).toISOString().split('T')[0];
  const sampleDate2 = new Date(today.getFullYear(), today.getMonth() + 4, 28).toISOString().split('T')[0];

  const firstProd = existingProducts[0];
  const secondProd = existingProducts[1];
  const firstSup = firstProd ? existingSuppliers.find(s => s.id === firstProd.supplierId)?.name : undefined;
  const secondSup = secondProd ? existingSuppliers.find(s => s.id === secondProd.supplierId)?.name : undefined;

  await exportStyledExcelWorkbook('Template_Import_Expired_Dekat', [
    {
      sheetName: 'Import_Expired_Dekat',
      tableName: 'TabelTemplateExpired',
      headerColorArgb: 'FF9A3412',
      columns: [
        { header: 'Nama Produk', width: 32, align: 'left' },
        { header: 'No. Batch', width: 16, align: 'center' },
        { header: 'Tanggal Expired (YYYY-MM-DD)', width: 28, align: 'center' },
        { header: 'Perkiraan Supplier', width: 26, align: 'left' },
        { header: 'Jumlah (Qty)', width: 14, align: 'center' },
        { header: 'Satuan', width: 12, align: 'center' },
        { header: 'Status (Pending/Retur/Selesai/Pemusnahan)', width: 38, align: 'center' },
        { header: 'Catatan', width: 34, align: 'left' }
      ],
      rows: [
        [
          firstProd?.name || 'Paracetamol 500mg Box',
          'B24091A',
          sampleDate1,
          firstSup || existingSuppliers[0]?.name || 'PT Contoh Supplier',
          12,
          firstProd?.unit || 'Box',
          'Pending',
          'Prioritaskan penjualan / cek retur PBF'
        ],
        [
          secondProd?.name || 'Vitamin C 500mg Strip',
          'VC88210',
          sampleDate2,
          secondSup || existingSuppliers[0]?.name || 'CV Makmur Jaya',
          25,
          secondProd?.unit || 'Strip',
          'Pending',
          'Monitoring berkala'
        ]
      ]
    },
    {
      sheetName: 'Panduan_Pengisian',
      tableName: 'TabelPanduanExpired',
      columns: [
        { header: 'Kolom', width: 40, align: 'left' },
        { header: 'Wajib', width: 12, align: 'center' },
        { header: 'Format', width: 65, align: 'left' }
      ],
      rows: [
        ['Nama Produk', 'Ya', 'Teks nama produk (otomatis terhubung ke Master Data jika nama sama)'],
        ['No. Batch', 'Ya', 'Kode batch produk, otomatis diubah ke huruf kapital (contoh: B24091A)'],
        ['Tanggal Expired (YYYY-MM-DD)', 'Ya', 'Format YYYY-MM-DD (2026-08-15), DD/MM/YYYY, atau sel Tanggal Excel'],
        ['Perkiraan Supplier', 'Opsional', 'Nama supplier; jika dikosongkan otomatis diambil dari Master Data produk'],
        ['Jumlah (Qty)', 'Opsional', 'Angka jumlah stok (contoh: 12)'],
        ['Satuan', 'Opsional', 'Satuan unit (Pcs, Box, Strip, Botol, dll). Default mengikuti Master Data / Pcs'],
        ['Status (Pending/Retur/Selesai/Pemusnahan)', 'Opsional', 'Isi salah satu: Pending, Retur, Selesai, atau Pemusnahan (default: Pending)'],
        ['Catatan', 'Opsional', 'Rencana penanganan / keterangan tambahan']
      ]
    }
  ]);
};

const normalizeExcelHeaderKey = (key: string): string =>
  key.toLowerCase().replace(/[^a-z0-9]/g, '');

const getRowValueByAliases = (row: Record<string, any>, aliases: string[]): any => {
  const entries = Object.entries(row);
  for (const alias of aliases) {
    if (row[alias] !== undefined && row[alias] !== null && String(row[alias]).trim() !== '') {
      return row[alias];
    }
  }
  const normalizedMap = new Map<string, any>();
  for (const [k, v] of entries) {
    normalizedMap.set(normalizeExcelHeaderKey(k), v);
  }
  for (const alias of aliases) {
    const val = normalizedMap.get(normalizeExcelHeaderKey(alias));
    if (val !== undefined && val !== null && String(val).trim() !== '') {
      return val;
    }
  }
  return '';
};

const mapNearExpiredStatus = (rawStatus: any): 'pending' | 'returned' | 'disposed' | 'resolved' => {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (!s) return 'pending';
  if (s.includes('retur') || s === 'returned') return 'returned';
  if (s.includes('musnah') || s === 'disposed') return 'disposed';
  if (s.includes('selesai') || s === 'resolved' || s === 'done') return 'resolved';
  return 'pending';
};

export const parseNearExpiredImport = async (file: File) => {
  return new Promise<{ items: NearExpiredImportRow[]; errors: string[] }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const errors: string[] = [];

        const preferredSheet =
          workbook.SheetNames.find(n => n.toLowerCase().includes('expired')) ||
          workbook.SheetNames[0];

        if (!preferredSheet) {
          errors.push('File Excel kosong atau tidak memiliki sheet data.');
          return resolve({ items: [], errors });
        }

        const parsedData = XLSX.utils.sheet_to_json<Record<string, any>>(workbook.Sheets[preferredSheet], {
          defval: ''
        });

        if (parsedData.length === 0) {
          errors.push(`Sheet "${preferredSheet}" tidak memiliki baris data.`);
          return resolve({ items: [], errors });
        }

        const items: NearExpiredImportRow[] = [];

        parsedData.forEach((row, index) => {
          const rowNumber = index + 2;

          const rawProduct = getRowValueByAliases(row, [
            'Nama Produk', 'Produk', 'Product', 'Nama Barang', 'Product Name', 'Name'
          ]);
          const rawBatch = getRowValueByAliases(row, [
            'No. Batch', 'No Batch', 'Nomor Batch', 'Batch', 'Kode Batch', 'Batch Number'
          ]);
          const rawExpired = getRowValueByAliases(row, [
            'Tanggal Expired (YYYY-MM-DD)', 'Tanggal Expired', 'Tgl Expired', 'Expired Date', 'Expired', 'ED', 'Tgl ED'
          ]);
          const rawSupplier = getRowValueByAliases(row, [
            'Perkiraan Supplier', 'Supplier', 'Nama Supplier', 'Vendor', 'Pemasok'
          ]);
          const rawQty = getRowValueByAliases(row, [
            'Jumlah (Qty)', 'Jumlah', 'Qty', 'Quantity', 'Kuantitas', 'Stok'
          ]);
          const rawUnit = getRowValueByAliases(row, [
            'Satuan', 'Unit'
          ]);
          const rawStatus = getRowValueByAliases(row, [
            'Status (Pending/Retur/Selesai/Pemusnahan)', 'Status Penanganan', 'Status'
          ]);
          const rawNotes = getRowValueByAliases(row, [
            'Catatan', 'Catatan Tindakan', 'Keterangan', 'Notes', 'Rencana Aksi', 'Rencana Penanganan'
          ]);

          const productName = String(rawProduct || '').trim();
          const batch = String(rawBatch || '').trim().toUpperCase();
          const parsedExpiredDate = formatExcelDate(rawExpired);

          // Skip completely blank trailing rows
          if (!productName && !batch && !parsedExpiredDate) {
            return;
          }

          if (!productName) {
            errors.push(`Baris ${rowNumber} dilewati: Kolom "Nama Produk" kosong.`);
            return;
          }

          if (!batch) {
            errors.push(`Baris ${rowNumber} ("${productName}") dilewati: Kolom "No. Batch" wajib diisi.`);
            return;
          }

          if (!parsedExpiredDate || !/^\d{4}-\d{2}-\d{2}$/.test(parsedExpiredDate)) {
            errors.push(`Baris ${rowNumber} ("${productName}") dilewati: Format "Tanggal Expired" tidak valid (${rawExpired || 'kosong'}).`);
            return;
          }

          const [y, m, d] = parsedExpiredDate.split('-').map(Number);
          const checkDate = new Date(y, m - 1, d);
          if (
            isNaN(checkDate.getTime()) ||
            checkDate.getFullYear() !== y ||
            checkDate.getMonth() !== m - 1 ||
            checkDate.getDate() !== d
          ) {
            errors.push(`Baris ${rowNumber} ("${productName}") dilewati: Tanggal Expired "${parsedExpiredDate}" tidak valid.`);
            return;
          }

          let quantity: number | undefined = undefined;
          if (rawQty !== '' && rawQty !== null && rawQty !== undefined && String(rawQty).trim() !== '-') {
            const parsedNum = Number(String(rawQty).replace(',', '.'));
            if (!isNaN(parsedNum) && parsedNum >= 0) {
              quantity = parsedNum;
            }
          }

          items.push({
            productName,
            batch,
            expiredDate: parsedExpiredDate,
            supplierName: String(rawSupplier || '').trim(),
            quantity,
            unit: String(rawUnit || '').trim(),
            notes: String(rawNotes || '').trim() || undefined,
            status: mapNearExpiredStatus(rawStatus),
            rowNumber
          });
        });

        resolve({ items, errors });
      } catch (err: any) {
        resolve({ items: [], errors: ['Gagal membaca file Excel: ' + (err?.message || err)] });
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file Excel'));
    reader.readAsArrayBuffer(file);
  });
};


