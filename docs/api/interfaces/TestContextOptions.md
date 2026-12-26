[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / TestContextOptions

# Interface: TestContextOptions

Defined in: testing.ts:53

Configuration for [createTestContext](../functions/createTestContext.md) and [dispatchOperation](../functions/dispatchOperation.md).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="locale"></a> `locale?` | `string` | - | testing.ts:55 |
| <a id="onfetch"></a> `onFetch?` | (`url`, `init?`) => `string` \| [`MockResponseInit`](MockResponseInit.md) \| `Promise`\<`string` \| [`MockResponseInit`](MockResponseInit.md)\> | - | testing.ts:59 |
| <a id="providerid"></a> `providerId?` | `string` | - | testing.ts:54 |
| <a id="routes"></a> `routes?` | `Record`\<`string`, [`MockRouteHandler`](../type-aliases/MockRouteHandler.md)\> | - | testing.ts:58 |
| <a id="settings"></a> `settings?` | `Record`\<`string`, `string`\> | - | testing.ts:56 |
| <a id="storage"></a> `storage?` | `Record`\<`string`, `string`\> | - | testing.ts:57 |
| <a id="streams"></a> `streams?` | `Record`\<`string`, [`ProviderMediaStream`](ProviderMediaStream.md)[]\> | Mock results for `context.resolveStream(extractorName, url)`. | testing.ts:64 |
