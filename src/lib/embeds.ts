/** Lấy id video YouTube từ link (watch, youtu.be, embed, shorts). */
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** Chỉ cho nhúng tour 360° từ các dịch vụ quen thuộc (tránh nhúng trang lạ). */
const TOUR_HOSTS = ["kuula.co", "my.matterport.com", "matterport.com", "momento360.com", "panoee.com", "www.panoee.com"];

export function tourEmbedUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" || !TOUR_HOSTS.includes(u.hostname)) return null;
    // Link chia sẻ của Kuula / Matterport nhúng thẳng vào iframe được
    return u.toString();
  } catch {
    return null;
  }
}

export const embedHostsForCsp = ["https://www.youtube-nocookie.com", "https://kuula.co", "https://my.matterport.com", "https://momento360.com", "https://panoee.com"];
