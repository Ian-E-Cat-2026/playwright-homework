import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/')
})

test('Validate the pet name city of the owner', async ({ page }) => {
  const jeffBlackRow = page.getByRole('row', { name: 'Jeff Black' })

  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(jeffBlackRow.getByRole('cell').nth(2)).toHaveText('Monona')
  await expect(jeffBlackRow.getByRole('cell').last()).toHaveText('Lucky')
})

test('Validate owners count of the Madison city', async ({ page }) => {
  const madisonOwnerRows = page.getByRole('row', { name: 'Madison' })

  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(madisonOwnerRows).toHaveCount(4)
})

test('Validate search by Last Name', async ({ page }) => {
  const lastNameInput = page.locator('#lastName')
  const ownerNameLinks = page.getByRole('table').getByRole('link')

  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()

  for (const lastName of ['Black', 'Davis', 'Es']) {
    await lastNameInput.fill(lastName)
    await page.getByRole('button', { name: 'Find Owner' }).click()
    await expect(ownerNameLinks.first()).toContainText(lastName)
    for (const ownerNameLink of await ownerNameLinks.all()) {
      await expect(ownerNameLink).toContainText(lastName)
    }
  }

  await lastNameInput.fill('Playwright')
  await page.getByRole('button', { name: 'Find Owner' }).click()
  await expect(page.locator('app-owner-list')).toContainText('No owners with LastName starting with "Playwright"')
})

test('Validate phone number and pet name on the Owner Information page', async ({ page }) => {
  const ownerRow = page.getByRole('row', { name: '6085552765' })

  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  const petName = (await ownerRow.getByRole('cell').last().textContent())!.trim()
  await ownerRow.getByRole('link').click()

  await expect(page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Telephone' }) }).getByRole('cell')).toHaveText('6085552765')
  await expect(page.locator('app-pet-list').locator('dt:text-is("Name") + dd')).toHaveText(petName)
})

test('Validate pets of the Madison city', async ({ page }) => {
  const madisonPetRows = page.getByRole('row', { name: 'Madison' }).getByRole('row')

  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(madisonPetRows).toHaveText(['Leo', 'George', 'Mulligan', 'Freddy'])
})

test('Validate specialty update', async ({ page }) => {
  const specialtyNameInput = page.locator('#name')
  const rafaelSpecialtiesCell = page.getByRole('row', { name: 'Rafael Ortega' }).getByRole('cell').nth(1)

  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(rafaelSpecialtiesCell).toHaveText('surgery')

  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await expect(page.getByRole('heading')).toHaveText('Specialties')
  const surgeryInputId = await page.getByRole('row', { name: 'surgery' }).getByRole('textbox').getAttribute('id')
  const specialtyUnderTestInput = page.locator(`[id="${surgeryInputId}"]`)

  await page.getByRole('row', { name: 'surgery' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.getByRole('heading')).toHaveText('Edit Specialty')
  await expect(specialtyNameInput).toHaveValue('surgery')
  await specialtyNameInput.fill('dermatology')
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(specialtyUnderTestInput).toHaveValue('dermatology')

  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(rafaelSpecialtiesCell).toHaveText('dermatology')

  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await page.getByRole('row', { name: 'dermatology' }).getByRole('button', { name: 'Edit' }).click()
  await expect(specialtyNameInput).toHaveValue('dermatology')
  await specialtyNameInput.fill('surgery')
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(specialtyUnderTestInput).toHaveValue('surgery')
})

test('Validate specialty lists', async ({ page }) => {
  const sharonSpecialtiesCell = page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('cell').nth(1)
  const specialtiesDropdown = page.locator('.dropdown-display')
  const specialtyOptionLabels = page.locator('.dropdown-content label')

  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await page.getByRole('button', { name: 'Add' }).click()
  await page.locator('#name').fill('oncology')
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('row', { name: 'oncology' }).getByRole('textbox')).toHaveValue('oncology')

  const specialtyListNames: string[] = []
  for (const specialtyInput of await page.getByRole('table').getByRole('textbox').all()) {
    specialtyListNames.push(await specialtyInput.inputValue())
  }

  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await page.getByRole('row', { name: 'Sharon Jenkins' }).getByRole('button', { name: 'Edit Vet' }).click()
  await specialtiesDropdown.click()
  await expect(page.getByRole('checkbox', { name: 'oncology' })).toBeVisible()
  const dropdownSpecialtyNames = await specialtyOptionLabels.allTextContents()
  expect(dropdownSpecialtyNames).toEqual(specialtyListNames)

  await page.getByRole('checkbox', { name: 'oncology' }).check()
  await specialtiesDropdown.click()
  await page.getByRole('button', { name: 'Save Vet' }).click()
  await expect(sharonSpecialtiesCell).toHaveText('oncology')

  await page.getByRole('navigation').getByRole('link', { name: 'Specialties' }).click()
  await page.getByRole('row', { name: 'oncology' }).getByRole('button', { name: 'Delete' }).click()
  await expect(page.getByRole('row', { name: 'oncology' })).toHaveCount(0)

  await page.getByRole('navigation').getByRole('button', { name: 'Veterinarians' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'All' }).click()
  await expect(sharonSpecialtiesCell).toBeEmpty()
})
