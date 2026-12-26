[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ImportContext

# Interface: ImportContext

Defined in: [bookmark-importer.ts:66](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/bookmark-importer.ts#L66)

Execution context supplied to bookmark importers.

## Properties

| Property | Modifier | Type | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="logger"></a> `logger` | `readonly` | [`ProviderLogger`](ProviderLogger.md) | Structured logger for recording import warnings or unrecognized status codes. | [bookmark-importer.ts:80](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/bookmark-importer.ts#L80) |

## Methods

### bookmark()

> **bookmark**(`entry`): [`RawImportEntry`](RawImportEntry.md)

Defined in: [bookmark-importer.ts:75](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/bookmark-importer.ts#L75)

Normalizes and validates an imported bookmark entry.

Pass each extracted item through this method before yielding.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `entry` | [`RawImportEntry`](RawImportEntry.md) | Raw imported item. |

#### Returns

[`RawImportEntry`](RawImportEntry.md)

Validated entry.
