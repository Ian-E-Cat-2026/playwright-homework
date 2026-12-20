import { test, expect } from '@playwright/test';

test('Add and delete pet type', async ({ page }) => {
  const newPetTypeSection = page.locator('app-pettype-add')
  const lastPetTypeInput = page.getByRole('table').getByRole('textbox').last()
  const newPetTypeNameInput = page.locator('#name');

  await page.goto('/')
  await page.getByRole('navigation').getByRole('link', { name: 'Pet Types' }).click()
  await expect(page.getByRole('heading')).toHaveText('Pet Types')

  await page.getByRole('button', { name: 'Add' }).click()
  await expect(newPetTypeSection.getByRole('heading')).toHaveText('New Pet Type')
  await expect(newPetTypeSection.getByText('Name')).toBeVisible()
  await expect(newPetTypeNameInput).toBeVisible()

  await newPetTypeNameInput.fill('pig')
  await newPetTypeSection.getByRole('button', { name: 'Save' }).click()
  await expect(lastPetTypeInput).toHaveValue('pig')

  page.on('dialog', dialog => {
    expect(dialog.message()).toEqual('Delete the pet type?')
    dialog.accept()
  })
  const deleteResponse = page.waitForResponse('**/pettypes/*')
  await page.getByRole('row', { name: 'pig' }).getByRole('button', { name: 'Delete' }).click()
  const response = await deleteResponse
  expect(response.status()).toEqual(204)
  await expect(lastPetTypeInput).not.toHaveValue('pig')
})
