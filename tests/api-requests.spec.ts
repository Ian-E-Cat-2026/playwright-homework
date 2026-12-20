import { test, expect } from '@playwright/test';

const petClinicApiUrl = 'https://petclinic-api.bondaracademy.com/petclinic/api'

test('Validation of delete specialty', async ({ page, request }) => {
  const apiTestingExpertRow = page.getByRole('row', { name: 'api testing expert' })

  const createSpecialtyResponse = await request.post(`${petClinicApiUrl}/specialties`, {
    data: { name: 'api testing expert' }
  })
  expect(createSpecialtyResponse.status()).toEqual(201)

  await page.goto('/')
  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await expect(page.getByRole('textbox').last()).toHaveValue('api testing expert')

  const deleteSpecialtyResponse = page.waitForResponse('**/api/specialties/*')
  await apiTestingExpertRow.getByRole('button', { name: 'Delete' }).click()
  expect((await deleteSpecialtyResponse).status()).toEqual(204)
  await expect(apiTestingExpertRow).toHaveCount(0)
})

test('Add and delete veterinarian', async ({ page, request }) => {
  const newVetRow = page.getByRole('row', { name: 'Nora Lindqvist' })
  const newVetSpecialtiesCell = newVetRow.getByRole('cell').nth(1)
  const specialtiesDropdown = page.locator('.dropdown-display')

  const createNewVetResponse = await request.post(`${petClinicApiUrl}/vets`, {
    data: { firstName: 'Nora', lastName: 'Lindqvist', specialties: [] }
  })
  expect(createNewVetResponse.status()).toEqual(201)
  const createNewVetResponseJSON = await createNewVetResponse.json()
  const newVetId = createNewVetResponseJSON.id

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(newVetRow).toBeVisible()
  await expect(newVetSpecialtiesCell).toBeEmpty()

  await newVetRow.getByRole('button', { name: 'Edit Vet' }).click()
  await specialtiesDropdown.click()
  await page.getByRole('checkbox', { name: 'dentistry' }).check()
  await specialtiesDropdown.click()
  await page.getByRole('button', { name: 'Save Vet' }).click()
  await expect(newVetSpecialtiesCell).toHaveText('dentistry')

  const deleteVetResponse = await request.delete(`${petClinicApiUrl}/vets/${newVetId}`)
  expect(deleteVetResponse.status()).toEqual(204)

  const getVetsResponse = await request.get(`${petClinicApiUrl}/vets`)
  expect(getVetsResponse.status()).toEqual(200)
  const getVetsResponseJSON = await getVetsResponse.json()
  const vetIds: number[] = []
  for (const vet of getVetsResponseJSON) {
    vetIds.push(vet.id)
  }
  expect(vetIds).not.toContain(newVetId)
})

test('New specialty is displayed', async ({ page, request }) => {
  const newVetRow = page.getByRole('row', { name: 'Elias Brandt' })
  const newVetSpecialtiesCell = newVetRow.getByRole('cell').nth(1)
  const specialtiesDropdown = page.locator('.dropdown-display')

  const createSpecialtyResponse = await request.post(`${petClinicApiUrl}/specialties`, {
    data: { name: 'api testing ninja' }
  })
  expect(createSpecialtyResponse.status()).toEqual(201)
  const createSpecialtyResponseJSON = await createSpecialtyResponse.json()

  const getSpecialtiesResponse = await request.get(`${petClinicApiUrl}/specialties`)
  expect(getSpecialtiesResponse.status()).toEqual(200)
  const getSpecialtiesResponseJSON = await getSpecialtiesResponse.json()
  let surgerySpecialty
  for (const specialty of getSpecialtiesResponseJSON) {
    if (specialty.name === 'surgery') {
      surgerySpecialty = specialty
    }
  }

  const createNewVetResponse = await request.post(`${petClinicApiUrl}/vets`, {
    data: { firstName: 'Elias', lastName: 'Brandt', specialties: [surgerySpecialty] }
  })
  expect(createNewVetResponse.status()).toEqual(201)
  const createNewVetResponseJSON = await createNewVetResponse.json()

  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(newVetSpecialtiesCell).toHaveText('surgery')

  await newVetRow.getByRole('button', { name: 'Edit Vet' }).click()
  await specialtiesDropdown.click()
  await page.getByRole('checkbox', { name: 'surgery' }).uncheck()
  await page.getByRole('checkbox', { name: 'api testing ninja' }).check()
  await specialtiesDropdown.click()
  await page.getByRole('button', { name: 'Save Vet' }).click()
  await expect(newVetSpecialtiesCell).toHaveText('api testing ninja')

  const deleteVetResponse = await request.delete(`${petClinicApiUrl}/vets/${createNewVetResponseJSON.id}`)
  expect(deleteVetResponse.status()).toEqual(204)
  const deleteSpecialtyResponse = await request.delete(`${petClinicApiUrl}/specialties/${createSpecialtyResponseJSON.id}`)
  expect(deleteSpecialtyResponse.status()).toEqual(204)

  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await expect(page.getByRole('textbox').first()).toBeVisible()
  await expect(page.getByRole('row', { name: 'api testing ninja' })).toHaveCount(0)
})
