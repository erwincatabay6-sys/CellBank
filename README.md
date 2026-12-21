# Cellbank Repair Management System · Frontend

Cellbank is a full-stack capstone project for managing cellphone and laptop repairs. This React application gives shop staff a shared record of each repair and lets customers check its progress online with a tracking code.

![Cellbank landing page with Track Your Repair, Staff Sign In, and three steps for checking a repair](docs/screenshots/landing.png)

Front desk staff can log a device and print an intake receipt. Technicians can review previous visits for the same device and update their assigned repairs. Administrators can use the reports to see which jobs are still open and which have outstanding balances.

## Tech stack

| Area | Technology |
| --- | --- |
| Interface | React 19, JavaScript, CSS |
| Navigation | React Router |
| Development and production builds | Vite |
| Icons and receipt QR codes | Lucide PNG masks, qrcode-generator |

## Staff workspace

The screenshots below use sample customer and repair records.

### Customer repair history

Staff can switch between a customer's registered devices and repair history. Selecting a repair opens its workspace.

![Customer details in dark mode with five repairs across three devices, including one in progress and one ready for release](docs/screenshots/customer-history-dark.png)

### Repair reports

Administrators can select a date range to see how many repairs came in each month and how many are still open.

![Reports in light mode showing January through June repair volume, payments received, and a breakdown by status](docs/screenshots/reports-overview-light.png)

### Financial records

The financial summary shows payments received and outstanding balances. Selecting a day on the Repair Profit chart shows the repairs completed that day, with the technician, agreed price, parts cost, and profit for each job.

![Financial records in dark mode with monthly payments, daily profit, and two completed repairs totaling ₱3,600 in profit](docs/screenshots/financial-records-dark.png)

[Backend repository](https://github.com/erwincatabay6-sys/backend-cb)
