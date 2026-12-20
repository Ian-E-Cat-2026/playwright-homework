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
  const ownerNameLinks = page.getByRole('table').getByRole('link')
  const helgaOwnersPageRow = page.getByRole('row', { name: `${helgaOwner.firstName} ${helgaOwner.lastName}` })
  const ianOwnersPageRow = page.getByRole('row', { name: `${ianOwner.firstName} ${ianOwner.lastName}` })
  const helgaOwnersPagePetRows = helgaOwnersPageRow.getByRole('row')
  const ianOwnersPagePetRows = ianOwnersPageRow.getByRole('row')
  const ownerInformationTable = page.locator('app-owner-detail').getByRole('table').first()
  const ownerInformationPetNames = page.locator('app-pet-list dt:text-is("Name") + dd')
  const sophieVisitRows = page.locator('app-pet-list', { hasText: helgaOwner.pets[0].name }).locator('app-visit-list').getByRole('row').filter({ has: page.getByRole('cell') })

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(ownerNameLinks).toHaveCount(2)

  await expect(helgaOwnersPagePetRows).toHaveCount(2)
  for (const pet of helgaOwner.pets) {
    await expect(helgaOwnersPageRow.getByRole('cell').last()).toContainText(pet.name)
  }
  await expect(ianOwnersPagePetRows).toHaveCount(5)
  for (const pet of ianOwner.pets) {
    await expect(ianOwnersPageRow.getByRole('cell').last()).toContainText(pet.name)
  }
  for (const helgaDetail of helgaDetails) {
    await expect(helgaOwnersPageRow).toContainText(helgaDetail)
  }

  await helgaOwnersPageRow.getByRole('link').click()
  await expect(page.getByRole('heading', { name: 'Owner Information' })).toBeVisible()
  await expect(ownerInformationTable.getByRole('cell')).toHaveText(helgaDetails)

  await expect(ownerInformationPetNames).toHaveCount(2)
  for (const pet of helgaOwner.pets) {
    await expect(ownerInformationPetNames.filter({ hasText: pet.name })).toHaveText(pet.name)
  }
  await expect(sophieVisitRows).toHaveCount(10)
})
