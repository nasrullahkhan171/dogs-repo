# DogMart (demo)

A simple static website for “selling” dogs with **random dog photos**.

## Run locally

From `/workspace`:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

## Notes

- Images are fetched from the public [Dog CEO API](https://dog.ceo/dog-api/).
- If the API isn’t reachable, the site falls back to `placedog.net`.
- Cart is a lightweight demo stored in `localStorage` (no real checkout).

