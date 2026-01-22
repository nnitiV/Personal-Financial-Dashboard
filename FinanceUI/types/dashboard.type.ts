export type WalletCreation = {
    "name": string,
    "balance": number
}
export type Wallet = {
    id: number
    name: string,
    userId: string,
    balance: number,
}
export type Category = {
    id: number,
    name: string,
    description: string,
    userId: string,
    transactionType: number,
    total: number
}
export type CategoryCreation = {
    name: string,
    description: string,
    transactionType: number
}
export type TransactionCreation = {
    categoryId: number,
    walletId: number,
    amount: number,
    walletDestinationId: number
}
export type Transaction = {
    id: number,
    categoryId: number | null,
    amount: number,
    walletId: number,
    walletDestinationId?: number | null,
    userId: string,
    date: Date,
}
export type SortConfig = {
    key: keyof Transaction | null;
    direction: 'asc' | 'desc';
};