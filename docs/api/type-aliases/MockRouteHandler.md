[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / MockRouteHandler

# Type Alias: MockRouteHandler

> **MockRouteHandler** = `string` \| [`MockResponseInit`](../interfaces/MockResponseInit.md) \| ((`url`, `init?`) => [`MockResponseInit`](../interfaces/MockResponseInit.md) \| `string` \| `Promise`\<[`MockResponseInit`](../interfaces/MockResponseInit.md) \| `string`\>)

Defined in: testing.ts:33

Static response or handler function registered in [TestContextOptions.routes](../interfaces/TestContextOptions.md#routes).
