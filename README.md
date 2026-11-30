# Cellbank Repair Management System · Frontend

Cellbank is a full-stack capstone project for managing cellphone and laptop repairs. This React application gives shop staff a shared record of each repair and lets customers check its progress online with a tracking code.

Front desk staff can log a device and print an intake receipt. Technicians can review previous visits for the same device and update their assigned repairs. Administrators can use the reports to see which jobs are still open and which have outstanding balances.

## Tech stack

| Area | Technology |
| --- | --- |
| Interface | React 19, JavaScript, CSS |
| Navigation | React Router |
| Development and production builds | Vite |
| Icons and receipt QR codes | Lucide React, qrcode-generator |

## Screenshots

**Device repair history** shows previous visits for the same device and flags recurring problems, such as a charging issue reported across three visits.

![Device history with a recurring charging issue and a table of previous repairs](tests/browser/device-details-review/device-desktop-light.png)

**Repair reports** show intake volume, status counts, and the individual jobs included in the selected period.

![Reports page showing monthly repair volume, status distribution, and filtered repair records](tests/browser/reports-review/reports-after-desktop.png)

Both screenshots use sample records from the browser tests.

[Backend repository](https://github.com/erwincatabay6-sys/backend-cb)
