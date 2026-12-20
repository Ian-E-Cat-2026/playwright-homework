import { test, expect } from '@playwright/test';
import sharonSpecialties from '../test-data/sharon-specialties.json'

test('Intercept API response', async ({ page }) => {
  await page.route('*/**/api/vets', async route => {
    const response = await route.fetch()
    const responseJSON = await response.json()
    for (const vet of responseJSON) {
      if (vet.firstName === 'Sharon' && vet.lastName === 'Jenkins') {
        vet.specialties = sharonSpecialties
      }
    }
    await route.fulfill({ json: responseJSON })
  })

  const sharonSpecialtiesCell = page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('cell').nth(1)

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  for (const specialty of sharonSpecialties) {
    await expect(sharonSpecialtiesCell).toContainText(specialty.name)
  }
})
