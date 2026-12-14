import type { AlbumEntry } from "@/lib/albums"

/**
 * The album log on the Music page, newest first (the site sorts by
 * listenedOn anyway, so order here doesn't matter).
 *
 * To add an album:
 * 1. Save its cover as a square JPEG in public/covers/albums/, named like the
 *    title in lower case with dashes: "A Morning Walk" → a-morning-walk.jpg.
 * 2. Copy an entry below and change the details. Only title, artist and
 *    listenedOn are required. Ratings are out of 5 (4.5 and 3.75 are fine).
 * 3. Under `links`, paste the album's page on each service it's on (spotify,
 *    appleMusic, youtubeMusic, soundcloud). Use the official release, not a
 *    fan upload. Each one shows as its app icon under the album's title.
 * 4. Commit and push. The build stops with a clear message if something is
 *    off, like a missing cover file or a rating above 5.
 */
export const ALBUMS: AlbumEntry[] = [
  {
    title: "A Morning Walk",
    artist: "Larry June & Jake One",
    listenedOn: "2026-12-13",
    rating: 4.5,
    cover: "/covers/albums/a-morning-walk.jpg",
    links: {
      spotify: "https://open.spotify.com/album/4foa4x6hJnnt4P7zX9hATm",
      appleMusic: "https://music.apple.com/us/album/a-morning-walk/6841749236",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_nyEOTo8UxcpRll0HNjsgt3h52UdDF3bWA",
    },
  },
  {
    title: "Mr. Morale & The Big Steppers",
    artist: "Kendrick Lamar",
    listenedOn: "2026-07-01",
    rating: 3.75,
    cover: "/covers/albums/mr-morale-and-the-big-steppers.jpg",
    links: {
      spotify: "https://open.spotify.com/album/79ONNoS4M9tfIA1mYLBYVX",
      appleMusic: "https://music.apple.com/us/album/mr-morale-the-big-steppers/1626194593",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_k5mTVnRXWZS09BKOn7_zelGY5k0beDga4",
      soundcloud: "https://soundcloud.com/kendrick-lamar-music/sets/mr-morale-the-big-steppers",
    },
  },
  {
    title: "Aquemini",
    artist: "OutKast",
    listenedOn: "2026-07-01",
    rating: 4.5,
    cover: "/covers/albums/aquemini.jpg",
    links: {
      spotify: "https://open.spotify.com/album/5ceB3rxgXqIRpsOvVzTG28",
      appleMusic: "https://music.apple.com/us/album/aquemini/1536669507",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_mMl2tuhVjXqMfN1qH7E52rbXJz0jobYEk",
      soundcloud: "https://soundcloud.com/outkast-music/sets/aquemini-2",
    },
  },
  {
    title: "ICON (Director's Cut)",
    artist: "Brent Faiyaz",
    listenedOn: "2026-04-25",
    rating: 4,
    cover: "/covers/albums/icon-directors-cut.jpg",
    links: {
      spotify: "https://open.spotify.com/album/1xlNNw1T0pxoTpm1ZGWRG7",
      appleMusic: "https://music.apple.com/us/album/icon-directors-cut/1877179580",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_lZsF0FUU8Oyj3RfBZTflw7TjMVoE1CYh8",
      soundcloud: "https://soundcloud.com/brentfaiyaz/sets/icon-directors-cut",
    },
  },
  {
    title: "Equinox / Venology",
    artist: "Venna",
    listenedOn: "2026-04-25",
    rating: 5,
    cover: "/covers/albums/equinox-venology.jpg",
    links: {
      spotify: "https://open.spotify.com/album/1s8xKntAE2o35KgQnkSKje",
      appleMusic: "https://music.apple.com/us/album/venology-ep/1576488643",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_kRysF_kLWaw74KGz1N4WU0HeU5VYyBqHY",
      soundcloud: "https://soundcloud.com/malikvenna/sets/venology",
    },
  },
  {
    title: "Octane",
    artist: "Don Toliver",
    listenedOn: "2026-04-20",
    rating: 4.5,
    cover: "/covers/albums/octane.jpg",
    links: {
      spotify: "https://open.spotify.com/album/131x9G87mD0hP0hGZc9qYN",
      appleMusic: "https://music.apple.com/us/album/octane/1873328276",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_lo5aY1LbMN9zP9fJtf_jWYIo6i2FxstaY",
      soundcloud: "https://soundcloud.com/dontoliver/sets/octane-199043975",
    },
  },
  {
    title: "The Fall-Off",
    artist: "J. Cole",
    listenedOn: "2026-04-18",
    rating: 3.5,
    cover: "/covers/albums/the-fall-off.jpg",
    links: {
      spotify: "https://open.spotify.com/album/4jI9SU1GmpIVhHMuYZuvX7",
      appleMusic: "https://music.apple.com/us/album/the-fall-off/1876341626",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_n2VN-bwq04y-pJeGSeNcdwrHrKGLoSLvo",
      soundcloud: "https://soundcloud.com/j-cole/sets/the-fall-off-7",
    },
  },
  {
    title: "ALL ROADS LEAD HOME",
    artist: "Central Cee",
    listenedOn: "2026-04-15",
    rating: 3.5,
    cover: "/covers/albums/all-roads-lead-home.jpg",
    links: {
      spotify: "https://open.spotify.com/album/1JcLZljq8ADWNCdwVJKNID",
      appleMusic: "https://music.apple.com/us/album/all-roads-lead-home/1893138702",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_nHoE4aRXsRGAymk-1OyifDx2Jo5FmrI5o",
      soundcloud: "https://soundcloud.com/centralcee-music/sets/all-roads-lead-home-5",
    },
  },
  {
    title: "Get Home Safe",
    artist: "Damzz",
    listenedOn: "2026-04-12",
    rating: 4,
    cover: "/covers/albums/get-home-safe.jpg",
    links: {
      spotify: "https://open.spotify.com/album/5MtORoSU8b0u5E8oRuQkYZ",
      appleMusic: "https://music.apple.com/us/album/get-home-safe-ep/1764017315",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_niTez3DwkbHOxeEJTcIXlTCkB2SrOjd8Y",
      soundcloud: "https://soundcloud.com/damzzonline/sets/get-home-safe-deluxe",
    },
  },
  {
    title: "Ca$ino",
    artist: "Baby Keem",
    listenedOn: "2026-04-10",
    rating: 4,
    cover: "/covers/albums/casino.jpg",
    links: {
      spotify: "https://open.spotify.com/album/21xGzx6HTydCnvfZTvLf6b",
      appleMusic: "https://music.apple.com/us/album/ca%24ino/1889659166",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_nhHeevomr9yx7tDd7bWG-2JjAG-_nvo3Y",
      soundcloud: "https://soundcloud.com/hykeemcarter/sets/ca-ino-1",
    },
  },
  {
    title: "The Last Wun",
    artist: "Gunna",
    listenedOn: "2026-04-08",
    rating: 4,
    cover: "/covers/albums/the-last-wun.jpg",
    links: {
      spotify: "https://open.spotify.com/album/6l2aad6LJghHkbd0KX1f7w",
      appleMusic: "https://music.apple.com/us/album/the-last-wun/1831834622",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_lPmzvU4oUqfxY6Om9L5NZh5w3K5wLqNxs",
      soundcloud: "https://soundcloud.com/gunna/sets/the-last-wun",
    },
  },
  {
    title: "Adjust To The Game",
    artist: "Larry June",
    listenedOn: "2026-04-05",
    rating: 4,
    cover: "/covers/albums/adjust-to-the-game.jpg",
    links: {
      spotify: "https://open.spotify.com/album/0gS4RwkG0bI77SaXE2pWeQ",
      appleMusic: "https://music.apple.com/us/album/adjust-to-the-game/1551703726",
      youtubeMusic: "https://music.youtube.com/playlist?list=OLAK5uy_n_ZJy6czS2mKvghWv6vqYYPBIiYPSqJg4",
    },
  },
]
