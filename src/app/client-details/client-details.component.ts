import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CommonService } from '../shared/common.service';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GridApi, GridReadyEvent, RowNode } from 'ag-grid-community';
import { Router } from '@angular/router';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; 
// Simple Client model — extend with real fields as needed


@Component({
  selector: 'app-client-details',
  templateUrl: './client-details.component.html',
  styleUrls: ['./client-details.component.scss']
})
export class ClientDetailsComponent implements OnInit {
  // variables
  rowData: any[] = [];
  defaultColDef = {
    sortable: true,
    filter: true,
    resizable: true,
  };
   
  columnDefs: ColDef[] = [
    {
      headerName: 'Sr. No.',
      valueGetter: (params) => {
        const idx = params.node?.rowIndex;
        return typeof idx === 'number' ? idx + 1 : null;
      },
      minWidth: 30,
      maxWidth: 50,
      sortable: false,
      filter: false,
      resizable: true
    },
    { headerName: 'Invoice Number', field: 'invoiceNumber', minWidth: 100 },
    { headerName: 'Bill Amount', field: 'billAmount', minWidth: 200 },
    { headerName: 'Bill Date', field: 'billDate', minWidth: 250 },
    { headerName: 'Bill Type', field: 'billType', minWidth: 150 },
    { headerName: 'Patient Name', field: 'patientName', minWidth: 200 }
    
  ];
  loading = false;
  error: string | null = null;

  // store grid API when grid is ready
  gridApi: GridApi | null = null;

  onGridReady(params: GridReadyEvent): void {
    this.gridApi = params.api;
  }
  
  // If you have a ClientService, inject it instead of HttpClient.
  constructor(private http: HttpClient, private commonService: CommonService, private router: Router) {}

  ngOnInit(): void {
    //this.all();
    this.getPatients();
  }
  
  getPatients(): void {
    this.loading = true;
    this.error = null;

    this.commonService.getBills().subscribe({
      next: (data) => {
        const formatDate = (val: any): string => {
          if (val == null) return '';
          const d = new Date(val);
          if (isNaN(d.getTime())) return String(val);
          const dd = String(d.getDate()).padStart(2, '0');
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const yyyy = d.getFullYear();
          return `${dd}-${mm}-${yyyy}`;
        };
        this.rowData = Array.isArray(data)
          ? data.map((item: any) => ({ ...item, billDate: formatDate(item.billDate) }))
          : [];
        this.loading = false;
      },
      error: (err) => {
        //this.error = this.(err);
        this.loading = false;
      }
    });
  }
createClient(): void {
  this.router.navigate(['/bill']);
    // Implement client creation logic here, e.g., navigate to a form for creating a new client.
  }
  editClient(): void {
    if (!this.gridApi) { return; }
    const selectedNodes = this.gridApi.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) { return; }
    const id = selectedNodes[0].data._id;
    // pass id as URL segment
    this.router.navigate(['/bill', id]);
    // Implement client editing logic here, e.g., open a form pre-filled with client data.
  }

  deleteClient(): void {
    this.clickMethod('this bill');
     if (!this.gridApi) { return; }
    const selectedNodes = this.gridApi.getSelectedNodes();
    if (!selectedNodes || selectedNodes.length === 0) { return; }
    const id = selectedNodes[0].data._id;
    // pass id as URL segment
    this.commonService.deleteBill(id).subscribe({
      next: () => {
        this.getPatients(); // Refresh the list after deletion
      },
      error: (err) => {
        // Handle error, e.g., show a notification
      }
    });   
    // Implement client deletion logic here, e.g., show a confirmation dialog and call a delete API.
  }
  downloadPdf() {
    const filteredRowData: any[] = [];
    if (this.gridApi) {
      this.gridApi.forEachNodeAfterFilter((node: RowNode) => {
        filteredRowData.push(node.data);
      });
    }
    console.log('Filtered Row Data:', filteredRowData);
    const doc = new jsPDF();
    // add title and today's date at the top of the PDF
    doc.setFontSize(18);
    
    // avoid calling setFont with style to prevent TypeScript issues with typings;
    // emulate a subtitle by increasing font size slightly
    doc.setFontSize(12);
    doc.text(`Patient Name : ${filteredRowData[0]?.patientName || ''}`, 14, 26);

    doc.setFontSize(11);
    const today = new Date();
    doc.text(`Date: ${today.toLocaleDateString()}`, 14, 32);
    const total = filteredRowData.reduce((sum, item) => sum + (Number(item.billAmount) || 0), 0);
    const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(total);
    doc.text(`Total Bill Amount: ${formatted}`, 14, 38);
    // leave space so autoTable doesn't overlap the header/title
    // pass this variable to autoTable calls as `startY: tableStartY`
    const tableStartY = 50;
    // build headers from columnDefs
    const headers = this.columnDefs.map(col => col.headerName || col.field || '');

    // build rows from rowData
    const body = (filteredRowData || [])
      .filter((r: any) => {
      const billType = r?.billType;
      return typeof billType === 'string'
        ? billType.trim().toLowerCase() === 'medical'
        : billType === 'Medical';
      })
      .map((r: any, idx: number) =>
      this.columnDefs.map(col => {
        // fill Sr. No. based on current position in this filtered list
        if (col.headerName === 'Sr. No.') {
        return idx + 1;
        }
        const field = col.field as string | undefined;
        return field ? (r[field] ?? '') : '';
      })
      );
      const pathology = (filteredRowData || [])
      .filter((r: any) => {
      const billType = r?.billType;
      return typeof billType === 'string'
        ? billType.trim().toLowerCase() === 'pathology'
        : billType === 'Pathology';
      })
      .map((r: any, idx: number) =>
      this.columnDefs.map(col => {
        if (col.headerName === 'Sr. No.') {
        return idx + 1;
        }
        const field = col.field as string ;
        return r ? (r[field] ?? '') : '';
      })
      );
      const Hospital = (filteredRowData || [])
      .filter((r: any) => {
      const billType = r?.billType;
      return typeof billType === 'string'
        ? billType.trim().toLowerCase() === 'hospital'
        : billType === 'Hospital';
      })
      .map((r: any, idx: number) =>
      this.columnDefs.map(col => {
        if (col.headerName === 'Sr. No.') {
        return idx + 1;
        }
        const field = col.field as string;
        return r ? (r[field] ?? '') : '';
      })
      );
    // use the autoTable function (not doc.autoTable)
    autoTable(doc, {
      startY: tableStartY,
      head: [headers],
      body: body,
      theme: 'striped',
      styles: { fontSize: 10, cellPadding: 2 }
    });

    // compute sum of "Bill Amount" for the displayed 'body' rows and print it as INR below the table
    const billColIndex = this.columnDefs.findIndex(c => c.headerName === 'Bill Amount');
    if (billColIndex >= 0) {
      const sum = (body || []).reduce((acc, row) => {
      const val = row[billColIndex];
      const num = typeof val === 'number' ? val : Number(String(val).replace(/[^0-9.-]+/g, '')) || 0;
      return acc + num;
      }, 0);
      const formatted = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(sum);
      const finalY = (doc as any).lastAutoTable?.finalY || tableStartY;
      doc.setFontSize(11);
      doc.text(`Total (Medical): ${formatted}`, 12, finalY + 4);
    }
    const prevFinalY = (doc as any).lastAutoTable?.finalY || tableStartY;
    autoTable(doc, {
      startY: prevFinalY + 8,
      head: [headers],
      body: pathology,
      theme: 'striped',
      styles: { fontSize: 10 }
    });

    // compute sum of "Bill Amount" for the pathology rows and print it below the pathology table
    const billColIndexPath = this.columnDefs.findIndex(c => c.headerName === 'Bill Amount');
    if (billColIndexPath >= 0) {
      const sumPath = (pathology || []).reduce((acc, row) => {
      const val = row[billColIndexPath];
      const num = typeof val === 'number' ? val : Number(String(val).replace(/[^0-9.-]+/g, '')) || 0;
      return acc + num;
      }, 0);
      const formattedPath = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(sumPath);
      const finalYPath = (doc as any).lastAutoTable?.finalY || (prevFinalY + 8);
      doc.setFontSize(11);
      doc.text(`Total (Pathology): ${formattedPath}`, 12, finalYPath + 6);
    }
    const finalYPath = (doc as any).lastAutoTable?.finalY || (prevFinalY + 8);
    autoTable(doc, {
      startY: (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : (finalYPath + 8),
      head: [headers],
      body: Hospital,
      theme: 'striped',
      styles: { fontSize: 10 }
    });

    // compute sum of "Bill Amount" for the Hospital rows and print it below the hospital table
    const billColIndexHosp = this.columnDefs.findIndex(c => c.headerName === 'Bill Amount');
    if (billColIndexHosp >= 0) {
      const sumHosp = (Hospital || []).reduce((acc, row) => {
        const val = row[billColIndexHosp];
        const num = typeof val === 'number' ? val : Number(String(val).replace(/[^0-9.-]+/g, '')) || 0;
        return acc + num;
      }, 0);
      const formattedHosp = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(sumHosp);
      const finalYHosp = (doc as any).lastAutoTable?.finalY || (finalYPath + 8);
      doc.setFontSize(11);
      doc.text(`Total (Hospital): ${formattedHosp}`, 12, finalYHosp + 6);
    }

    doc.save(filteredRowData[0].patientName + '_bills.pdf');
  }
  clickMethod(name: string):void {
  if(window.confirm("Are you sure you want to delete " + name + "?")) {
    // Do nothing if user clicks "OK"
  } else {
    // Prevent deletion if user clicks "Cancel"
    throw new Error("Deletion cancelled by user.");
    return;
  }
}
}
