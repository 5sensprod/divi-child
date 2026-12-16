export const PROFILS_MAGASIN = {
  Instagram: "https://www.instagram.com/axe.musique/",
  Facebook: "https://www.facebook.com/AxeMusique51",
};

export function lireVideosMagasin(contenu) {
  if (!Array.isArray(contenu?.videos)) return [];
  const videos = new Map();

  for (const video of contenu.videos) {
    if (
      !video ||
      typeof video.url !== "string" ||
      typeof video.legende !== "string" || !video.legende.trim() ||
      typeof video.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(video.date) ||
      typeof video.vignette !== "string" ||
      !/^\/(?:assets|data)\/[\w/-]+\.(?:webp|jpg|jpeg|png|avif)$/i.test(video.vignette)
    ) continue;

    const date = new Date(video.date);
    if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== video.date) continue;
    const url = URL.parse(video.url);
    if (!url || url.protocol !== "https:" || url.port || url.username || url.password) continue;

    const chemin = url.pathname.replace(/\/$/, "");
    const instagram = ["instagram.com", "www.instagram.com"].includes(url.hostname)
      && /^\/(?:reel|p)\/[\w-]+$/.test(chemin);
    const facebook = ["facebook.com", "www.facebook.com", "m.facebook.com"].includes(url.hostname)
      && (/^\/(?:reel|AxeMusique51\/videos)\/\d+$/i.test(chemin)
        || (["/watch", "/video.php"].includes(chemin) && /^\d+$/.test(url.searchParams.get("v") ?? "")));
    if (!instagram && !facebook) continue;

    const canonique = instagram
      ? new URL(chemin + "/", PROFILS_MAGASIN.Instagram)
      : new URL(chemin, PROFILS_MAGASIN.Facebook);
    if (facebook && ["/watch", "/video.php"].includes(chemin)) {
      canonique.searchParams.set("v", url.searchParams.get("v"));
    }
    const embed = instagram
      ? new URL(chemin + "/embed/", PROFILS_MAGASIN.Instagram)
      : new URL("/plugins/video.php", PROFILS_MAGASIN.Facebook);
    if (facebook) {
      embed.searchParams.set("href", canonique.href);
      embed.searchParams.set("show_text", "false");
      embed.searchParams.set("autoplay", "false");
    }

    videos.set(canonique.href, {
      url: canonique.href,
      embed: embed.href,
      plateforme: instagram ? "Instagram" : "Facebook",
      legende: video.legende.trim(),
      date: video.date,
      vignette: video.vignette,
    });
  }

  return [...videos.values()];
}
