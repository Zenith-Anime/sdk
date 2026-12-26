[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / FetchHeaders

# Class: FetchHeaders

Defined in: [broker.ts:91](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L91)

Case-insensitive HTTP header collection matching the standard Web Headers interface.

## Example

```ts
const headers = new FetchHeaders({
  "Content-Type": "application/json",
  "User-Agent": "Zenith-Provider/1.0"
});

console.log(headers.get("content-type")); // "application/json"
console.log(headers.has("User-Agent"));   // true
```

## Indexable

> \[`key`: `string`\]: `any`

## Constructors

### Constructor

> **new FetchHeaders**(`init?`, `setCookies?`): `FetchHeaders`

Defined in: [broker.ts:101](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L101)

Creates a new FetchHeaders instance from a dictionary of header values.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `init?` | `Record`\<`string`, `any`\> \| `null` | Optional dictionary of key-value header pairs. |
| `setCookies?` | `string`[] \| `null` | Optional list of raw `Set-Cookie` header values preserved separately. |

#### Returns

`FetchHeaders`

## Methods

### entries()

> **entries**(): `IterableIterator`\<\[`string`, `string`\]\>

Defined in: [broker.ts:172](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L172)

Returns an iterator of `[key, value]` pairs.

#### Returns

`IterableIterator`\<\[`string`, `string`\]\>

***

### forEach()

> **forEach**(`callback`): `void`

Defined in: [broker.ts:165](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L165)

Executes a callback function for each header entry.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `callback` | (`value`, `key`) => `void` | Function receiving value and key. |

#### Returns

`void`

***

### get()

> **get**(`name`): `string` \| `null`

Defined in: [broker.ts:146](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L146)

Retrieves the value of a header by name (case-insensitive).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `name` | `string` | The header name to look up. |

#### Returns

`string` \| `null`

The header value, or `null` if the header is not present.

***

### getCookieHeader()

> **getCookieHeader**(): `string`

Defined in: [broker.ts:133](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L133)

Extracts `name=value` pairs from `Set-Cookie` headers into a single `Cookie` header string.

#### Returns

`string`

***

### getSetCookie()

> **getSetCookie**(): `string`[]

Defined in: [broker.ts:126](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L126)

Returns all `Set-Cookie` header values without lossy comma-joining.

#### Returns

`string`[]

***

### has()

> **has**(`name`): `boolean`

Defined in: [broker.ts:156](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L156)

Checks whether a header exists in the collection (case-insensitive).

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `name` | `string` | The header name to check. |

#### Returns

`boolean`

`true` if the header exists, otherwise `false`.

***

### keys()

> **keys**(): `IterableIterator`\<`string`\>

Defined in: [broker.ts:179](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L179)

Returns an iterator of header names.

#### Returns

`IterableIterator`\<`string`\>

***

### values()

> **values**(): `IterableIterator`\<`string`\>

Defined in: [broker.ts:186](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/broker.ts#L186)

Returns an iterator of header values.

#### Returns

`IterableIterator`\<`string`\>
