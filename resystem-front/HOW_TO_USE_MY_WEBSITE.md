# How to Use Your ReSystem Website

Welcome to the enhanced **ReSystem Restaurant Management POS**! This guide will help you navigate the system as it stands in its current functional state.

---

## 📍 Areas of the Application

### 1. Marketing Website (`/`)
- Browse the landing page, features, and pricing sections. 
- Use the **Contact** page to see the static communication form.

### 2. Management Dashboard (`/dashboard`)
- **Overview:** View high-level metrics and sales trends.
- **Manage Data:** Go to **Products**, **Categories**, or **Employees** to add, edit, or delete items. Your changes are saved in your browser's local storage.
- **Permissions:** Visit **Roles** to see how different staff levels access different parts of the system.
- **Analytics:** The **Reports** page shows interactive charts of your simulated sales data.
- **Customization:** Go to **Settings** > **Appearance** to toggle between Light and Dark modes.

### 3. Customer Menu / User POS (`/menu`)
- This is what your customers see when they scan a QR code at their table.
- Browse categories, add items to the cart, and view the order summary in the premium drawer.

---

## ⚡ Technical Quick Start

### Development
1. Run `npm run dev` to start the local development server.
2. Navigate to `http://localhost:5173`.

### Production Build
1. Run `npm run build` to generate the production-ready files in the `/dist` directory.
2. These files can be served by any static web server or integrated into your Laravel output.

---

## 🔐 Authentication Note
The current implementation has a **Frontend Shell** for Login/Register. While functional in UI, real user data requires a Laravel backend connection.

---

## 🆘 Support & Extensions
To expand this project further, you can modify `src/app/lib/api.ts` to connect to your real API endpoints. The components are designed to handle async data loading states automatically.
