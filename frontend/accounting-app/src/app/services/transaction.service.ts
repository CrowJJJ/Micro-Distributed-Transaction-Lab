import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Transaction } from '../models/transaction';

const FALLBACK_API = 'http://localhost:5003';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  constructor(private readonly http: HttpClient) {}

  listTransactions(baseUrl = FALLBACK_API): Observable<Transaction[]> {
    return this.http.get<Transaction[]>(`${baseUrl}/api/transactions`);
  }
}
