[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / KeyValueStorage

# Interface: KeyValueStorage

Defined in: [broker.ts:358](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L358)

Isolated persistent key-value store for session cookies, CSRF tokens, and sync markers.

## Methods

### clear()

> **clear**(): `Promise`\<`void`\>

Defined in: [broker.ts:362](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L362)

#### Returns

`Promise`\<`void`\>

***

### delete()

> **delete**(`key`): `Promise`\<`void`\>

Defined in: [broker.ts:361](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L361)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

#### Returns

`Promise`\<`void`\>

***

### get()

> **get**(`key`): `Promise`\<`string` \| `null`\>

Defined in: [broker.ts:359](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L359)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |

#### Returns

`Promise`\<`string` \| `null`\>

***

### set()

> **set**(`key`, `value`): `Promise`\<`void`\>

Defined in: [broker.ts:360](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L360)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `key` | `string` |
| `value` | `string` |

#### Returns

`Promise`\<`void`\>
