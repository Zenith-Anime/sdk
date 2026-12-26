[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ImportPreviewResult

# Interface: ImportPreviewResult

Defined in: [models.ts:1009](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1009)

Preview summary displayed to the user prior to committing a bookmark file import.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="format"></a> `format` | `string` | Detected file format (e.g. `"csv"`, `"json"`, `"xml"`). | [models.ts:1013](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1013) |
| <a id="rows"></a> `rows` | `string`[] | Sample text lines or titles extracted from the file for user confirmation. | [models.ts:1018](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1018) |
| <a id="totaldetectedcount"></a> `totalDetectedCount?` | `number` | Total number of valid bookmark entries detected in the source. | [models.ts:1023](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1023) |
