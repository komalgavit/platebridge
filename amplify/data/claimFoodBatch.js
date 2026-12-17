import { util } from '@aws-appsync/utils'

/**
 * Atomically claim an available FoodBatch item in DynamoDB.
 * Conditional expression ensures two shelters cannot claim the same batch concurrently.
 */
export function request(ctx) {
  const { id, claimedByShelterId } = ctx.args
  const now = util.time.nowISO8601()

  return {
    operation: 'UpdateItem',
    key: util.dynamodb.toMapValues({ id }),
    update: {
      expression:
        'SET #status = :claimed, #claimedByShelterId = :shelterId, #updatedAt = :updatedAt',
      expressionNames: {
        '#status': 'status',
        '#claimedByShelterId': 'claimedByShelterId',
        '#updatedAt': 'updatedAt',
      },
      expressionValues: util.dynamodb.toMapValues({
        ':claimed': 'CLAIMED',
        ':shelterId': claimedByShelterId,
        ':updatedAt': now,
      }),
    },
    condition: {
      expression:
        '#status = :available AND (attribute_not_exists(#claimedByShelterId) OR attribute_type(#claimedByShelterId, :nullType))',
      expressionNames: {
        '#status': 'status',
        '#claimedByShelterId': 'claimedByShelterId',
      },
      expressionValues: util.dynamodb.toMapValues({
        ':available': 'AVAILABLE',
        ':nullType': 'NULL',
      }),
    },
  }
}

export function response(ctx) {
  if (ctx.error) {
    util.error(ctx.error.message, ctx.error.type)
  }
  return ctx.result
}
