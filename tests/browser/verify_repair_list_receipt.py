"""Verify Repairs list receipt placement and printing with local fixtures."""
import asyncio
import os
import subprocess
from pathlib import Path
from urllib.parse import urlsplit

from playwright.async_api import async_playwright, expect

from verify_application import CUSTOMER, REPAIR, USER

BASE = os.environ.get("CELLBANK_TEST_URL", "http://localhost:5173")
OUT = Path(os.environ.get("CELLBANK_TEST_OUTPUT", "/tmp/cellbank-repair-receipt"))
TRACKING_CODE = "abCdeFGhijklMNopqrstUVwxyz0123456789_-ABCDef"
RECEIPT_REPAIR = {**REPAIR, "trackingCode": TRACKING_CODE, "status": "AWAITING_APPROVAL"}


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            args=["--no-sandbox"],
        )
        for width, height, theme, roles in [
            (1440, 900, "light", ["ADMIN"]),
            (360, 800, "dark", ["TECHNICIAN"]),
            (390, 844, "light", ["FRONT_DESK", "TECHNICIAN"]),
        ]:
            page = await browser.new_page(
                viewport={"width": width, "height": height}, color_scheme=theme,
                has_touch=width < 650, is_mobile=width < 650,
            )
            errors, writes = [], []
            page.on("pageerror", lambda error: errors.append(str(error)))

            async def intercept(route):
                path = urlsplit(route.request.url).path
                if not path.startswith("/api/"):
                    await route.continue_()
                    return
                if route.request.method != "GET":
                    writes.append(path)
                    await route.fulfill(status=405)
                    return

                data = {
                    "/api/auth/me": {**USER, "roles": roles},
                    "/api/customers": [CUSTOMER],
                    "/api/customers/1": CUSTOMER,
                    "/api/repairs": [
                        RECEIPT_REPAIR,
                        {**REPAIR, "id": 2, "repairReference": "CB-TEST-2", "trackingCode": None},
                    ],
                    "/api/repairs/1": RECEIPT_REPAIR,
                    "/api/notifications": {"notifications": [], "unreadCount": 0},
                }
                await route.fulfill(content_type="application/json", json=data.get(path, []))

            await page.route("**/api/**", intercept)
            await page.goto(BASE + "/repairs")
            icon = page.get_by_role("button", name="Intake receipt for CB-TEST-1")
            await expect(icon).to_be_in_viewport()
            await expect(page.get_by_role("button", name="Intake receipt for CB-TEST-2")).to_be_disabled()
            status = page.locator(".repair-list-status .status-badge").first
            assert (await icon.bounding_box())["x"] >= (await status.bounding_box())["x"] + (await status.bounding_box())["width"]
            assert await page.locator(".repair-table-wrapper").evaluate("(e) => e.scrollWidth <= e.clientWidth")
            assert await page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            if width == 360:
                await page.screenshot(path=OUT / "repairs-mobile.png")
            if width < 650:
                assert (await icon.bounding_box())["height"] >= 44
                await icon.tap()
            else:
                await icon.press("Enter")
            await expect(page).to_have_url(BASE + "/repairs")
            dialog = page.get_by_role("dialog", name="Intake receipt")
            await expect(dialog.locator("code")).to_have_text(TRACKING_CODE)
            await expect(dialog.get_by_text("Local Test phone", exact=True)).to_be_visible()
            await expect(dialog.get_by_role("img", name="QR code for public repair tracking")).to_be_visible()
            if width == 1440:
                await page.evaluate("window.print = () => { window.testPrintCalled = true; }")
                await dialog.get_by_role("button", name="Print receipt").click()
                assert await page.evaluate("window.testPrintCalled")
                pdf = OUT / "receipt.pdf"
                await page.pdf(path=pdf, prefer_css_page_size=True)
                content = subprocess.check_output(["pdftotext", "-raw", str(pdf), "-"], text=True)
                assert "CB-TEST-1" in content and "RepairIntakeReceipt" in "".join(content.split())
                assert "CB-TEST-2" not in content
            await page.keyboard.press("Escape")
            await expect(dialog).to_have_count(0)
            await expect(icon).to_be_focused()
            await page.get_by_role("button", name="Open repair CB-TEST-1", exact=True).click()
            await expect(page.get_by_role("heading", name="Repair Overview")).to_be_visible()
            await expect(page.get_by_role("button", name="Intake receipt", exact=True)).to_have_count(0)
            assert not errors and not writes, (errors, writes)
            await page.context.close()
            print(f"PASS {width}px {theme} ({' + '.join(roles)})", flush=True)
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
