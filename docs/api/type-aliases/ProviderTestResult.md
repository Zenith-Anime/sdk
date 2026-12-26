[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / ProviderTestResult

# Type Alias: ProviderTestResult

> **ProviderTestResult** = \{ `latencyMs?`: `number`; `message`: `string`; `success`: `true`; \} \| \{ `error`: `string`; `latencyMs?`: `number`; `message?`: `string`; `success`: `false`; \}

Defined in: [models.ts:899](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L899)

Result returned by the provider's self-test diagnostic check (`test()`).

## Example

```ts
const success: ProviderTestResult = {
  success: true,
  message: "Successfully connected to mirror: https://api.example.com",
  latencyMs: 42
};
```
