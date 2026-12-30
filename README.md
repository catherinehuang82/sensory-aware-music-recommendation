# Soft Rotation

[Try Soft Rotation](https://catherinehuang82.github.io/sensory-aware-music-recommendation/) · [Explore the song catalog](music.js)

**Five listening choices lead to six song recommendations.** Listen to two short clips at a time, choose the sound you prefer, or skip the pair. You can repeat either clip before deciding. The app hides the titles and genres until the end so you can choose by ear.

## Who might use it?

Soft Rotation is for people who want music for a particular moment, such as studying, winding down, or getting moving. It was designed with neurodivergent listeners in mind. You can start without describing your mood, sharing a diagnosis, or signing into Spotify.

Open **Listening options** to choose a goal or exclude vocals, bright tones, strong beats and high energy, or bass-forward genres. These filters use estimates. They can miss individual sounds or sudden changes in a recording. Soft Rotation is a music discovery prototype and has not been clinically evaluated.

## Why two music collections?

The five comparisons draw from [20 original AI-generated instrumental clips](audio/), each 15 seconds long. The recommendations come from a separate catalog of 100 songs. A listener can discover music without recognizing any of the examples or sharing a listening history.

Both collections use the same hand-assigned ratings. A quiet piano clip, for example, can lead to recommendations with a similarly soft pulse and spacious sound even if the instrumentation differs. Because the clips are instrumental, the comparisons provide little evidence about vocal preferences. Use **Skip vocals** to exclude tracks tagged with vocals.

## How the ranking works

1. **Filter both collections.** Remove excluded tracks before picking pairs or ranking songs. A listening goal adds a small score adjustment. For example, Focus favors less prominent vocals and a moderate pulse.
2. **Represent each track.** Rate pulse, acoustic texture, vocal presence, warmth, spaciousness, energy, danceability, valence (how cheerful the music feels), and tonal brightness from 0 to 4. Encode each rating as `[x, 4 − x]`. This produces an 18-dimensional vector where two low ratings can contribute to similarity just as two high ratings can.
3. **Learn from each comparison.** Start with an all-ones preference vector. For a chosen clip A and an unchosen clip B, update it with `profile += A + 0.25 × (A − B)`. This gives extra weight to the traits that distinguish A from B. Skipping retires both clips without changing the profile.
4. **Choose the next pair.** Start randomly, favoring different genres. In rounds two through five, sample the first clip from the best 9, 7, 5, then 3 remaining candidates. For the second clip, reward a good fit and favor contrast with the first. The contrast penalty decreases each round. No clip repeats within a session.
5. **Rank the catalog.** Score each eligible song using `cosine(profile, song) + goal adjustment`. Show six top matches from distinct artists, followed by the remaining ranked songs. If every pair was skipped, the suggestions reflect the starting profile and any listening options.

The model runs in the browser. These ratings are editorial estimates, not Spotify audio features or measurements of a listener’s sensory comfort. Five choices give a starting point for exploration.

## Saving a playlist

Copy the list or open individual Spotify searches without connecting an account. Authorized Spotify users can also review and save six tracks. The app searches in recommendation order, skips unavailable or unmatched recordings and duplicate Spotify track IDs, and fills gaps from the remaining results. Replacements may repeat an artist. If fewer than six tracks match, the app stops before creating a playlist.

The app requests an empty description and sets `public: false`. For access control, check the playlist in Spotify and select **… → Make private** if it is public. [Spotify explains the difference between profile visibility and playlist privacy](https://support.spotify.com/article/playlist-privacy-and-access/).

## Running locally

No build step is needed. Open [index.html](index.html) in a browser for the listening flow or serve this directory with:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

For playlist saving in a fork, register `http://127.0.0.1:8000/index.html` in your Spotify developer app, open that exact URL, and put the public Client ID in [playlist.js](playlist.js). For GitHub Pages, register the HTTPS project URL including the trailing slash. Never put a client secret in browser code. [Development mode restricts access to authorized accounts](https://developer.spotify.com/personal/documentation/web-api/concepts/user-management).

[ui.js](ui.js) handles playback and the five rounds. [preferences.js](preferences.js) applies filters and goal adjustments. [music.js](music.js) contains the catalog, pair selection, and scoring. [playlist.js](playlist.js) handles Spotify authorization with PKCE, track matching, and playlist creation.

Choices stay in the browser. Starting Spotify sign-in temporarily stores ranked catalog indices and authorization state in the tab’s session storage. Spotify receives song searches and the selected track IDs when you save. The app has no account database or listening-history backend.
