[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / BalancedTranslationItem

# Interface: BalancedTranslationItem

Defined in: [models.ts:180](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L180)

Normalized studio or localization entry returned by a `"BALANCER"` provider.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="displayname"></a> `displayName` | `string` | Human-readable canonical studio name. | [models.ts:184](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L184) |
| <a id="id"></a> `id` | `string` | Stable identifier for the studio or localization group (e.g. `"anilibria"`). | [models.ts:182](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L182) |
| <a id="logopath"></a> `logoPath?` | `string` | Optional relative path to a `.svg` or `.png` asset inside the `.zpk` package (e.g. `"assets/studio.svg"`). | [models.ts:190](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L190) |
| <a id="shortname"></a> `shortName?` | `string` | Optional 1-3 character monogram fallback when no logo asset is provided. | [models.ts:186](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L186) |
| <a id="type"></a> `type?` | [`ProviderTranslationType`](../type-aliases/ProviderTranslationType.md) | Normalized translation category (`"VO"`, `"DUB"`, `"SUB"`, or `"ORIGINAL"`). | [models.ts:188](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L188) |
