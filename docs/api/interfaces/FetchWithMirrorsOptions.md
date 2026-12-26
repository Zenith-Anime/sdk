[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / FetchWithMirrorsOptions

# Interface: FetchWithMirrorsOptions

Defined in: utils.ts:105

Options for [fetchWithMirrors](../functions/fetchWithMirrors.md).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="logger"></a> `logger?` | [`ProviderLogger`](ProviderLogger.md) | - | utils.ts:106 |
| <a id="onmirrorsuccess"></a> `onMirrorSuccess?` | (`mirror`) => `void` \| `Promise`\<`void`\> | Called once a mirror succeeds (e.g. to persist the active mirror). | utils.ts:110 |
| <a id="shouldretry"></a> `shouldRetry?` | (`error`, `mirror`) => `boolean` | Return `false` to abort fallback immediately on non-retryable errors (e.g. 401/GraphQL). | utils.ts:108 |
