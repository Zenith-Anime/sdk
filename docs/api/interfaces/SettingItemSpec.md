[**@zenith-anime/sdk**](../index.md)

***

[@zenith-anime/sdk](../index.md) / SettingItemSpec

# Interface: SettingItemSpec

Defined in: [models.ts:1055](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1055)

Declarative UI setting item schema rendered natively by Zenith Material 3 Settings UI.

## Example

```json
{
  "key": "provider_mode",
  "label": "Mode",
  "description": "Select the active provider mode",
  "type": "SELECT",
  "default": "API",
  "options": ["API", "SCRAPING"],
  "optionLabels": {
    "API": "Official API",
    "SCRAPING": "Web Scraping"
  }
}
```

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="actionid"></a> `actionId?` | `string` | Action identifier passed to `executeAction` for `"ACTION"` settings. | [models.ts:1141](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1141) |
| <a id="allowcustom"></a> `allowCustom?` | `boolean` | Whether custom mirror URLs are allowed in `"MIRROR_LIST"`. | [models.ts:1131](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1131) |
| <a id="authtype"></a> `authType?` | `"LOGIN_PASSWORD"` \| `"WEB_OAUTH"` \| `"API_TOKEN"` | Authentication flow type for `"AUTH_FORM"` settings. | [models.ts:1146](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1146) |
| <a id="buttonlabel"></a> `buttonLabel?` | `string` | Button text for `"ACTION"` or `"INFO"` setting types. | [models.ts:1136](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1136) |
| <a id="default"></a> `default?` | `string` \| `number` \| `boolean` | Canonical default value when user has not customized this setting. | [models.ts:1101](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1101) |
| <a id="defaultmirrors"></a> `defaultMirrors?` | `string`[] | Alias of `mirrors` accepted by the host schema parser. | [models.ts:1126](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1126) |
| <a id="defaultvalue"></a> `defaultValue?` | `any` | Alias of `default` accepted by the host schema parser. | [models.ts:1106](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1106) |
| <a id="description"></a> `description?` | `string` | Subtitle explaining what this setting controls. | [models.ts:1074](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1074) |
| <a id="issecret"></a> `isSecret?` | `boolean` | If `true`, the text value is masked as a password / API token in the UI. | [models.ts:1166](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1166) |
| <a id="key"></a> `key` | `string` | Unique preference key accessed via `context.getSetting(key)`. | [models.ts:1059](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1059) |
| <a id="label"></a> `label?` | `string` | Human-readable label displayed in settings UI (alias of `title`). | [models.ts:1069](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1069) |
| <a id="loginurl"></a> `loginUrl?` | `string` | Login endpoint URL for `"AUTH_FORM"` settings. | [models.ts:1151](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1151) |
| <a id="mirrors"></a> `mirrors?` | `string`[] | Canonical mirror URLs list for `"MIRROR_LIST"` setting type. | [models.ts:1121](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1121) |
| <a id="optionlabels"></a> `optionLabels?` | `Record`\<`string`, `string`\> | Optional display labels keyed by option value for `"SELECT"` settings. | [models.ts:1116](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1116) |
| <a id="options"></a> `options?` | (`string` \| \{ `label`: `string`; `value`: `string`; \})[] | Selectable options for `"SELECT"` setting types. | [models.ts:1111](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1111) |
| <a id="placeholder"></a> `placeholder?` | `string` | Input hint displayed inside empty text fields. | [models.ts:1079](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1079) |
| <a id="required"></a> `required?` | `boolean` | If `true`, the user cannot leave this setting empty. | [models.ts:1171](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1171) |
| <a id="steps"></a> `steps?` | `string`[] | Step list rendered in `"INFO"` setting blocks. | [models.ts:1156](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1156) |
| <a id="title"></a> `title?` | `string` | Human-readable label displayed in settings UI (alias of `label`). | [models.ts:1064](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1064) |
| <a id="type"></a> `type` | `"STRING"` \| `"URL"` \| `"PASSWORD"` \| `"BOOLEAN"` \| `"SELECT"` \| `"MIRROR_LIST"` \| `"ACTION"` \| `"AUTH_FORM"` \| `"INFO"` \| `"TEXT"` \| `"TOGGLE"` \| `"CHOICE"` | Setting input control type (canonical: `TEXT`, `PASSWORD`, `URL`, `BOOLEAN`, `SELECT`, `MIRROR_LIST`, `ACTION`, `AUTH_FORM`, `INFO`). | [models.ts:1084](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1084) |
| <a id="url"></a> `url?` | `string` | External URL opened from `"INFO"` setting blocks. | [models.ts:1161](https://github.com/Zenith-Anime/sdk/blob/main/sdk-ts/src/models.ts#L1161) |
