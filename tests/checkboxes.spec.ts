import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(page.getByRole('heading')).toHaveText('Veterinarians')
})

test('Validate selected specialties', async ({ page }) => {
  const specialtiesDropdown = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Helen Leary' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesDropdown).toHaveText('radiology')
  await specialtiesDropdown.click()
  await expect(page.getByRole('checkbox', { name: 'radiology' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'dentistry' })).not.toBeChecked()

  await page.getByRole('checkbox', { name: 'surgery' }).check()
  await page.getByRole('checkbox', { name: 'radiology' }).uncheck()
  await expect(specialtiesDropdown).toHaveText('surgery')

  await page.getByRole('checkbox', { name: 'dentistry' }).check()
  await expect(specialtiesDropdown).toHaveText('surgery, dentistry')
})

test('Select all specialties', async ({ page }) => {
  const specialtiesDropdown = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesDropdown).toHaveText('surgery')
  await specialtiesDropdown.click()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).toBeChecked()

  for (const specialtyCheckbox of await page.getByRole('checkbox').all()) {
    await specialtyCheckbox.check()
    await expect(specialtyCheckbox).toBeChecked()
  }
  await expect(specialtiesDropdown).toHaveText('surgery, radiology, dentistry')
})

test('Unselect all specialties', async ({ page }) => {
  const specialtiesDropdown = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Linda Douglas' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesDropdown).toHaveText(/^(dentistry, surgery|surgery, dentistry)$/)
  await specialtiesDropdown.click()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).toBeChecked()

  for (const specialtyCheckbox of await page.getByRole('checkbox').all()) {
    await specialtyCheckbox.uncheck()
    await expect(specialtyCheckbox).not.toBeChecked()
  }
  await expect(specialtiesDropdown).toBeEmpty()
})
