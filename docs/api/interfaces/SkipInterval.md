[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / SkipInterval

# Interface: SkipInterval

Defined in: [models.ts:833](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L833)

Timecode interval marking intro/outro segments to skip during playback.

Used by skip timing integrations (e.g. AniSkip, AnimeSkip).

## Example

```ts
const opInterval: SkipInterval = {
  startTime: 92.5,
  endTime: 182.0,
  skipType: "op",
  episodeLength: 1420
};
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="endtime"></a> `endTime` | `number` | Timestamp in seconds where the skippable interval ends. | [models.ts:842](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L842) |
| <a id="episodelength"></a> `episodeLength?` | `number` \| `null` | Total length of the episode in seconds, if known. | [models.ts:852](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L852) |
| <a id="skiptype"></a> `skipType` | `string` | Interval category: `"op"` (opening theme), `"ed"` (ending theme), `"mixed-op"`, or `"recap"`. | [models.ts:847](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L847) |
| <a id="starttime"></a> `startTime` | `number` | Timestamp in seconds where the skippable interval begins. | [models.ts:837](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L837) |
