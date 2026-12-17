import { type ClientSchema, a, defineData } from '@aws-amplify/backend'

const schema = a.schema({
  BatchStatus: a.enum(['AVAILABLE', 'CLAIMED', 'COMPLETED', 'EXPIRED']),

  FoodBatch: a
    .model({
      donorId: a.string().required(),
      donorName: a.string().required(),
      items: a.string().required(),
      servingsCount: a.integer().required(),
      address: a.string().required(),
      allergens: a.string().array(),
      expiresAt: a.datetime().required(),
      status: a.ref('BatchStatus').required(),
      claimedByShelterId: a.string(),
      pickupPin: a.string().required(),
    })
    .authorization((allow) => [
      allow.authenticated().to(['create', 'read', 'update']),
    ]),

  claimFoodBatch: a
    .mutation()
    .arguments({
      id: a.id().required(),
      claimedByShelterId: a.string().required(),
    })
    .returns(a.ref('FoodBatch'))
    .authorization((allow) => [allow.authenticated()])
    .handler(
      a.handler.custom({
        dataSource: a.ref('FoodBatch'),
        entry: './claimFoodBatch.js',
      }),
    ),
})

export type Schema = ClientSchema<typeof schema>

export const data = defineData({
  schema,
  authorizationModes: {
    defaultAuthorizationMode: 'userPool',
  },
})
