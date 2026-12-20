import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('link', { name: 'Pet Types' }).click()
  await expect(page.getByRole('heading')).toHaveText('Pet Types')
})

test('Update pet type', async ({ page }) => {
  const firstPetTypeInput = page.locator('[name="pettype_name"]').first();
  const petTypeNameInput = page.locator('#name');

  await page.getByRole('row', { name: 'cat' }).getByRole('button', { name: 'Edit' }).click()
  await expect(page.getByRole('heading')).toHaveText('Edit Pet Type')
  await expect(petTypeNameInput).toHaveValue('cat')
  await petTypeNameInput.fill('rabbit')
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(firstPetTypeInput).toHaveValue('rabbit')

  await page.getByRole('row', { name: 'rabbit' }).getByRole('button', { name: 'Edit' }).click()
  await expect(petTypeNameInput).toHaveValue('rabbit')
  await petTypeNameInput.fill('cat')
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(firstPetTypeInput).toHaveValue('cat')
})

test('Cancel pet type update', async ({ page }) => {
  const petTypeNameInput = page.locator('#name')

  await page.getByRole('row', { name: 'dog' }).getByRole('button', { name: 'Edit' }).click()
  await expect(petTypeNameInput).toHaveValue('dog')
  await petTypeNameInput.fill('moose')
  await expect(petTypeNameInput).toHaveValue('moose')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('row', { name: 'dog' }).getByRole('textbox')).toHaveValue('dog')
})

test('Validation of Pet type name is required', async ({ page }) => {
  const petTypeNameInput = page.locator('#name')

  await page.getByRole('row', { name: 'lizard' }).getByRole('button', { name: 'Edit' }).click()
  await expect(petTypeNameInput).toHaveValue('lizard')
  await petTypeNameInput.clear()
  await expect(page.getByText('Name is required')).toBeVisible()
  await page.getByRole('button', { name: 'Update' }).click()
  await expect(page.getByRole('heading')).toHaveText('Edit Pet Type')
  await page.getByRole('button', { name: 'Cancel' }).click()
  await expect(page.getByRole('heading')).toHaveText('Pet Types')
})
