export interface Transaction {
  id: string;
  transactionId: string;
  amount: number;
  description: string;
  status: string;
  updatedAt?: string;
}
