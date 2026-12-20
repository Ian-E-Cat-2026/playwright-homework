import { test as base, expect } from '@playwright/test'

export const petClinicApiUrl = 'https://petclinic-api.bondaracademy.com/petclinic/api'

type OwnerPetVisit = {
  id: number
  firstName: string
  lastName: string
  pet: { id: number, name: string, birthDate: string, type: { id: number, name: string } }
  visit: { id: number, date: string, description: string }
}

type FixtureTypes = {
  testOwner: OwnerPetVisit
}

export const test = base.extend<FixtureTypes>({

  testOwner: async ({ request }, use) => {
    const createOwnerResponse = await request.post(`${petClinicApiUrl}/owners`, {
      data: { firstName: 'Freya', lastName: 'Castellano', address: '14 Quarry Road', city: 'Hollowbrook', telephone: '6085550420' }
    })
    expect(createOwnerResponse.status()).toEqual(201)
    const createOwnerResponseJSON = await createOwnerResponse.json()

    const getPetTypesResponse = await request.get(`${petClinicApiUrl}/pettypes`)
    expect(getPetTypesResponse.status()).toEqual(200)
    const getPetTypesResponseJSON = await getPetTypesResponse.json()
    let dogPetType
    for (const petType of getPetTypesResponseJSON) {
      if (petType.name === 'dog') {
        dogPetType = petType
      }
    }

    const createPetResponse = await request.post(`${petClinicApiUrl}/owners/${createOwnerResponseJSON.id}/pets`, {
      data: { name: 'Bramble', birthDate: '2021-06-03', type: dogPetType }
    })
    expect(createPetResponse.status()).toEqual(201)
    const createPetResponseJSON = await createPetResponse.json()

    const createVisitResponse = await request.post(`${petClinicApiUrl}/owners/${createOwnerResponseJSON.id}/pets/${createPetResponseJSON.id}/visits`, {
      data: { date: '2026-11-02', description: 'post-op checkup' }
    })
    expect(createVisitResponse.status()).toEqual(201)
    const createVisitResponseJSON = await createVisitResponse.json()

    await use({
      id: createOwnerResponseJSON.id,
      firstName: createOwnerResponseJSON.firstName,
      lastName: createOwnerResponseJSON.lastName,
      pet: createPetResponseJSON,
      visit: createVisitResponseJSON
    })

    const deleteOwnerResponse = await request.delete(`${petClinicApiUrl}/owners/${createOwnerResponseJSON.id}`)
    expect(deleteOwnerResponse.status()).toEqual(204)
  }

})

export { expect }
