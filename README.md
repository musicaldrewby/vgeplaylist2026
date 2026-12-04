# Grizzly Holiday Playlist 2026

**[Open the holiday playlist](https://grizzly-movie-night.musicaldrewby.chatgpt.site/room)**

Choose **Play the collection** to start the music in your classroom. Choose **Song Library** to search for a song, artist, or requesting teacher.

## Running and editing the site

The complete classroom app lives in `public/`. The Sites server serves the room at `/room`. GitHub Pages uses the root `index.html` to open the same room. To preview locally, run `python -m http.server` from the repository root and open the address it prints.

Edit `public/playlist.js` for songs and teacher credits, and `public/app.js` for TV order and playback. The 13 GIFs in `public/assets/tv/` each play once per rotation. The 68.93-second cycle starts with “Happy Holidays, Vista Grande Grizzlies”; “Thanks for watching Grizzly TV” starts at 34.48 seconds, leaving 26.48 and 26.45 seconds of other clips between the two messages. Keep these messages opposite each other by playback duration when adding TV clips. Audio lives in `public/music/`.

## Artwork and source

Room artwork generated specifically for this project using the selected Christmas Movie Night reference.
Music and associated track artwork supplied by the user.
public/assets/fireplace.webm: “Kaminfeuer” by Larvis, 2015, CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:Kaminfeuer.webm
https://creativecommons.org/licenses/by-sa/4.0/
The original video bytes are retained; CSS framing varies by view and screen.
Both fire views have a modest brightness and saturation boost with a warmer orange tone.
The room's video rotates six degrees counterclockwise toward the left to follow the
fireplace's back wall, with 1.27× overscan inside a fixed aperture mask to hide
the upper video edge. Its framing nudges the log bed slightly down and left;
the full-screen video stays level.
The original TV snow scene and motion are drawn by the app.

## Features

Home room, searchable and teacher-filtered playlist, queue, no-repeat shuffle bag, playlist repeat,
previous/next, seek and volume, keyboard controls, Media Session controls, full screen,
real looping fireplace video with optional full playlist and fading controls,
A rotating selection of holiday GIFs on both TV screens. Music uses one audio element across all views.

## Realistic room effects

The revised room artwork has an empty dark firebox, clear night-time windows
and unlit tree bulbs. Live layers provide the motion: an aperture-masked real
fire video with sampled firelight, 1,350 soft snow particles at varied depths
clipped to the glass panes, and 48 independent blinking tree bulbs.
The background retains the original scene geometry, so the TV stays aligned.
Snowfall favors fine, distant flakes, with fewer larger, softly focused nearby
flakes. Smoothed wind, local eddies and individual fall speeds give it natural
motion at 30 frames per second. The existing glass and TV masks keep it outdoors.

The TV has no placard above it; click its screen for the holiday TV and channel controls. Automatic
rotation uses the three animated uploads. Snow excludes the whole TV cabinet silhouette, and
soft animated steam rises from the coffee cup. The home Song Requests button
has been removed.

The fireplace view has no introductory heading. Leading silence has been trimmed
from seven tracks using lossless MP3 packet copying. Quiet musical introductions
are preserved and the remaining audio packets match the original files exactly.
Trim offsets in playlist.js migrate saved playback positions to the revised audio.

The Christmas Song by P!nk & Willow has a separate 2.29-second intro trim.
The waveform and spectrum show a new onset at approximately 2.30 seconds; the
cut leaves a short lead-in before that attack. A three-millisecond fade prevents
a click at the cut. This track was decoded, trimmed at sample 100989 (44.1 kHz),
and encoded at 320 kbps. Its original source is retained in Git history.

Snowman by Sia was added for Pierce. The supplied MP3 includes the track artwork
and source URL. A constant -9.44 dB gain matches the collection at about -19 LUFS
without changing its dynamics. The opening has 1.381 seconds below -55 dBFS;
1.16 seconds were trimmed, retaining a short buffer before the first sound.

## Removed text greetings

The greeting composer, animated text overlays, polling and filtering code have been removed.
The room TV and enlarged TV show the same 13-clip rotation.
The old /api/greetings endpoint returns HTTP 410 for both reads and writes so older tabs
cannot continue to broadcast. Applied database migrations are retained unchanged;
no greeting data is read or written by the app.

## Room lighting

Click the floor lamp on the right to switch the room lights on or off. Press L while
viewing the room for the same action. When the cover crop hides the lamp on a narrow
screen, a lamp control appears in the header. The choice is stored locally under
grizzly-room-lights; it does not interrupt audio or change TV channels.

public/assets/christmas-room-lights-off.png is a built-in image-generation edit of
the original background. Relighting prompt: keep the exact camera, framing, objects
and scene geometry; turn off the right floor lamp and general illumination; retain
subtle illumination from the mantel candles, tree star, lantern and reflected fire,
tree and TV light. Leave the firebox and TV blank for their existing live layers,
and leave all falling snow to the original window animation. No added objects or text.

The two images fill the same room-world rectangle and crossfade without changing
its cover scaling, aperture masks or particle coordinates. The generated photograph
is 1670×941 and the original is 1671×941; both fit the same existing 1672×941 reference
world. Edge checks found zero-pixel best shifts at the TV, fireplace, windows, lamp
and table after fitting to that rectangle. Original mask coordinates are unchanged.
The lights-off state strengthens the existing firelight and blinking bulb halos and
adds a soft TV glow. Reduced-motion preferences disable the fade and bulb blinking.
