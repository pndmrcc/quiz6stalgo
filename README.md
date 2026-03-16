# Tire & Alignment Services Platform

Beginner-friendly monorepo full-stack project where frontend and backend live in one repository.

## Requested Stack

- Frontend: React + Redux (actions/reducers/constants) + React Router
- Backend: Django + Django REST Framework + JWT Authentication
- Payments: PayPal multi-merchant flow

## Folder Structure

- `frontend/` : React app (run with `npm start`)
- `backend/` : Django API

## Features

- Browse tire and wheel alignment services
- View service details
- Register/Login with JWT auth
- New account role is automatically `USER`
- `USER` can apply to become `SELLER`
- `ADMIN` reviews applications and approves/rejects
- Approved `SELLER` can create and manage services
- User can pay through PayPal
- Multi-merchant support: each seller sets `paypal_merchant_id`

## Role Summary

- `USER`
  - Browse services
  - Submit seller application
  - Buy services
- `SELLER`
  - Add PayPal merchant ID
  - Create and manage own services
- `ADMIN`
  - View users
  - Review seller applications
  - Manage services like a seller

## Backend Setup (Django)

1. Open backend folder:

```bash
cd backend
```

2. Install dependencies:

```bash
"../.venv/Scripts/python.exe" -m pip install -r requirements.txt
```

3. Configure env values:

```bash
copy .env.example .env
```

4. Run migrations:

```bash
"../.venv/Scripts/python.exe" manage.py migrate
```

5. Start backend server:

```bash
"../.venv/Scripts/python.exe" manage.py runserver
```

Backend URL: http://localhost:8000

## Frontend Setup (React)

1. Open frontend folder:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

3. Start frontend:

```bash
npm start
```

Frontend URL: http://localhost:3000

This frontend is configured with `react-scripts`, not Vite.

## PayPal Multi-Merchant Notes

- Platform credentials go in backend `.env`:
  - `PAYPAL_CLIENT_ID`
  - `PAYPAL_CLIENT_SECRET`
- Seller payout target is `paypal_merchant_id` on each seller profile.
- Buyer creates order for a specific service.
- Backend creates PayPal order with `payee.merchant_id = seller.paypal_merchant_id`.

## Main API Endpoints

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET /api/auth/me/`
- `PATCH /api/auth/me/`
- `GET /api/services/`
- `POST /api/services/`
- `GET /api/services/mine/`
- `GET /api/services/<id>/`
- `DELETE /api/services/<id>/manage/`
- `POST /api/applications/seller/`
- `GET /api/applications/me/`
- `GET /api/admin/users/`
- `GET /api/admin/seller-applications/`
- `PATCH /api/admin/seller-applications/<id>/`
- `GET /api/payments/config/`
- `POST /api/payments/create-order/`
- `POST /api/payments/capture-order/`
