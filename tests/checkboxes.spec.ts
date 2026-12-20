import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(page.getByRole('heading')).toHaveText('Veterinarians')
})

test('Validate selected specialties', async ({ page }) => {
  const specialtiesSelector = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Helen Leary' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesSelector).toHaveText('radiology')
  await specialtiesSelector.click()
  await expect(page.getByRole('checkbox', { name: 'radiology' })).toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).not.toBeChecked()
  await expect(page.getByRole('checkbox', { name: 'dentistry' })).not.toBeChecked()

  await page.getByRole('checkbox', { name: 'surgery' }).check()
  await page.getByRole('checkbox', { name: 'radiology' }).uncheck()
  await expect(specialtiesSelector).toHaveText('surgery')

  await page.getByRole('checkbox', { name: 'dentistry' }).check()
  await expect(specialtiesSelector).toHaveText('surgery, dentistry')
})

test('Select all specialties', async ({ page }) => {
  const specialtiesSelector = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesSelector).toHaveText('surgery')
  await specialtiesSelector.click()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).toBeChecked()

  const allSpecialties: string[] = []
  for (const specialtyCheckbox of await page.getByRole('checkbox').all()) {
    await specialtyCheckbox.check()
    await expect(specialtyCheckbox).toBeChecked()
    allSpecialties.push((await specialtyCheckbox.getAttribute('id'))!)
  }

  for (const specialty of allSpecialties) {
    await expect(specialtiesSelector).toContainText(specialty)
  }
})

test('Unselect all specialties', async ({ page }) => {
  const specialtiesSelector = page.locator('.selected-specialties')

  await page.getByRole('row', { name: 'Linda Douglas' }).getByRole('button', { name: 'Edit Vet' }).click()
  await expect(specialtiesSelector).toHaveText(/^(dentistry, surgery|surgery, dentistry)$/)
  await specialtiesSelector.click()
  await expect(page.getByRole('checkbox', { name: 'surgery' })).toBeChecked()

  for (const specialtyCheckbox of await page.getByRole('checkbox').all()) {
    await specialtyCheckbox.uncheck()
    await expect(specialtyCheckbox).not.toBeChecked()
  }
  await expect(specialtiesSelector).toBeEmpty()
})
