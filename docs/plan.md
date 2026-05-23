# HK Movie Map MVP Plan

## Decisions locked

- Name: HK Movie Map
- Repository: public GitHub repository under user account
- Base geography: entire Hong Kong map; locations are marked wherever the film was shot
- First film batch:
  - 重庆森林 / Chungking Express
  - 花样年华 / In the Mood for Love
  - 无间道 / Infernal Affairs
  - 英雄本色 / A Better Tomorrow
  - 堕落天使 / Fallen Angels
  - 胭脂扣 / Rouge
  - PTU
  - 喜剧之王 / The King of Comedy

## Model workflow

- MiniMax 2.7: primary content runner for Chinese film/location copy
- DeepSeek: engineering, schema, cleanup, validation
- Vision models: screenshot/location candidate extraction only; never confirmed without evidence

## Data rule

Every scene must carry:

- `confidence`: confirmed / likely / uncertain
- `evidence_type`
- `evidence_notes_zh`
- `source_urls`
- `copyright_note`

MVP does not commit copyrighted film stills.
