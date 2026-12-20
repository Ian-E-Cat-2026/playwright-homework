import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
  await expect(page.getByRole('heading')).toHaveText('Owners')
})

test('Validate selected pet types from the list', async ({ page }) => {
  const ownerField = page.locator('#owner_name')
  const typeField = page.locator('#type1')
  const typeDropdown = page.getByRole('combobox', { name: 'Type' })

  await page.getByRole('link', { name: 'George Franklin' }).click()
  await expect(page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: 'Name' }) }).getByRole('cell')).toHaveText('George Franklin')

  await page.locator('app-pet-list', { hasText: 'Leo' }).getByRole('button', { name: 'Edit Pet' }).click()
  await expect(page.getByRole('heading')).toHaveText('Pet')
  await expect(ownerField).toHaveValue('George Franklin')
  await expect(typeField).toHaveValue('cat')

  const petTypes = await typeDropdown.locator('option').allTextContents()
  for (const petType of petTypes) {
    await typeDropdown.selectOption(petType)
    await expect(typeField).toHaveValue(petType)
  }
})

test('Validate the pet type update', async ({ page }) => {
  const typeField = page.locator('#type1')
  const typeDropdown = page.getByRole('combobox', { name: 'Type' })
  const rosyPet = page.locator('app-pet-list', { hasText: 'Rosy' })
  const rosyPetType = rosyPet.locator('dt:text-is("Type") + dd')

  await page.getByRole('link', { name: 'Eduardo Rodriquez' }).click()
  await rosyPet.getByRole('button', { name: 'Edit Pet' }).click()
  await expect(page.getByRole('textbox', { name: 'Name' })).toHaveValue('Rosy')
  await expect(typeField).toHaveValue('dog')
  await typeDropdown.selectOption('bird')
  await expect(typeField).toHaveValue('bird')
  await expect(typeDropdown).toHaveValue('bird')
  await page.getByRole('button', { name: 'Update Pet' }).click()
  await expect(rosyPetType).toHaveText('bird')

  await rosyPet.getByRole('button', { name: 'Edit Pet' }).click()
  await expect(typeField).toHaveValue('bird')
  await typeDropdown.selectOption('dog')
  await expect(typeField).toHaveValue('dog')
  await expect(typeDropdown).toHaveValue('dog')
  await page.getByRole('button', { name: 'Update Pet' }).click()
  await expect(rosyPetType).toHaveText('dog')
})
