import { Routes } from '@angular/router';
import { ClientDetailsComponent } from './client-details/client-details.component';
import { BillAddEditComponent } from './bill-add-edit/bill-add-edit.component';

export const routes: Routes = [];
const appRoutes: Routes = [
  { path: '', redirectTo: 'client-details', pathMatch: 'full' },
  { path: 'client-details', component: ClientDetailsComponent },
  { path: 'bill/:id', component: BillAddEditComponent },
  { path: '**', redirectTo: 'client-details' }
];
