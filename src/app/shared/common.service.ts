import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
@Injectable({
    providedIn: 'root'
})
export class CommonService {
    // baseUrl should point to your backend (set in environment.ts)
    private baseUrl: string = 'https://medical-app-whl6.onrender.com/api';

    constructor(private http: HttpClient) {}

    /**
     * Update a document in MongoDB via backend POST endpoint.
     * - collection: name of the collection (or route) the backend expects
     * - id: identifier of the document to update
     * - update: partial object with fields to update (or any payload your backend expects)
     *
     * Example backend expected payload:
     * { id: '...', update: { fieldA: 'newValue' } }
     */
    updateDocument(req: any): Observable<any> {
        const url = `${this.baseUrl}/billsUpdate`; // adjust route to match your backend
        //const body = { id, update };
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

        return this.http.patch<any>(url, req, { headers }).pipe(
            catchError(this.handleError)
        );
    }
    createDocument(req: any): Observable<any> {
        const url = `${this.baseUrl}/billsInsert`; // adjust route to match your backend
        //const body = { id, update };
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

        return this.http.post<any>(url, req, { headers }).pipe(
            catchError(this.handleError)
        );
    }
    deleteBill(id: string): Observable<any> {
        const url = `${this.baseUrl}/billsDelete/${id}`; // adjust route to match your backend
        return this.http.delete<any>(url).pipe(
            catchError(this.handleError)
        );
    }       

    private handleError(error: any) {
        // minimal error normalization — adapt as needed
        const err = error?.error || error?.message || error;
        return throwError(() => err);
    }
    getBills(): Observable<any> {
        const url = `${this.baseUrl}/getBills`; // adjust route to match your backend
        return this.http.get<any>(url).pipe(
            catchError(this.handleError)
        );
    }
    getPassBills(): Observable<any> {
        const url = `${this.baseUrl}/getPassBills`; // adjust route to match your backend
        return this.http.get<any>(url).pipe(
            catchError(this.handleError)
        );
    }
}