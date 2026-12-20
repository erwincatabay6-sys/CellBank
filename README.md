# Cellbank Repair Management System · Frontend

Cellbank is a full-stack capstone project for managing cellphone and laptop repairs. This React application gives shop staff a shared record of each repair and lets customers check its progress online with a tracking code.

Front desk staff can log a device and print an intake receipt. Technicians can review previous visits for the same device and update their assigned repairs. Administrators can use the reports to see which jobs are still open and which have outstanding balances.

## Tech stack

| Area | Technology |
| --- | --- |
| Interface | React 19, JavaScript, CSS |
| Navigation | React Router |
| Development and production builds | Vite |
| Icons and receipt QR codes | Lucide PNG masks, qrcode-generator |

## Screenshots

### Customer repair history

Staff can review a customer’s previous repairs, including the device, reported issue, and status of each job.

![Customer repair history showing completed, received, and in-progress repairs](docs/screenshots/customer-repair-history.png)

### Repair reports

Date filters let staff review intake volume, payments received, and the number of repairs at each stage.

![Repair reports with a monthly intake chart and repair counts by status](docs/screenshots/repair-reports.png)

### Financial summary

Payment status cards distinguish paid, partially paid, and unpaid repairs from jobs still awaiting an agreed price.

![Four payment status cards from the financial summary](docs/screenshots/payment-status.png)

[Backend repository](https://github.com/erwincatabay6-sys/backend-cb)
