import { Component } from '@angular/core';
import { CommonService } from '../shared/common.service';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-bill-add-edit',
  templateUrl: './bill-add-edit.component.html',
  styleUrl: './bill-add-edit.component.scss'
})
export class BillAddEditComponent {
  // Form fields
  patientName: string = '';
  invoiceNumber: string = '';
  billType: string = '';
  billAmount: string = '';
  billDate: string = '';
  mainData: any = null;
  id: string | null = null;
  private routeSub: Subscription = new Subscription();
  displayModal: boolean = false;

  constructor(private commonService: CommonService, private route: ActivatedRoute) {}
  ngOnInit(): void {
    // Load all bills to find the one we want to edit (for demo purposes)
      this.routeSub = this.route.paramMap.subscribe((params: ParamMap) => {
      // first try route param
      let id = params.get('id');
      // fallback to navigation state (if you used router.navigate(['/bill'], { state: { id } }))
      if (!id && history && (history.state && (history.state as any).id)) {
        id = (history.state as any).id;
      }
      if (id) {
        console.log('Loaded id:', id);
        this.id = id;
        this.getBills(id);
        // TODO: call service to load bill by id and populate fields:
        // this.commonService.getBillById(id).subscribe(b => { this.patientName = b.patientName; ... });
      }
    });
  }
  ngOnDestroy() {
    this.routeSub.unsubscribe(); // Prevents memory leaks
  }
  getBills(id: string): void {
  this.commonService.getBills().subscribe({
      next: (data) => {
       this.mainData = data;
       this.mainData.forEach((b: any) => {
          if (b._id === id) {
            this.patientName = b.patientName;
            this.invoiceNumber = b.invoiceNumber;
            this.billType = b.billType;
            this.billAmount = b.billAmount;
            this.billDate = b.billDate;
          }
        });
      },
      error: (err) => {
        //this.error = this.(err);
        
      }
    });
  }
  editBill(): void {
    // This method can be used to load existing bill data for editing.
    // You can fetch the bill by ID and populate the form fields.
  }
  onSubmit(): void {
    const billData = {
      patientName: this.patientName,
      invoiceNumber: this.invoiceNumber,
      billType: this.billType,
      billAmount: this.billAmount,
      billDate: this.billDate,
      ...(this.id ? { _id: this.id } : {}) // include _id only if we have an id (for update)
    };
    if(this.id) {
      this.commonService.updateDocument(billData).subscribe({
      next: (response) => {
        console.log('Bill updated successfully:', response);
      },
      error: (error) => {
        console.error('Error updating bill:', error);
      }
    });
    } else {
      this.commonService.createDocument(billData).subscribe({
      next: (response) => {
        this.displayModal = true;
        console.log('Bill created successfully:', response);
      },
      error: (error) => {
        console.error('Error creating bill:', error);
      }
    });
  }
}
backToList(): void {
  
  // Navigate back to the client details list (you can use Angular Router for this)
  window.history.back(); // simple way to go back, or use this.router.navigate(['/client-details']);  
}
}