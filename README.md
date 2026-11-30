# Cellbank Repair Management System · Frontend

Cellbank helps Zeeshan Cellphone Accessories in Alaminos City track cellphone and laptop repairs from intake to release. This repository contains the web interface used by front desk staff, technicians, and administrators, along with the public repair tracking page.

At intake, front desk staff record the device and reported problem and can print a receipt with a tracking code. Technicians can review a device’s previous visits and update their assigned repairs. Customers can use their code to check progress, while administrators can review repair volume, payments, and staff activity.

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
