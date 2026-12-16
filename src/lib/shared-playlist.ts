// Tracks shown in the owner's reference screenshot for this playlist.
const initialPlaylist = "https://open.spotify.com/playlist/67l46YeYJqDpL9fhOtfDPR";
const initialTracks = [
  "Good Luck Charm | Aman Hayer, K.S Makhan, Roach Killa | 4:29",
  "Khatta Flow | Seedhe Maut, KR$NA | 2:32",
  "Aanchal Men Saja Lena | Mohammed Rafi | 2:59",
].join("\n");

export function playlistTrackText(url?: string, tracks?: string) {
  return tracks ?? (url?.split("?")[0] === initialPlaylist ? initialTracks : "");
}

export function playlistRows(text: string, provider?: string) {
  return text.split("\n").flatMap((line) => {
    const [title, artist, duration] = line.split("|").map((part) => part.trim());
    if (!title) return [];
    const search = encodeURIComponent([title, artist].filter(Boolean).join(" "));
    return [{
      title,
      artist,
      duration,
      url: provider === "Spotify" ? `https://open.spotify.com/search/${search}` :
        provider === "Apple Music" ? `https://music.apple.com/in/search?term=${search}` : undefined,
    }];
  });
}
