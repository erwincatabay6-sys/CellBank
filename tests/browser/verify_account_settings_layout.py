"""Check Account Settings workspace alignment, narrow layouts and form focus."""
import asyncio
import os
from pathlib import Path

from playwright.async_api import async_playwright, expect

from verify_mobile_staff_navigation import ACCOUNT, LONG_EMAIL, fixture, assert_no_page_overflow

BASE = os.environ.get("CELLBANK_TEST_URL", "http://localhost:5173")
OUT = Path(os.environ.get("CELLBANK_TEST_OUTPUT", "/tmp/cb-account-layout"))


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH", "/usr/bin/chromium"),
            args=["--no-sandbox"],
        )
        for width, height, theme in [(1680, 1000, "light"), (360, 800, "dark"), (390, 844, "light")]:
            page = await browser.new_page(
                viewport={"width": width, "height": height}, color_scheme=theme,
                is_mobile=width < 650, has_touch=width < 650, reduced_motion="reduce",
            )
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            account = ACCOUNT if width >= 650 else {**ACCOUNT, "roles": ["TECHNICIAN", "FRONT_DESK"], "email": LONG_EMAIL}
            await page.route("**/api/**", fixture(account))
            if width >= 650:
                await page.goto(BASE + "/reports")
                title = page.get_by_role("heading", name="Reports", exact=True)
                await expect(title).to_be_visible()
                reports_x = (await title.bounding_box())["x"]
                await page.mouse.move(0, 0)
                await page.screenshot(path=OUT / "reports-desktop.png")
                await page.get_by_role("button", name="Account Settings").click()
            else:
                await page.goto(BASE + "/account")

            heading = page.get_by_role("heading", name="Account Settings", exact=True)
            await expect(heading).to_be_visible()
            cards = page.locator(".account-settings-column > .page-content")
            await expect(cards.get_by_role("heading", level=3)).to_have_text(["Profile", "Account details", "Security"])
            for card in await cards.all():
                card_left = (await card.bounding_box())["x"]
                title_left = (await card.get_by_role("heading", level=3).bounding_box())["x"]
                assert 0 < title_left - card_left <= 24
            await expect(page.get_by_text(account["email"], exact=True)).to_have_count(1)
            await expect(page.get_by_text("Verified", exact=True)).to_be_visible()
            await expect(page.get_by_text("Managed through Administration", exact=True)).to_have_count(1)
            if width < 650:
                await expect(cards.nth(1).get_by_text("Technician / Front Desk")).to_be_visible()

            async def check_left_edge(expected_x):
                assert abs((await heading.bounding_box())["x"] - expected_x) <= 1
                for card in await cards.all():
                    box = await card.bounding_box()
                    assert abs(box["x"] - expected_x) <= 1 and box["width"] == 1000, box

            if width >= 650:
                await check_left_edge(reports_x)
                await page.mouse.move(0, 0)
                await page.screenshot(path=OUT / "account-desktop.png")
                await page.get_by_role("button", name="Collapse sidebar").click()
                await page.get_by_role("button", name="Reports", exact=True).click()
                await expect(title).to_be_visible()
                reports_collapsed_x = (await title.bounding_box())["x"]
                assert reports_collapsed_x < reports_x
                await page.get_by_role("button", name="Account Settings").click()
                await expect(heading).to_be_visible()
                await check_left_edge(reports_collapsed_x)
            elif width == 360:
                await page.screenshot(path=OUT / "account-mobile.png")

            await assert_no_page_overflow(page)
            for button_name, editor_id, field_id in [
                ("Edit name", "account-name-editor", "account-full-name"),
                ("Change password", "account-password-editor", "current-password"),
            ]:
                opener = page.get_by_role("button", name=button_name, exact=True)
                await opener.press("Enter")
                await expect(page.locator("#" + field_id)).to_be_focused()
                await assert_no_page_overflow(page)
                if width == 360 and field_id == "current-password":
                    await page.screenshot(path=OUT / "account-mobile-password.png")
                await page.locator("#" + editor_id).get_by_role("button", name="Cancel").press("Enter")
                await expect(opener).to_be_focused()
                await expect(opener).to_have_attribute("aria-expanded", "false")

            assert not errors, errors
            await page.context.close()
            print(f"PASS {width}×{height} {theme} settings layout and keyboard focus", flush=True)
        await browser.close()


if __name__ == "__main__":
    asyncio.run(main())
