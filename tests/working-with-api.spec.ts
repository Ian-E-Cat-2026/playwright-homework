import { test, expect } from '@playwright/test';
import owners from '../test-data/owners.json'
import ownerInformation from '../test-data/owner-information.json'

test('mocking API request', async ({ page }) => {
  await page.route('*/**/api/owners', async route => {
    await route.fulfill({ json: owners })
  })
  await page.route('*/**/api/owners/*', async route => {
    await route.fulfill({ json: ownerInformation })
  })

  const helgaOwner = owners[0]
  const ianOwner = owners[1]
  const helgaDetails = [`${helgaOwner.firstName} ${helgaOwner.lastName}`, helgaOwner.address, helgaOwner.city, helgaOwner.telephone]
  const helgaOwnersPageRow = page.getByRole('row', { name: `${helgaOwner.firstName} ${helgaOwner.lastName}` })
  const ianOwnersPageRow = page.getByRole('row', { name: `${ianOwner.firstName} ${ianOwner.lastName}` })
  const sophieVisitRows = page.locator('app-pet-list', { hasText: helgaOwner.pets[0].name }).locator('app-visit-list table > tr')

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(page.locator('.ownerFullName')).toHaveCount(2)

  await expect(helgaOwnersPageRow.getByRole('row')).toHaveCount(2)
  for (const pet of helgaOwner.pets) {
    await expect(helgaOwnersPageRow.getByRole('cell').last()).toContainText(pet.name)
  }
  await expect(ianOwnersPageRow.getByRole('row')).toHaveCount(5)
  for (const pet of ianOwner.pets) {
    await expect(ianOwnersPageRow.getByRole('cell').last()).toContainText(pet.name)
  }
  for (const helgaDetail of helgaDetails) {
    await expect(helgaOwnersPageRow).toContainText(helgaDetail)
  }

  await helgaOwnersPageRow.getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible()
  await expect(page.locator('app-owner-detail').getByRole('table').first().getByRole('cell')).toHaveText(helgaDetails)

  await expect(page.locator('app-pet-list dt:text-is("Name") + dd')).toHaveText(helgaOwner.pets.map(pet => pet.name))
  await expect(sophieVisitRows).toHaveCount(10)
})
