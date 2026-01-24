# Personal Financial Dashboard

A full-stack financial management application designed to track wallets, categories, and transactions with a focus on data integrity and reactive user experience. Built using **React (Vite)** and **.NET 8 Web API**.

![Project Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Project Overview

This application provides a unified interface for personal finance tracking, solving common issues related to multi-wallet transfers and state synchronization. It implements a decoupled architecture where the frontend handles optimistic UI updates for responsiveness, while the backend ensures transactional consistency for all financial operations.

### Application Previews

<table align="center" border="0">
  <tr>
    <td align="center" width="48%">
      <strong>Home Screen</strong><br>
      <img src="https://github.com/user-attachments/assets/8584fa56-c606-4373-8653-9e892d50283c" width="100%" alt="Home Screen" />
    </td>
    <td align="center" width="48%">
      <strong>Dashboard Analytics</strong><br>
      <img src="https://github.com/user-attachments/assets/2869d26f-8622-4b5d-8198-61d1ac008420" width="100%" alt="Dashboard Analytics" />
    </td>
  </tr>
</table>

> **Want to see more?** [Clone the repository](#installation) and test it out yourself!

## Features

* **Wallet Management:** Create and manage multiple wallets. Balances are automatically recalculated based on transaction history.
* **Transaction Tracking:** Support for Income, Expense, and Transfer types. Transfers automatically adjust balances in both the origin and destination wallets.
* **Categorization:** Custom category management with validation to prevent duplicate entries.
* **Data Visualization:** Real-time financial overview using Chart.js to visualize income vs. expenses.
* **Responsive Design:** Fully responsive UI built with Bootstrap 5 and custom SCSS.

## Technical Architecture

### Backend: Atomic Transaction Handling
The core logic resides in the `TransactionService`. To ensure data integrity during updates or deletions, the system uses an atomic "Revert and Apply" pattern:
1.  **Snapshot:** Retrieves the current state of the transaction.
2.  **Revert:** Reverses the financial impact on the associated wallet(s) based on the snapshot.
3.  **Apply:** Calculates and applies the new impact based on the incoming DTO.
4.  **Commit:** Saves all entity changes in a single unit of work to prevent data drift.

### Frontend: Optimistic State Management
The application uses a hybrid state strategy via custom React hooks (`useTransactions`) to ensure immediate user feedback:
* **Optimistic Updates:** New or updated transactions are applied to the local state immediately, eliminating latency.
* **Dual-State Sync:** Maintains a "Master List" (all records) and a "Filtered List" (current view) to ensure that local filtering operations do not result in data inconsistencies during CRUD operations.
* **Hydration:** Local state management manually joins relational data (e.g., Category names, Wallet names) to raw transaction IDs to maintain UI consistency without redundant API calls.

### Database Security
The repository layer implements safe bulk operations using Entity Framework Core's `ExecuteUpdateAsync`. All update operations are strictly guarded by ID filters to prevent accidental bulk modifications to the ledger.

## Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Bootstrap](https://img.shields.io/badge/Bootstrap-563D7C?style=for-the-badge&logo=bootstrap&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)

* **Framework:** React 19 + Vite
* **Styling:** Bootstrap 5 (SCSS)
* **Visualization:** Chart.js
* **Notifications:** React Toastify

### Backend
![.NET](https://img.shields.io/badge/.NET-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)
![C#](https://img.shields.io/badge/C%23-239120?style=for-the-badge&logo=c-sharp&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)

* **API:** .NET 9 Web API
* **ORM:** Entity Framework Core
* **Database:** MySQL
* **Mapping:** AutoMapper

## Getting Started

### Prerequisites
* Node.js (v18 or higher)
* .NET SDK 9.0
* MySQL Server (Community Edition, Workbench, or Docker container)

### Installation

1.  **Clone the repository**
    ```bash
    git clone [https://github.com/nnitiV/Personal-Financial-Dashboard.git](https://github.com/nnitiV/Personal-Financial-Dashboard.git)
    ```

2.  **Backend Setup**
    Navigate to the server directory, restore dependencies, and apply migrations.
    ```bash
    cd server
    dotnet restore
    dotnet ef database update
    dotnet run
    ```

3.  **Frontend Setup**
    Navigate to the client directory, install dependencies, and start the development server.
    ```bash
    cd client
    npm install
    npm run dev
    ```

## Contributing

Contributions are welcome.

**Author:** nnitiV
