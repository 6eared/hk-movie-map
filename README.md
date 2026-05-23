# HK Movie Map

An open map of Hong Kong cinema locations: films, scenes, locations, confidence, evidence, and visit notes.

## MVP scope

- Base map: all Hong Kong
- First films:
  - Chungking Express
  - In the Mood for Love
  - Infernal Affairs
  - A Better Tomorrow
  - Fallen Angels
  - Rouge
  - PTU
  - The King of Comedy
- Data-first structure with confidence levels: `confirmed`, `likely`, `uncertain`
- No copyrighted film stills committed in the MVP

## Run locally

This is a static site. Open `index.html` directly, or serve it:

```bash
python3 -m http.server 8080
```

Then open http://127.0.0.1:8080

## Data files

- `data/films.json` — film metadata
- `data/locations.json` — location metadata
- `data/scenes.json` — film-scene-location cards

## Notes

This is an early MVP. Locations marked `likely` or `uncertain` need more source verification before being presented as definitive facts.
