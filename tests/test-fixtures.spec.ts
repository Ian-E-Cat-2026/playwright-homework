import { test, expect, petClinicApiUrl } from '../fixtures/owner-fixture'

test('Test with fixture', async ({ page, request, testOwner }) => {
  const ownerPetSections = page.locator('app-pet-list')
  const bramblePetSection = ownerPetSections.filter({ hasText: testOwner.pet.name })
  const brambleVisitRows = bramblePetSection.locator('app-visit-list').getByRole('row').filter({ has: page.getByRole('cell') })

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await page.getByRole('link', { name: `${testOwner.firstName} ${testOwner.lastName}` }).click()
  await expect(ownerPetSections).toHaveCount(1)
  await expect(brambleVisitRows).toHaveCount(1)
  await expect(brambleVisitRows.getByRole('cell').first()).toHaveText(testOwner.visit.date)
  await expect(brambleVisitRows.getByRole('cell').nth(1)).toHaveText(testOwner.visit.description)

  const deleteVisitResponse = page.waitForResponse('**/api/visits/*')
  await brambleVisitRows.getByRole('button', { name: 'Delete Visit' }).click()
  expect((await deleteVisitResponse).status()).toEqual(204)
  await expect(brambleVisitRows).toHaveCount(0)

  const getOwnerAfterVisitDeleteResponse = await request.get(`${petClinicApiUrl}/owners/${testOwner.id}`)
  expect(getOwnerAfterVisitDeleteResponse.status()).toEqual(200)
  const getOwnerAfterVisitDeleteResponseJSON = await getOwnerAfterVisitDeleteResponse.json()
  expect(getOwnerAfterVisitDeleteResponseJSON.pets[0].visits).toEqual([])

  const deletePetResponse = page.waitForResponse('**/api/pets/*')
  await bramblePetSection.getByRole('button', { name: 'Delete Pet' }).click()
  expect((await deletePetResponse).status()).toEqual(204)
  await expect(bramblePetSection).toHaveCount(0)

  const getOwnerAfterPetDeleteResponse = await request.get(`${petClinicApiUrl}/owners/${testOwner.id}`)
  expect(getOwnerAfterPetDeleteResponse.status()).toEqual(200)
  const getOwnerAfterPetDeleteResponseJSON = await getOwnerAfterPetDeleteResponse.json()
  expect(getOwnerAfterPetDeleteResponseJSON.pets).toEqual([])
})
