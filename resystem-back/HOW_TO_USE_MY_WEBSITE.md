# 📖 Usage Guide: resystem Platform

Welcome to **resystem**, the modern, elegant, and powerful restaurant management system. This guide will walk you through the core features of the platform based on your role.

---

## 🚀 Getting Started

### Accessing the API
- **Base URL**: `http://localhost:8000/api/v1` (Default)
- **Health Check**: `http://localhost:8000/` (Returns system status)
- **API Documentation**: Not yet implemented.

---

## 👤 User Roles & Permissions

# Restaurant Management System (ReSystem) - Project Guide

This system is a production-ready, multi-tenant restaurant management platform consisting of:
1.  **Backend**: Laravel API (`resystem-back`)
2.  **Dashboard**: React Admin Panel (`resystem-front`)
3.  **POS**: Electron Desktop Application (`pos-desktop`)

---

## ⚡ Quick Start

### 1. Backend (The Heart)
- Navigate to `resystem-back`.
- Run `composer install`.
- Run `php artisan migrate --seed`.
- Start server: `php artisan serve`.
- **Default Credentials**: `admin@resystem.com` / `password`.

### 2. Dashboard (The Brain)
- Navigate to `resystem-front`.
- Run `npm install`.
- Start dev: `npm run dev`.
- Access at `http://localhost:5173`.

### 3. POS (The Muscle)
- Navigate to `pos-desktop`.
- Run `npm install`.
- Start dev: `npm run dev`.
- This app communicates with the backend for real-time orders and menu updates.
- **Order Process**: Update order status from `pending` to `preparing` or `completed`.
- **View Analytics**: Access basic daily statistics.

### 4. 🍽️ Guest (Customer)
- **Digital Menu**: Browse categories and products with beautiful imagery.
- **Self-Ordering**: Add items to the cart and submit orders directly from the table.
- **Status Tracking**: Instant confirmation of order submission.

---

## 🛠️ Step-by-Step Instructions

### 1. How to Login
1. Navigate to the Login page.
2. Use credential: `admin@pizza.com` / `password` (Default Admin).
3. Click **Log In Now**. You will be redirected to your dashboard.

### 2. Managing Products (Admins)
1. Go to the **Products** section in the Sidebar.
2. **Add**: Click `Add New Product` and fill in the details (Name, Price, Category).
3. **Filter**: Use the search bar or category tags to find specific items.
4. **Edit/Delete**: Hover over a product card to see management icons.

### 3. POS Order Management (Cashiers/Admins)
1. Navigate to **Orders** (POS).
2. The **Live POS Queue** shows incoming orders in real-time.
3. Click **Process** on an order to change its status. 
4. Use the filter tabs (Pending, Kitchen, Ready) to organize your workflow.

### 4. Digital Ordering (Guests)
1. Scan the QR code (or visit `/frontend/menu`).
2. Select categories at the top to filter items.
3. Click the `+` icon on any product to add it to your order.
4. Click the floating **View Your Order** bar at the bottom.
5. Review your items and click **Confirm & Place Order**.

### 5. Inventory Tracking (Admins)
1. Open the **Inventory** page.
2. Monitor the **Status** column (Good, Low, Critical).
3. Use the progress bars to visually track stock levels against minimum requirements.

---

## 💎 Pro Tips for a Premium Experience
- **Responsiveness**: Use the system on tablets or mobile phones for the best POS/Kitchen experience.
- **Real-time**: The POS screen automatically refreshes to show new guest orders.
- **Visuals**: Add clear, attractive product descriptions to increase guest engagement on the digital menu.

---

*Need help? Contact the support team for assistance with staff setup or technical configurations.*
