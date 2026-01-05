import { CommonModule } from '@angular/common';
import { Component, effect, inject, signal } from '@angular/core';
import { Transaction } from './models/transaction';
import { TransactionService } from './services/transaction.service';
import { MICRO_PROPS } from './micro-props.token';

@Component({
  selector: 'accounting-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  private readonly transactionService = inject(TransactionService);
  private readonly props = inject(MICRO_PROPS, { optional: true }) ?? {};

  readonly loading = signal(false);
  readonly transactions = signal<Transaction[]>([]);
  readonly error = signal<string | null>(null);

  constructor() {
    effect(() => {
      this.loadTransactions();
    });
  }

  async loadTransactions() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const data = await this.transactionService
        .listTransactions(this.props.baseUrl)
        .toPromise();
      this.transactions.set(data ?? []);
    } catch (err) {
      this.error.set((err as Error).message);
    } finally {
      this.loading.set(false);
    }
  }
}
