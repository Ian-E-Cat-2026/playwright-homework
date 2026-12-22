import { test, expect, Page } from '@playwright/test';

async function selectDateInCalendar(page: Page, date: Date) {
  const expectedMonthAndYear = `${date.toLocaleString('En-US', { month: '2-digit' })} ${date.getFullYear()}`
  const monthAndYearButton = page.getByRole('button', { name: 'Choose month and year' })

  await page.getByRole('button', { name: 'Open calendar' }).click()
  let calendarMonthAndYear = (await monthAndYearButton.textContent())!.trim()
  while (calendarMonthAndYear !== expectedMonthAndYear) {
    await page.getByRole('button', { name: 'Previous month' }).click()
    calendarMonthAndYear = (await monthAndYearButton.textContent())!.trim()
  }
  await page.getByRole('button', { name: formatDate(date, '/') }).click()
}

function formatDate(date: Date, separator: string) {
  const month = date.toLocaleString('En-US', { month: '2-digit' })
  const day = date.toLocaleString('En-US', { day: '2-digit' })
  return `${date.getFullYear()}${separator}${month}${separator}${day}`
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.getByRole('navigation').getByRole('button', { name: 'Owners' }).click()
  await page.getByRole('navigation').getByRole('link', { name: 'Search' }).click()
})

test('Select the desired date in the calendar', async ({ page }) => {
  const petNameInput = page.locator('#name')
  const petNameIcon = page.locator('#name + span')
  const birthDateInput = page.locator('[name="birthDate"]')
  const tomPet = page.locator('app-pet-list', { hasText: 'Tom' })

  await page.getByRole('link', { name: 'Harold Davis' }).click()
  await page.getByRole('button', { name: 'Add New Pet' }).click()
  await expect(petNameIcon).toHaveClass(/glyphicon-remove/)
  await petNameInput.fill('Tom')
  await expect(petNameIcon).toHaveClass(/glyphicon-ok/)

  await page.getByRole('button', { name: 'Open calendar' }).click()
  await page.getByRole('button', { name: 'Choose month and year' }).click()
  await page.getByRole('button', { name: 'Previous 24 years' }).click()
  await page.getByText('2014').click()
  await page.getByText('MAY').click()
  await page.getByText('2', { exact: true }).click()
  await expect(birthDateInput).toHaveValue('2014/05/02')

  await page.getByRole('combobox', { name: 'Type' }).selectOption('dog')
  await page.getByRole('button', { name: 'Save Pet' }).click()
  await expect(tomPet.locator('dt:text-is("Name") + dd')).toHaveText('Tom')
  await expect(tomPet.locator('dt:text-is("Birth Date") + dd')).toHaveText('2014-05-02')
  await expect(tomPet.locator('dt:text-is("Type") + dd')).toHaveText('dog')

  await tomPet.getByRole('button', { name: 'Delete Pet' }).click()
  await expect(tomPet).toHaveCount(0)
})

test('Select the dates of visits and validate dates order.', async ({ page }) => {
  const samanthaPet = page.locator('app-pet-list', { hasText: 'Samantha' })
  const samanthaVisitRows = samanthaPet.locator('app-visit-list').getByRole('row').filter({ has: page.getByRole('cell') })
  const topVisitDateCell = samanthaVisitRows.nth(0).getByRole('cell').first()
  const secondVisitDateCell = samanthaVisitRows.nth(1).getByRole('cell').first()
  const samanthaPetRow = page.getByRole('row', { name: 'Samantha' })
  const visitDateInput = page.locator('[name="date"]')
  const visitDescriptionInput = page.locator('#description')
  const todayVisitDate = new Date()
  const fortyFiveDaysAgoVisitDate = new Date()
  fortyFiveDaysAgoVisitDate.setDate(todayVisitDate.getDate() - 45)

  await page.getByRole('link', { name: 'Jean Coleman' }).click()
  await samanthaPet.getByRole('button', { name: 'Add Visit' }).click()
  await expect(page.getByRole('heading')).toHaveText('New Visit')
  await expect(samanthaPetRow.getByRole('cell').first()).toHaveText('Samantha')
  await expect(samanthaPetRow.getByRole('cell').last()).toHaveText('Jean Coleman')

  await selectDateInCalendar(page, todayVisitDate)
  await expect(visitDateInput).toHaveValue(formatDate(todayVisitDate, '/'))
  await visitDescriptionInput.fill('dermatologists visit')
  await page.getByRole('button', { name: 'Add Visit' }).click()
  await expect(topVisitDateCell).toHaveText(formatDate(todayVisitDate, '-'))

  await samanthaPet.getByRole('button', { name: 'Add Visit' }).click()
  await selectDateInCalendar(page, fortyFiveDaysAgoVisitDate)
  await visitDescriptionInput.fill('massage therapy')
  await page.getByRole('button', { name: 'Add Visit' }).click()

  await expect(secondVisitDateCell).toHaveText(formatDate(fortyFiveDaysAgoVisitDate, '-'))
  const topVisitDate = new Date((await topVisitDateCell.textContent())!)
  const secondVisitDate = new Date((await secondVisitDateCell.textContent())!)
  expect(topVisitDate > secondVisitDate).toBeTruthy()

  for (const description of ['dermatologists visit', 'massage therapy']) {
    await samanthaVisitRows.filter({ hasText: description }).getByRole('button', { name: 'Delete Visit' }).click()
    await expect(samanthaVisitRows.filter({ hasText: description })).toHaveCount(0)
  }
})
