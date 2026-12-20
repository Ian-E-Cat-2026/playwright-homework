import { test, expect } from '@playwright/test';

test('visual testing', async ({ page }) => {
  const addOwnerButton = page.getByRole('button', { name: 'Add Owner' })

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Add New' }).click()
  await expect(page.getByRole('heading')).toHaveText('New Owner')
  await expect(addOwnerButton).toHaveScreenshot('add-owner-inactive.png')

  await page.getByRole('textbox', { name: 'First Name' }).fill('Rosalind')
  await page.getByRole('textbox', { name: 'Last Name' }).fill('Achterberg')
  await page.getByRole('textbox', { name: 'Address' }).fill('3 Lantern Court')
  await page.getByRole('textbox', { name: 'City' }).fill('Marshfield')
  await page.getByRole('textbox', { name: 'Telephone' }).fill('6085550733')
  await expect(addOwnerButton).toHaveScreenshot('add-owner-active.png')
})
