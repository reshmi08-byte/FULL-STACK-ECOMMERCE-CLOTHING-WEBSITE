import { test, expect, chromium } from '@playwright/test';

(async () => {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    // Listen for console logs
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.type(), msg.text()));
    
    // Listen for page errors
    page.on('pageerror', error => console.error('BROWSER ERROR:', error.message));

    console.log('Navigating to http://localhost:5173/checkout...');
    await page.goto('http://localhost:5173/checkout');
    await page.waitForTimeout(3000); // give React time to crash
    await browser.close();
})();
