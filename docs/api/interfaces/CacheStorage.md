[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / CacheStorage

# Interface: CacheStorage

Defined in: [broker.ts:368](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L368)

Isolated TTL-bounded cache preventing redundant scraper requests.

## Methods

### clear()

> **clear**(): `Promise`\<`void`\>

Defined in: [broker.ts:372](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L372)

#### Returns

`Promise`\<`void`\>

***

### delete()

> **delete**(`key`): `Promise`\<`void`\>

Defined in: [broker.ts:371](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L371)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

#### Returns

`Promise`\<`void`\>

***

### get()

> **get**(`key`): `Promise`\<`string` \| `null`\>

Defined in: [broker.ts:369](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L369)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

#### Returns

`Promise`\<`string` \| `null`\>

***

### set()

> **set**(`key`, `value`, `ttlMs?`): `Promise`\<`void`\>

Defined in: [broker.ts:370](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L370)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |
| `value` | `string` |
| `ttlMs?` | `number` |

#### Returns

`Promise`\<`void`\>
